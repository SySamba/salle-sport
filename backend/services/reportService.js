const pool = require('../config/database');

// Résumés automatiques envoyés au propriétaire (WhatsApp via CallMeBot, email via SMTP).
// Tout est piloté par les variables d'environnement (voir .env.example) :
// sans numéro/apikey ni SMTP configurés, les canaux correspondants sont ignorés.

const fmt = (n) => new Intl.NumberFormat('fr-FR').format(Math.round(Number(n) || 0));

const pad = (n) => String(n).padStart(2, '0');
const toDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fr = (s) => s.split('-').reverse().join('/');

const PERIOD_LABELS = { daily: "Rapport du jour", weekly: 'Rapport hebdomadaire', monthly: 'Rapport mensuel' };

// Plages de dates : daily = hier, weekly = lundi→dimanche derniers, monthly = mois précédent.
function periodRange(period, ref = new Date()) {
  if (period === 'daily') {
    const d = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - 1);
    const s = toDateStr(d);
    return { start: s, end: s, label: fr(s), key: s };
  }
  if (period === 'weekly') {
    const dow = ref.getDay() || 7; // lundi = 1
    const mon = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - dow - 6);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    const start = toDateStr(mon);
    const end = toDateStr(sun);
    return { start, end, label: `semaine du ${fr(start)} au ${fr(end)}`, key: `w-${start}` };
  }
  const first = new Date(ref.getFullYear(), ref.getMonth() - 1, 1);
  const last = new Date(ref.getFullYear(), ref.getMonth(), 0);
  const start = toDateStr(first);
  const end = toDateStr(last);
  return { start, end, label: `mois du ${fr(start)} au ${fr(end)}`, key: `m-${start.slice(0, 7)}` };
}

async function collectStats(start, end) {
  const [access] = await pool.query(
    "SELECT status, COUNT(*) AS count FROM access_logs WHERE entry_date BETWEEN ? AND ? GROUP BY status",
    [start, end]
  );
  const [[totals]] = await pool.query(
    'SELECT COUNT(*) AS count, COALESCE(SUM(amount), 0) AS total FROM payments WHERE payment_date BETWEEN ? AND ?',
    [start, end]
  );
  const [byAgent] = await pool.query(
    `SELECT COALESCE(u.full_name, 'Non renseigné') AS agent, COUNT(*) AS count, SUM(p.amount) AS total
      FROM payments p LEFT JOIN users u ON p.recorded_by = u.id
      WHERE p.payment_date BETWEEN ? AND ? GROUP BY agent ORDER BY total DESC`,
    [start, end]
  );
  const [[members]] = await pool.query(
    'SELECT COUNT(*) AS count FROM members WHERE DATE(created_at) BETWEEN ? AND ?',
    [start, end]
  );
  const [[subs]] = await pool.query(
    'SELECT COUNT(*) AS count FROM subscriptions WHERE DATE(created_at) BETWEEN ? AND ?',
    [start, end]
  );
  const [[underpaid]] = await pool.query(
    `SELECT COUNT(*) AS count FROM subscriptions s JOIN plans pl ON s.plan_id = pl.id
      WHERE s.status = 'Actif' AND s.end_date >= CURDATE()
        AND (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE subscription_id = s.id) < pl.price`
  );

  return {
    authorized: Number(access.find((r) => r.status === 'Autorisé')?.count || 0),
    refused: Number(access.find((r) => r.status === 'Refusé')?.count || 0),
    paymentsCount: Number(totals.count),
    paymentsTotal: Number(totals.total),
    byAgent,
    newMembers: Number(members.count),
    newSubscriptions: Number(subs.count),
    underpaid: Number(underpaid.count),
  };
}

function buildText(period, range, s) {
  const lines = [
    `*${PERIOD_LABELS[period]} — ${range.label}*`,
    '',
    `Entrées : ${s.authorized} autorisées, ${s.refused} refusées`,
    `Encaissé : ${fmt(s.paymentsTotal)} FCFA (${s.paymentsCount} paiements)`,
  ];
  s.byAgent.forEach((a) => lines.push(`- ${a.agent} : ${fmt(a.total)} FCFA (${a.count})`));
  lines.push(
    `Nouveaux adhérents : ${s.newMembers} | Nouveaux abonnements : ${s.newSubscriptions}`,
    `Alertes : ${s.underpaid} abonnement(s) non payé(s) ou sous-payé(s)`
  );
  return lines.join('\n');
}

