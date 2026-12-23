import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import { ShieldCheck, ScanLine, Wallet, AlertTriangle, CheckCircle, XCircle, RefreshCw, Send } from 'lucide-react';
import { formatPrice, formatReceipt } from '../utils/format';

const todayStr = () => new Date().toISOString().split('T')[0];

function Journal() {
  const [tab, setTab] = useState('access');
  const [startDate, setStartDate] = useState(todayStr());
  const [endDate, setEndDate] = useState(todayStr());
  const [statusFilter, setStatusFilter] = useState('');
  const [logs, setLogs] = useState([]);
  const [cash, setCash] = useState({ byAgent: [], totals: { count: 0, total: 0 } });
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reportPeriod, setReportPeriod] = useState('daily');
  const [reportStatus, setReportStatus] = useState(null);
  const [reportMsg, setReportMsg] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { start_date: startDate, end_date: endDate };
      if (tab === 'access') {
        const res = await api.get('/audit/access-logs', { params: { ...params, ...(statusFilter && { status: statusFilter }) } });
        setLogs(res.data);
      } else if (tab === 'cash') {
        const res = await api.get('/audit/cash', { params });
        setCash(res.data);
      } else {
        const res = await api.get('/audit/alerts');
        setAlerts(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tab, startDate, endDate, statusFilter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    api.get('/audit/report-status').then(r => setReportStatus(r.data)).catch(() => {});
  }, []);

  const sendReport = async () => {
    setSending(true);
    setReportMsg('');
    try {
      const res = await api.post('/audit/send-report', { period: reportPeriod });
      const ch = res.data.channels;
      const parts = [`WhatsApp : ${ch.whatsapp}`, `Email : ${ch.email}`];
      setReportMsg(`${res.data.range.label} — ${parts.join(' · ')}`);
    } catch {
      setReportMsg("Échec de l'envoi du rapport");
    } finally {
      setSending(false);
    }
  };

  // Totaux par agent sur la période (pour comparer avec la caisse remise)
  const agentTotals = Object.values(cash.byAgent.reduce((acc, r) => {
    acc[r.agent] = acc[r.agent] || { agent: r.agent, count: 0, total: 0 };
    acc[r.agent].count += Number(r.count);
    acc[r.agent].total += Number(r.total);
    return acc;
  }, {}));

  const alertCount = alerts
    ? alerts.underpaid.length + alerts.activeWithoutSub.length + alerts.receiptGaps.length
    : 0;

  const tabs = [
    { id: 'access', label: 'Journal des accès', icon: ScanLine },
    { id: 'cash', label: 'Caisse par agent', icon: Wallet },
    { id: 'alerts', label: 'Alertes', icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-primary-600" /> Contrôle propriétaire
          </h1>
          <p className="text-gray-500">Qui a fait quoi : accès, encaissements et anomalies</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select className="input !w-auto" value={reportPeriod} onChange={e => setReportPeriod(e.target.value)}>
            <option value="daily">Rapport du jour</option>
            <option value="weekly">Hebdomadaire</option>
            <option value="monthly">Mensuel</option>
          </select>
          <button onClick={sendReport} disabled={sending} className="btn-secondary gap-2 disabled:opacity-50" title="Envoie le rapport par WhatsApp / email au propriétaire">
            <Send className="w-4 h-4" /> {sending ? 'Envoi...' : 'Envoyer'}
          </button>
          <button onClick={load} className="btn-secondary gap-2"><RefreshCw className="w-4 h-4" /> Actualiser</button>
        </div>
      </div>

      {reportMsg && (
        <p className="text-sm rounded-lg bg-blue-50 text-blue-700 border border-blue-200 px-4 py-2">{reportMsg}</p>
      )}
      {reportStatus && !reportStatus.whatsapp && !reportStatus.email && (
        <p className="text-sm rounded-lg bg-amber-50 text-amber-700 border border-amber-200 px-4 py-2">
          Rapports automatiques : aucun canal configuré. Renseignez REPORT_WHATSAPP_NUMBER / CALLMEBOT_APIKEY ou les variables SMTP_* dans le fichier .env du serveur pour activer l'envoi quotidien à {reportStatus.hour}h (hebdo le lundi, mensuel le 1er).
        </p>
      )}

      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit flex-wrap">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${tab === t.id ? 'bg-white text-primary-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab !== 'alerts' && (
        <div className="flex gap-3 flex-wrap items-end">
          <div><label className="label">Du</label><input type="date" className="input" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
          <div><label className="label">Au</label><input type="date" className="input" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
          {tab === 'access' && (
            <div>
              <label className="label">Statut</label>
              <select className="input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">Tous</option>
                <option value="Autorisé">Autorisés</option>
                <option value="Refusé">Refusés</option>
              </select>
            </div>
          )}
        </div>
      )}

      {loading && <p className="text-sm text-gray-500">Chargement...</p>}

      {/* Journal des accès */}
      {!loading && tab === 'access' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
          <div className="px-4 py-3 border-b border-gray-100 flex gap-4 text-sm">
            <span className="text-green-700 font-medium">{logs.filter(l => l.status === 'Autorisé').length} autorisés</span>
            <span className="text-red-600 font-medium">{logs.filter(l => l.status === 'Refusé').length} refusés</span>
          </div>
          <table className="w-full min-w-[640px]">
            <thead className="bg-gray-50"><tr>
              <th className="table-th">Date</th><th className="table-th">Heure</th><th className="table-th">Adhérent</th>
              <th className="table-th">Résultat</th><th className="table-th">Motif</th><th className="table-th">Agent</th>
            </tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="table-td">{l.entry_date}</td>
                  <td className="table-td font-mono text-xs">{l.entry_time}</td>
                  <td className="table-td font-medium">
                    {l.first_name ? `${l.first_name} ${l.last_name}` : <span className="text-gray-400">Inconnu</span>}
                    {l.member_number && <span className="block text-xs text-gray-400">{l.member_number}</span>}
                  </td>
                  <td className="table-td">
                    {l.status === 'Autorisé'
                      ? <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium"><CheckCircle className="w-3 h-3" /> Autorisé</span>
                      : <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium"><XCircle className="w-3 h-3" /> Refusé</span>}
                  </td>
                  <td className="table-td text-gray-500">{l.reason || '-'}</td>
                  <td className="table-td">{l.checked_by_name || <span className="text-gray-400">-</span>}</td>
                </tr>
              ))}
              {logs.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Aucun passage sur cette période</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* Caisse par agent */}
      {!loading && tab === 'cash' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card">
              <p className="text-sm text-gray-500">Total encaissé (période)</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatPrice(cash.totals.total)} FCFA</p>
              <p className="text-xs text-gray-400 mt-1">{cash.totals.count} paiement(s)</p>
            </div>
            {agentTotals.map(a => (
              <div key={a.agent} className="card">
                <p className="text-sm text-gray-500">{a.agent}</p>
                <p className="text-2xl font-bold text-primary-700 mt-1">{formatPrice(a.total)} FCFA</p>
                <p className="text-xs text-gray-400 mt-1">{a.count} paiement(s) — doit être remis en caisse</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
            <table className="w-full min-w-[560px]">
              <thead className="bg-gray-50"><tr>
                <th className="table-th">Date</th><th className="table-th">Agent</th><th className="table-th">Méthode</th>
                <th className="table-th">Nb</th><th className="table-th">Montant</th>
              </tr></thead>
              <tbody>
                {cash.byAgent.map((r, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="table-td">{r.payment_date}</td>
                    <td className="table-td font-medium">{r.agent}</td>
                    <td className="table-td"><span className="text-xs bg-gray-100 px-2 py-1 rounded">{r.payment_method}</span></td>
                    <td className="table-td">{r.count}</td>
                    <td className="table-td font-bold text-green-600">{formatPrice(r.total)} FCFA</td>
                  </tr>
                ))}
                {cash.byAgent.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-gray-500">Aucun encaissement sur cette période</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500">Comparez chaque montant avec l'argent réellement remis par l'agent en fin de journée.</p>
        </div>
      )}

      {/* Alertes */}
      {!loading && tab === 'alerts' && alerts && (
        <div className="space-y-4">
          <div className={`card flex items-center gap-3 ${alertCount ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'}`}>
            {alertCount
              ? <AlertTriangle className="w-6 h-6 text-orange-600" />
              : <CheckCircle className="w-6 h-6 text-green-600" />}
            <div>
              <p className={`font-semibold ${alertCount ? 'text-orange-800' : 'text-green-800'}`}>
                {alertCount ? `${alertCount} anomalie(s) à vérifier` : 'Aucune anomalie détectée'}
              </p>
              <p className="text-sm text-gray-600">{alerts.refusedToday} accès refusé(s) aujourd'hui</p>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-1">Abonnements actifs non payés ou sous-payés</h3>
            <p className="text-xs text-gray-500 mb-3">Abonnement accordé sans que le montant du tarif ait été encaissé.</p>
            {alerts.underpaid.length === 0 ? <p className="text-sm text-gray-500">Aucun.</p> : (
              <div className="space-y-2">
                {alerts.underpaid.map(s => (
                  <div key={s.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-lg text-sm flex-wrap gap-2">
                    <div>
                      <p className="font-medium">{s.first_name} {s.last_name} <span className="text-gray-400 text-xs">{s.member_number}</span></p>
                      <p className="text-xs text-gray-500">{s.plan_name} · {s.start_date} → {s.end_date} · créé par {s.created_by_name || 'inconnu'}</p>
                    </div>
                    <p className="font-bold text-orange-700">{formatPrice(s.paid)} / {formatPrice(s.price)} FCFA</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-1">Membres actifs sans abonnement valide</h3>
            <p className="text-xs text-gray-500 mb-3">Statut activé manuellement sans abonnement en cours.</p>
            {alerts.activeWithoutSub.length === 0 ? <p className="text-sm text-gray-500">Aucun.</p> : (
              <div className="flex flex-wrap gap-2">
                {alerts.activeWithoutSub.map(m => (
                  <span key={m.id} className="text-sm px-3 py-1 rounded-full bg-orange-100 text-orange-800">{m.first_name} {m.last_name} · {m.member_number}</span>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-1">Numéros de reçu manquants</h3>
            <p className="text-xs text-gray-500 mb-3">Un trou dans la numérotation peut signaler un paiement supprimé.</p>
            {alerts.receiptGaps.length === 0 ? <p className="text-sm text-gray-500">Numérotation continue.</p> : (
              <div className="flex flex-wrap gap-2">
                {alerts.receiptGaps.map(g => (
                  <span key={g.from_id} className="text-sm font-mono px-3 py-1 rounded-full bg-red-100 text-red-700">
                    {g.from_id === g.to_id ? formatReceipt(g.from_id) : `${formatReceipt(g.from_id)} → ${formatReceipt(g.to_id)}`}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Journal;
