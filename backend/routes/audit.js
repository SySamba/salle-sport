const express = require('express');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middleware/auth');
const { sendReport, reportStatus } = require('../services/reportService');

// Contrôle propriétaire : journal des accès, caisse par agent, alertes.
// Réservé à l'administrateur.
const router = express.Router();
router.use(authenticate, authorize(['admin']));

const today = () => new Date().toISOString().split('T')[0];

// GET /api/audit/access-logs?start_date&end_date&status
router.get('/access-logs', async (req, res) => {
  try {
    const start = req.query.start_date || today();
    const end = req.query.end_date || start;
    const params = [start, end];
    let sql = `SELECT l.id, l.status, l.reason, l.entry_date, l.entry_time,
        m.first_name, m.last_name, m.member_number, m.photo,
        u.full_name AS checked_by_name
      FROM access_logs l
      LEFT JOIN members m ON l.member_id = m.id
      LEFT JOIN users u ON l.checked_by = u.id
      WHERE l.entry_date BETWEEN ? AND ?`;
    if (req.query.status) {
      sql += ' AND l.status = ?';
      params.push(req.query.status);
    }
    sql += ' ORDER BY l.entry_date DESC, l.entry_time DESC LIMIT 1000';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/audit/cash?start_date&end_date — encaissements par jour et par agent
router.get('/cash', async (req, res) => {
  try {
    const start = req.query.start_date || today();
    const end = req.query.end_date || start;
    const [byAgent] = await pool.query(
      `SELECT p.payment_date, COALESCE(u.full_name, 'Non renseigné') AS agent, p.payment_method,
          COUNT(*) AS count, SUM(p.amount) AS total
        FROM payments p
        LEFT JOIN users u ON p.recorded_by = u.id
        WHERE p.payment_date BETWEEN ? AND ?
        GROUP BY p.payment_date, agent, p.payment_method
        ORDER BY p.payment_date DESC, agent`,
      [start, end]
    );
    const [[totals]] = await pool.query(
      'SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total FROM payments WHERE payment_date BETWEEN ? AND ?',
      [start, end]
    );
    res.json({ byAgent, totals });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/audit/alerts — anomalies à vérifier
router.get('/alerts', async (req, res) => {
  try {
    // Abonnements actifs non payés ou payés moins que le tarif
    const [underpaid] = await pool.query(
      `SELECT s.id, s.start_date, s.end_date, m.first_name, m.last_name, m.member_number,
          pl.name AS plan_name, pl.price, u.full_name AS created_by_name,
          (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE subscription_id = s.id) AS paid
        FROM subscriptions s
        JOIN members m ON s.member_id = m.id
        JOIN plans pl ON s.plan_id = pl.id
        LEFT JOIN users u ON s.created_by = u.id
        WHERE s.status = 'Actif' AND s.end_date >= CURDATE()
          AND (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE subscription_id = s.id) < pl.price
        ORDER BY s.created_at DESC`
    );

    // Membres activés manuellement sans abonnement valide
    const [activeWithoutSub] = await pool.query(
      `SELECT m.id, m.first_name, m.last_name, m.member_number
        FROM members m
        WHERE m.status = 'Actif' AND NOT EXISTS (
          SELECT 1 FROM subscriptions s WHERE s.member_id = m.id AND s.status = 'Actif' AND s.end_date >= CURDATE()
        )`
    );

    // Numéros de reçu manquants (trous dans la numérotation)
    const [gaps] = await pool.query(
      `SELECT p1.id + 1 AS from_id,
          (SELECT MIN(p3.id) - 1 FROM payments p3 WHERE p3.id > p1.id) AS to_id
        FROM payments p1
        LEFT JOIN payments p2 ON p2.id = p1.id + 1
        WHERE p2.id IS NULL AND p1.id < (SELECT MAX(id) FROM payments)
        ORDER BY p1.id`
    );

    // Accès refusés aujourd'hui
    const [[refusedToday]] = await pool.query(
      "SELECT COUNT(*) AS count FROM access_logs WHERE status = 'Refusé' AND entry_date = CURDATE()"
    );

    res.json({ underpaid, activeWithoutSub, receiptGaps: gaps, refusedToday: refusedToday.count });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// GET /api/audit/report-status — canaux de rapport configurés
router.get('/report-status', (req, res) => {
  res.json(reportStatus());
});

// POST /api/audit/send-report { period } — envoie un rapport maintenant (test / envoi manuel)
router.post('/send-report', async (req, res) => {
  try {
    const period = ['daily', 'weekly', 'monthly'].includes(req.body?.period) ? req.body.period : 'daily';
    const result = await sendReport(period);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;
