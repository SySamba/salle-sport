const pool = require('../config/database');
const { sendReport, reportStatus, whatsappConfigured, emailConfigured } = require('./reportService');

// Planificateur léger : vérifie chaque minute s'il est l'heure d'envoi (REPORT_HOUR,
// 8h par défaut). Quotidien chaque jour, hebdo le lundi, mensuel le 1er du mois.
// La table report_sends empêche les envois en double après un redémarrage.

function duePeriods(now) {
  const hour = Number(process.env.REPORT_HOUR || 8);
  if (now.getHours() !== hour || now.getMinutes() !== 0) return [];
  const periods = ['daily'];
  if (now.getDay() === 1) periods.push('weekly'); // lundi : bilan de la semaine écoulée
  if (now.getDate() === 1) periods.push('monthly'); // 1er : bilan du mois écoulé
  return periods;
}

async function alreadySent(period, key) {
  try {
    const [rows] = await pool.query(
      'SELECT id FROM report_sends WHERE period_type = ? AND period_key = ?',
      [period, key]
    );
    return rows.length > 0;
  } catch {
    return false; // table absente : on envoie quand même
  }
}

async function markSent(period, key, channels) {
  try {
    await pool.query(
      'INSERT INTO report_sends (period_type, period_key, channels) VALUES (?, ?, ?)',
      [period, key, JSON.stringify(channels)]
    );
  } catch (err) {
    console.warn('report_sends non enregistré :', err.message);
  }
}

async function tick() {
  const now = new Date();
  if (!whatsappConfigured() && !emailConfigured()) return;
  for (const period of duePeriods(now)) {
    const { periodRange } = require('./reportService');
    const key = `${period}:${periodRange(period, now).key}`;
    if (await alreadySent(period, key)) continue;
    console.log(`Envoi du rapport ${period} (${key})`);
    const result = await sendReport(period, now);
    await markSent(period, key, result.channels);
  }
}

function startReportScheduler() {
  if (process.env.NODE_ENV === 'test') return;
  if (!whatsappConfigured() && !emailConfigured()) {
    console.log('Rapports automatiques désactivés (configurez REPORT_* dans .env pour les activer)');
    return;
  }
  const status = reportStatus();
  console.log(`Rapports automatiques actifs — envoi à ${status.hour}h00 (jour / lundi / 1er du mois)`);
  setInterval(tick, 60 * 1000).unref();
}

module.exports = { startReportScheduler };
