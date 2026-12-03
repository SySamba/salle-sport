import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Dumbbell, CheckCircle2, XCircle, ScanLine } from 'lucide-react';
import { GYM_NAME } from '../config';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

function VerifyMember() {
  const { token } = useParams();
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // fetch direct : page publique, sans intercepteur axios (pas de redirection /login)
        const res = await fetch(`${API_BASE}/access/card/${encodeURIComponent(token)}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.message || 'QR Code invalide');
        if (!cancelled) {
          setResult({ ...data, time: new Date().toLocaleString('fr-FR') });
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'QR Code invalide');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  const member = result?.member;
  const sub = result?.subscription;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10">
        <div className="max-w-md mx-auto px-5 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center">
            <Dumbbell className="w-5 h-5 text-gray-950" />
          </div>
          <div>
            <p className="text-white font-bold text-sm tracking-wide">{GYM_NAME}</p>
            <p className="text-white/50 text-[11px] uppercase tracking-widest">Contrôle d'accès</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-md">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full mb-4"></div>
              <p className="text-white/60 text-sm">Vérification en cours...</p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-3xl overflow-hidden bg-gray-900 border border-white/10">
              <div className="bg-gradient-to-br from-red-600 to-red-800 px-6 py-10 flex flex-col items-center text-center">
                <XCircle className="w-20 h-20 text-white mb-3" strokeWidth={1.5} />
                <h1 className="text-3xl font-extrabold text-white tracking-tight">QR CODE INVALIDE</h1>
                <p className="text-white/80 mt-2 text-sm">{error}</p>
              </div>
            </div>
          )}

          {!loading && result && (
            <div className="rounded-3xl overflow-hidden bg-gray-900 border border-white/10 shadow-2xl">
              {/* Verdict */}
              <div className={`px-6 py-9 flex flex-col items-center text-center ${
                result.allowed
                  ? 'bg-gradient-to-br from-green-500 to-emerald-700'
                  : 'bg-gradient-to-br from-red-600 to-red-800'
              }`}>
                {result.allowed ? (
                  <CheckCircle2 className="w-20 h-20 text-white mb-3" strokeWidth={1.5} />
                ) : (
                  <XCircle className="w-20 h-20 text-white mb-3" strokeWidth={1.5} />
                )}
                <h1 className="text-3xl font-extrabold text-white tracking-tight">
                  {result.allowed ? 'ENTRÉE AUTORISÉE' : 'ENTRÉE REFUSÉE'}
                </h1>
                {!result.allowed && result.reason && (
                  <p className="text-white/90 mt-2 font-medium">{result.reason}</p>
                )}
                <p className="text-white/70 mt-2 text-sm">{result.time}</p>
              </div>

              {/* Membre */}
              {member && (
                <div className="p-6">
                  <div className="flex flex-col items-center text-center">
                    {member.photo ? (
                      <img src={member.photo} alt="" className="w-28 h-28 rounded-2xl object-cover border-4 border-white/10 shadow-lg" />
                    ) : (
                      <div className={`w-28 h-28 rounded-2xl flex items-center justify-center text-3xl font-bold border-4 border-white/10 shadow-lg ${
                        result.allowed ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'
                      }`}>
                        {member.first_name?.[0]}{member.last_name?.[0]}
                      </div>
                    )}
                    <h2 className="mt-4 text-2xl font-bold text-white">{member.first_name} {member.last_name}</h2>
                    <p className="text-white/50 font-mono text-sm mt-1">{member.member_number}</p>
                  </div>

                  <div className="mt-5 space-y-2.5 text-sm border-t border-white/10 pt-4">
                    <div className="flex justify-between">
                      <span className="text-white/50">Statut</span>
                      <span className={`font-semibold ${member.status === 'Actif' ? 'text-emerald-400' : 'text-red-400'}`}>{member.status}</span>
                    </div>
                    {sub ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-white/50">Formule</span>
                          <span className="font-semibold text-white">{sub.plan_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/50">Expire le</span>
                          <span className={`font-semibold ${result.allowed ? 'text-white' : 'text-red-400'}`}>{sub.end_date}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between">
                        <span className="text-white/50">Abonnement</span>
                        <span className="font-semibold text-red-400">Aucun</span>
                      </div>
                    )}
                  </div>

                  {result.allowed && (
                    <div className="mt-5 bg-amber-400/10 border border-amber-400/30 rounded-xl p-3 text-sm text-amber-300">
                      <p className="font-semibold">Vérification de l'agent</p>
                      <p className="text-amber-200/80">Confirmez que la photo correspond à la personne présente.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <p className="text-center text-white/30 text-xs mt-6 flex items-center justify-center gap-1.5">
            <ScanLine className="w-3.5 h-3.5" /> Carte d'accès membre — {GYM_NAME}
          </p>
        </div>
      </main>
    </div>
  );
}

export default VerifyMember;