function buildHtml(period, range, s) {
  const agents = s.byAgent
    .map((a) => `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee">${a.agent}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;text-align:right;font-weight:bold">${fmt(a.total)} FCFA</td><td style="padding:6px 12px;border-bottom:1px solid #eee;text-align:right">${a.count}</td></tr>`)
    .join('');
  return `<div style="font-family:Arial,sans-serif;max-width:520px">
    <h2 style="color:#ea580c;margin-bottom:4px">${PERIOD_LABELS[period]}</h2>
    <p style="color:#666;margin-top:0">${range.label}</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <tr><td style="padding:6px 12px">Entrées autorisées</td><td style="padding:6px 12px;text-align:right;font-weight:bold;color:#059669">${s.authorized}</td></tr>
      <tr><td style="padding:6px 12px">Entrées refusées</td><td style="padding:6px 12px;text-align:right;font-weight:bold;color:#dc2626">${s.refused}</td></tr>
      <tr><td style="padding:6px 12px">Total encaissé</td><td style="padding:6px 12px;text-align:right;font-weight:bold">${fmt(s.paymentsTotal)} FCFA</td></tr>
      <tr><td style="padding:6px 12px">Paiements</td><td style="padding:6px 12px;text-align:right">${s.paymentsCount}</td></tr>
      <tr><td style="padding:6px 12px">Nouveaux adhérents</td><td style="padding:6px 12px;text-align:right">${s.newMembers}</td></tr>
      <tr><td style="padding:6px 12px">Nouveaux abonnements</td><td style="padding:6px 12px;text-align:right">${s.newSubscriptions}</td></tr>
      <tr><td style="padding:6px 12px">Abonnements non payés</td><td style="padding:6px 12px;text-align:right;font-weight:bold;color:#dc2626">${s.underpaid}</td></tr>
    </table>
    ${agents ? `<h3 style="margin-bottom:4px">Encaissements par agent</h3><table style="width:100%;border-collapse:collapse;font-size:14px">${agents}</table>` : ''}
  </div>`;
}

function whatsappConfigured() {
  return Boolean(process.env.REPORT_WHATSAPP_NUMBER && process.env.CALLMEBOT_APIKEY);
}

function emailConfigured() {
  return Boolean(process.env.REPORT_EMAIL_TO && process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

async function sendWhatsApp(text) {
  const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(process.env.REPORT_WHATSAPP_NUMBER)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_APIKEY)}&text=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`CallMeBot HTTP ${res.status}`);
}

async function sendEmail(subject, text, html) {
  const nodemailer = require('nodemailer');
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: process.env.REPORT_EMAIL_TO,
    subject,
    text,
    html,
  });
}

// Envoie le rapport sur tous les canaux configurés. Retourne le détail par canal.
async function sendReport(period, ref = new Date()) {
  const range = periodRange(period, ref);
  const stats = await collectStats(range.start, range.end);
  const text = buildText(period, range, stats);
  const result = { period, range, text, channels: {} };

  if (whatsappConfigured()) {
    try {
      await sendWhatsApp(text);
      result.channels.whatsapp = 'envoyé';
    } catch (err) {
      result.channels.whatsapp = `erreur : ${err.message}`;
    }
  } else {
    result.channels.whatsapp = 'non configuré';
  }

  if (emailConfigured()) {
    try {
      await sendEmail(`${PERIOD_LABELS[period]} — ${range.label}`, text, buildHtml(period, range, stats));
      result.channels.email = 'envoyé';
    } catch (err) {
      result.channels.email = `erreur : ${err.message}`;
    }
  } else {
    result.channels.email = 'non configuré';
  }

  return result;
}

function reportStatus() {
  return {
    whatsapp: whatsappConfigured(),
    email: emailConfigured(),
    hour: Number(process.env.REPORT_HOUR || 8),
    weeklyDay: 'lundi',
    monthlyDay: 1,
  };
}

module.exports = { sendReport, reportStatus, periodRange, whatsappConfigured, emailConfigured };
