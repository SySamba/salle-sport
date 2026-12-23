const pool = require('../config/database');

// MySQL ne supporte pas IF NOT EXISTS pour les ALTER TABLE :
// chaque migration est appliquée et ignorée silencieusement si la
// colonne/contrainte existe déjà.
const migrations = [
  {
    name: 'members.password',
    sql: 'ALTER TABLE members ADD COLUMN password VARCHAR(255)',
  },
  {
    name: 'members.photo LONGTEXT',
    sql: 'ALTER TABLE members MODIFY COLUMN photo LONGTEXT',
  },
  {
    name: 'members.status DEFAULT Inactif',
    sql: 'ALTER TABLE members ALTER COLUMN status SET DEFAULT "Inactif"',
  },
  {
    name: 'users.role + responsable',
    sql: 'ALTER TABLE users MODIFY COLUMN role ENUM("admin", "responsable", "reception") DEFAULT "reception"',
  },
  {
    // QR codes opaques : remplace qr_code = member_number (devinable) par un UUID.
    // member_number reste utilisable comme fallback de recherche manuelle.
    name: 'members.qr_code → UUID',
    sql: 'UPDATE members SET qr_code = UUID() WHERE qr_code = member_number',
  },
  // Traçabilité : quel agent a fait quoi (contrôle propriétaire).
  { name: 'payments.recorded_by', sql: 'ALTER TABLE payments ADD COLUMN recorded_by INT NULL' },
  { name: 'subscriptions.created_by', sql: 'ALTER TABLE subscriptions ADD COLUMN created_by INT NULL' },
  { name: 'members.created_by', sql: 'ALTER TABLE members ADD COLUMN created_by INT NULL' },
  { name: 'access_logs.checked_by', sql: 'ALTER TABLE access_logs ADD COLUMN checked_by INT NULL' },
  {
    // Anti-doublon des rapports automatiques (WhatsApp / email) envoyés au propriétaire.
    name: 'report_sends table',
    sql: `CREATE TABLE IF NOT EXISTS report_sends (
      id INT AUTO_INCREMENT PRIMARY KEY,
      period_type VARCHAR(20) NOT NULL,
      period_key VARCHAR(50) NOT NULL,
      channels TEXT,
      sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_report (period_type, period_key)
    )`,
  },
];

async function migrate() {
  for (const migration of migrations) {
    try {
      await pool.query(migration.sql);
      console.log(`Migration appliquée : ${migration.name}`);
    } catch (err) {
      if (err.code !== 'ER_DUP_FIELDNAME') {
        console.warn(`Migration ignorée (${migration.name}) : ${err.message}`);
      }
    }
  }
}

module.exports = migrate;
