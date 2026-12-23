import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode, ScanLine, Users, CreditCard, Wallet, BarChart3, ShieldCheck, Smartphone,
  CheckCircle2, XCircle, Clock, Bell, Receipt, Menu, X, ArrowRight, MessageCircle, Lock,
  UserCheck, Calendar, ChevronDown, Zap, Eye, Send,
} from 'lucide-react';
import { PRODUCT_NAME, DEMO_WHATSAPP_URL } from '../config';

const FEATURES = [
  { icon: Users, title: 'Gestion des adhérents', text: 'Fiche complète avec photo, numéro unique et historique : inscriptions, abonnements, paiements et présences au même endroit.' },
  { icon: QrCode, title: 'Cartes membres QR Code', text: 'Carte professionnelle générée automatiquement, téléchargeable en image et envoyée au membre par WhatsApp en un clic.' },
  { icon: ScanLine, title: "Contrôle d'accès instantané", text: "Scan du QR Code à l'entrée : le système affiche immédiatement ACCÈS AUTORISÉ ou ACCÈS REFUSÉ, avec la photo du membre." },
  { icon: Calendar, title: 'Abonnements & formules', text: 'Formules journalières à annuelles, renouvellement en un clic, désactivation automatique à expiration.' },
  { icon: Wallet, title: 'Paiements & reçus', text: 'Espèces, mobile money, carte ou virement. Reçus numérotés imprimables, historique complet par membre.' },
  { icon: BarChart3, title: 'Tableau de bord & rapports', text: 'Revenus du jour, du mois et de l’année, fréquentation, abonnements qui expirent : pilotez votre salle avec des chiffres.' },
  { icon: ShieldCheck, title: 'Contrôle propriétaire', text: 'Chaque action est tracée au nom de l’agent : encaissements par agent, journal des entrées et alertes d’anomalies.' },
  { icon: Smartphone, title: 'Espace membre', text: 'Chaque adhérent consulte son abonnement, ses présences et son QR Code depuis son téléphone.' },
  { icon: Send, title: 'Rapports automatiques', text: 'Chaque matin, le propriétaire reçoit sur WhatsApp ou par email le résumé de la veille : entrées, caisse par agent et anomalies. Bilans hebdo et mensuel inclus.' },
];

const STEPS = [
  { n: '01', title: 'Inscrivez le membre', text: 'Nom, téléphone, photo : la fiche et la carte QR Code sont créées en quelques secondes.' },
  { n: '02', title: 'Choisissez sa formule', text: 'Mensuel, trimestriel, annuel… Le paiement est enregistré et le membre est activé automatiquement.' },
  { n: '03', title: "Scannez à l'entrée", text: "Le membre présente sa carte : le verdict s'affiche instantanément et la présence est enregistrée." },
];

const OWNER_POINTS = [
  { icon: UserCheck, text: 'Chaque paiement, abonnement et scan est enregistré au nom de l’agent qui l’a effectué.' },
  { icon: Wallet, text: 'Caisse par agent et par jour : comparez en un coup d’œil avec l’argent réellement remis.' },
  { icon: Bell, text: 'Alertes automatiques : abonnements non payés, membres activés sans abonnement, reçus manquants.' },
  { icon: Eye, text: 'Consultez tout à distance, en temps réel, depuis votre téléphone — même si vous n’êtes pas sur place.' },
  { icon: Send, text: 'Résumé automatique chaque matin par WhatsApp ou email : entrées, encaissements par agent et anomalies, avec bilan hebdo et mensuel.' },
];

const ROLES = [
  { title: 'Administrateur', text: 'Accès complet, gestion des utilisateurs et contrôle propriétaire.' },
  { title: 'Responsable', text: 'Adhérents, abonnements, formules et rapports.' },
  { title: "Agent d'accueil", text: 'Inscriptions, paiements et scan des entrées.' },
  { title: 'Adhérent', text: 'Son espace personnel : abonnement, présences, QR Code.' },
];

// Garder synchronisé avec le JSON-LD FAQPage de index.html (SEO)
const FAQ = [
  { q: 'Faut-il installer un logiciel ?', a: 'Non. La solution est 100 % en ligne : elle fonctionne dans le navigateur, sur ordinateur, tablette et téléphone, sans aucune installation.' },
  { q: 'Faut-il acheter un lecteur de QR Code ?', a: "Non. La caméra de n'importe quel smartphone ou ordinateur suffit pour scanner les cartes membres à l'entrée." },
  { q: 'Comment éviter que les cartes soient prêtées ?', a: "À chaque scan, la photo du membre s'affiche à l'écran : l'agent vérifie que la personne présente correspond bien au titulaire de la carte." },
  { q: "Puis-je contrôler ma salle si je n'y suis pas ?", a: "Oui. Le propriétaire suit depuis son téléphone les entrées, les encaissements par agent et les anomalies, en temps réel, où qu'il soit." },
  { q: 'Mes données sont-elles sécurisées ?', a: 'Les accès sont protégés par mot de passe et par rôle, les connexions sont chiffrées (HTTPS) et chaque opération sensible est tracée.' },
  { q: 'Comment obtenir une démonstration ?', a: 'Contactez-nous sur WhatsApp : nous vous présentons le logiciel en direct, sur vos propres cas d’usage, en 15 à 20 minutes.' },
];

function DemoButton({ className = '', children = 'Demander une démo' }) {
  return (
    <a href={DEMO_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-gray-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-lg shadow-orange-500/25 transition-all ${className}`}>
      <MessageCircle className="w-5 h-5" /> {children}
    </a>
  );
}

function SectionTitle({ eyebrow, title, text, dark = false }) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-14">
      <p className="text-orange-500 font-semibold text-sm uppercase tracking-[0.2em] mb-3">{eyebrow}</p>
      <h2 className={`text-3xl md:text-4xl font-extrabold tracking-tight ${dark ? 'text-white' : 'text-gray-900'}`}>{title}</h2>
      {text && <p className={`mt-4 text-lg ${dark ? 'text-white/60' : 'text-gray-600'}`}>{text}</p>}
    </div>
  );
}

// Aperçu visuel : capture réelle du tableau de bord dans un cadre navigateur
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-6 bg-gradient-to-tr from-orange-500/20 to-amber-400/10 blur-3xl rounded-full" />
      <div className="relative rounded-2xl overflow-hidden bg-white shadow-2xl border border-white/10">
        <div className="flex items-center gap-2 bg-gray-100 px-4 py-2.5 border-b border-gray-200">
          <span className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-400" />
            <span className="w-3 h-3 rounded-full bg-amber-400" />
            <span className="w-3 h-3 rounded-full bg-emerald-400" />
          </span>
          <span className="flex-1 text-center text-[11px] text-gray-500 bg-white rounded-md py-1 px-3 truncate border border-gray-200">
            salle-sport.sambasy.com
          </span>
        </div>
        <img
          src="/screens/dashboard.png"
          alt="Tableau de bord de l'application : statistiques, revenus mensuels et derniers paiements"
          className="w-full block"
          loading="eager"
        />
      </div>
      <div className="absolute -bottom-8 -left-4 sm:-left-10 hidden sm:flex items-center gap-3 rounded-2xl bg-gray-900 shadow-2xl px-4 py-3 border border-white/10">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center"><CheckCircle2 className="w-6 h-6 text-emerald-400" /></div>
        <div>
          <p className="text-sm font-bold text-white">Accès autorisé</p>
          <p className="text-xs text-white/50">Scan QR Code · instantané</p>
        </div>
      </div>
    </div>
  );
}

function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [loginMenu, setLoginMenu] = useState(false);

  useEffect(() => {
    document.title = `${PRODUCT_NAME} — Logiciel de gestion de salle de sport avec contrôle d'accès QR Code`;
  }, []);

  const navLinks = [
    { href: '#fonctionnalites', label: 'Fonctionnalités' },
    { href: '#fonctionnement', label: 'Fonctionnement' },
    { href: '#proprietaire', label: 'Contrôle propriétaire' },
    { href: '#faq', label: 'FAQ' },
  ];
  const blogLink = { to: '/blog', label: 'Blog' };

  return (
    <div className="bg-white text-gray-900 scroll-smooth">
      {/* Navigation */}
      <header className="fixed top-0 inset-x-0 z-50 bg-gray-950/85 backdrop-blur border-b border-white/10">
        <nav className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between" aria-label="Navigation principale">
          <a href="#accueil" className="flex items-center">
            <span className="text-white font-extrabold tracking-wide text-lg">SalleSport <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Pro</span></span>
          </a>
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map(l => <a key={l.href} href={l.href} className="text-sm text-white/70 hover:text-white transition-colors">{l.label}</a>)}
            <Link to={blogLink.to} className="text-sm text-white/70 hover:text-white transition-colors">{blogLink.label}</Link>
          </div>
          <div className="hidden lg:flex items-center gap-3">
            <div className="relative">
              <button onClick={() => setLoginMenu(!loginMenu)}
                className="text-sm font-medium text-white/80 hover:text-white px-3 py-2 inline-flex items-center gap-1.5">
                Connexion <ChevronDown className={`w-4 h-4 transition-transform ${loginMenu ? 'rotate-180' : ''}`} />
              </button>
              {loginMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLoginMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 z-50 w-56 rounded-xl bg-white border border-gray-200 shadow-xl py-1.5 overflow-hidden">
                    <Link to="/login" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                      <span className="font-semibold text-gray-900">Personnel</span>
                      <span className="block text-xs text-gray-500">Admin, responsable, agent</span>
                    </Link>
                    <Link to="/login?type=member" className="block px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50">
                      <span className="font-semibold text-gray-900">Adhérent</span>
                      <span className="block text-xs text-gray-500">Numéro de téléphone</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
            <DemoButton className="!px-4 !py-2 text-sm" />
          </div>
          <button className="lg:hidden text-white p-2" onClick={() => setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu">
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>
        {menuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-gray-950 px-5 py-4 space-y-1">
            {navLinks.map(l => <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block py-2 text-white/80">{l.label}</a>)}
            <Link to={blogLink.to} onClick={() => setMenuOpen(false)} className="block py-2 text-white/80">{blogLink.label}</Link>
            <Link to="/login" className="block py-2 text-white/80">Connexion — Personnel</Link>
            <Link to="/login?type=member" className="block py-2 text-white/80">Connexion — Adhérent</Link>
            <DemoButton className="w-full mt-2" />
          </div>
        )}
      </header>

      <main>
        {/* Hero */}
        <section id="accueil" className="relative overflow-hidden bg-gray-950 pt-32 pb-24 lg:pt-40 lg:pb-32">
          <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(ellipse at 80% 20%, rgba(249,115,22,0.35), transparent 50%), radial-gradient(ellipse at 10% 90%, rgba(251,191,36,0.15), transparent 45%)' }} />
          <div className="relative max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-6">
                <Zap className="w-3.5 h-3.5" /> Logiciel de gestion de salle de sport
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.08]">
                Gérez votre salle de sport.{' '}
                <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Contrôlez chaque entrée.</span>
              </h1>
              <p className="mt-6 text-lg text-white/65 max-w-xl leading-relaxed">
                {PRODUCT_NAME} réunit adhérents, abonnements, paiements et contrôle d'accès par QR Code dans une seule plateforme en ligne.
                Vous savez à tout moment qui entre, qui paie, et combien rapporte votre salle.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3">
                <DemoButton />
                <a href="#fonctionnalites" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-white border border-white/15 hover:bg-white/5 transition-colors">
                  Découvrir les fonctionnalités <ArrowRight className="w-4 h-4" />
                </a>
              </div>
              <ul className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-white/70">
                {['100 % en ligne', 'Mobile et ordinateur', 'Sans installation'].map(t => (
                  <li key={t} className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> {t}</li>
                ))}
              </ul>
            </div>
            <HeroVisual />
          </div>
        </section>

        {/* Problèmes */}
        <section className="py-24 bg-gray-50">
          <div className="max-w-7xl mx-auto px-5">
            <SectionTitle eyebrow="Le constat" title="Cahiers, fichiers Excel, argent qui disparaît…"
              text="La gestion manuelle d'une salle de sport fait perdre du temps et de l'argent. Il existe une meilleure façon de faire." />
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { icon: Clock, title: 'Abonnements non suivis', text: 'Des membres continuent à venir après expiration, faute de contrôle fiable à l’entrée.' },
                { icon: CreditCard, title: 'Encaissements invérifiables', text: 'Impossible de savoir qui a encaissé quoi, ni de rapprocher la caisse des inscriptions.' },
                { icon: Lock, title: 'Cartes prêtées', text: 'Une carte d’abonnement circule entre plusieurs personnes sans que personne ne le remarque.' },
              ].map(p => (
                <div key={p.title} className="rounded-2xl bg-white border border-gray-200 p-7">
                  <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center mb-5"><p.icon className="w-6 h-6" /></div>
                  <h3 className="text-lg font-bold">{p.title}</h3>
                  <p className="mt-2 text-gray-600">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Fonctionnalités */}
        <section id="fonctionnalites" className="py-24 scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5">
            <SectionTitle eyebrow="Fonctionnalités" title="Tout ce dont votre salle a besoin, au même endroit"
              text="Une plateforme complète, pensée pour le quotidien des salles de sport et des centres de fitness." />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {FEATURES.map(f => (
                <article key={f.title} className="group rounded-2xl border border-gray-200 p-6 hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/5 transition-all">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mb-5 shadow-lg shadow-orange-500/20">
                    <f.icon className="w-6 h-6 text-gray-950" />
                  </div>
                  <h3 className="text-lg font-bold">{f.title}</h3>
                  <p className="mt-2 text-gray-600 text-[15px] leading-relaxed">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Fonctionnement */}
        <section id="fonctionnement" className="py-24 bg-gray-950 scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5">
            <SectionTitle dark eyebrow="Fonctionnement" title="Opérationnel en 3 étapes"
              text="Aucune formation compliquée : vos agents d'accueil prennent le logiciel en main dès le premier jour." />
            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map(s => (
                <div key={s.n} className="rounded-2xl bg-white/[0.04] border border-white/10 p-8">
                  <p className="text-5xl font-extrabold bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">{s.n}</p>
                  <h3 className="mt-5 text-xl font-bold text-white">{s.title}</h3>
                  <p className="mt-2 text-white/60">{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contrôle d'accès */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-2 lg:order-1 grid grid-cols-2 gap-4">
              <div className="rounded-3xl bg-gradient-to-br from-green-500 to-emerald-700 p-6 text-white shadow-xl">
                <CheckCircle2 className="w-10 h-10 mb-4" strokeWidth={1.5} />
                <p className="text-xl font-extrabold">AUTORISÉ</p>
                <p className="text-white/75 text-sm mt-1">Abonnement valide jusqu'au 28/02</p>
              </div>
              <div className="rounded-3xl bg-gradient-to-br from-red-600 to-red-800 p-6 text-white shadow-xl mt-10">
                <XCircle className="w-10 h-10 mb-4" strokeWidth={1.5} />
                <p className="text-xl font-extrabold">REFUSÉ</p>
                <p className="text-white/75 text-sm mt-1">Aucun abonnement actif</p>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <p className="text-orange-500 font-semibold text-sm uppercase tracking-[0.2em] mb-3">Contrôle d'accès QR Code</p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Un verdict clair à chaque entrée, en une seconde</h2>
              <p className="mt-4 text-lg text-gray-600">Le membre présente sa carte, l'agent la scanne avec un simple téléphone. La décision est prise par le système, pas par l'agent.</p>
              <ul className="mt-8 space-y-4">
                {[
                  'Scan avec la caméra du téléphone, sans matériel spécifique',
                  "Photo du membre affichée pour empêcher le prêt de carte",
                  'Recherche possible par téléphone ou numéro d’adhérent',
                  'Chaque entrée et chaque refus enregistrés automatiquement',
                ].map(t => (
                  <li key={t} className="flex gap-3"><CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" /><span className="text-gray-700">{t}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Contrôle propriétaire */}
        <section id="proprietaire" className="py-24 bg-gray-50 scroll-mt-16">
          <div className="max-w-7xl mx-auto px-5 grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-orange-500 font-semibold text-sm uppercase tracking-[0.2em] mb-3">Contrôle propriétaire</p>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight">Protégez vos revenus, même à distance</h2>
              <p className="mt-4 text-lg text-gray-600">Vous n'êtes pas toujours à la salle ? {PRODUCT_NAME} garde une trace de tout, et vous montre immédiatement ce qui ne va pas.</p>
              <div className="mt-8 space-y-5">
                {OWNER_POINTS.map(p => (
                  <div key={p.text} className="flex gap-4">
                    <div className="w-11 h-11 rounded-xl bg-gray-950 flex items-center justify-center shrink-0"><p.icon className="w-5 h-5 text-amber-400" /></div>
                    <p className="text-gray-700 pt-2">{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl bg-white border border-gray-200 shadow-xl p-6">
              <div className="flex items-center justify-between mb-5">
                <p className="font-bold flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-orange-500" /> Caisse du jour</p>
                <span className="text-xs text-gray-400">Temps réel</span>
              </div>
              {[['Agent 1', '60 000', '6'], ['Agent 2', '25 000', '3']].map(([a, t, c]) => (
                <div key={a} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div><p className="font-semibold">{a}</p><p className="text-xs text-gray-400">{c} paiements</p></div>
                  <p className="font-bold text-emerald-600">{t} FCFA</p>
                </div>
              ))}
              <div className="mt-5 rounded-2xl bg-orange-50 border border-orange-200 p-4 flex gap-3">
                <Bell className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-orange-800">1 anomalie à vérifier</p>
                  <p className="text-xs text-orange-700/80">Abonnement actif sans paiement correspondant</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-gray-500"><Receipt className="w-4 h-4" /> Reçus numérotés · numérotation continue</div>
            </div>
          </div>
        </section>

        {/* Rôles */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-5">
            <SectionTitle eyebrow="Rôles & sécurité" title="Chacun accède uniquement à ce qui le concerne"
              text="Des droits différenciés pour votre équipe, vérifiés par le serveur, et une traçabilité complète des opérations." />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {ROLES.map(r => (
                <div key={r.title} className="rounded-2xl border border-gray-200 p-6 text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-gray-950 flex items-center justify-center mb-4"><Lock className="w-5 h-5 text-amber-400" /></div>
                  <h3 className="font-bold">{r.title}</h3>
                  <p className="mt-2 text-sm text-gray-600">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-24 bg-gray-50 scroll-mt-16">
          <div className="max-w-3xl mx-auto px-5">
            <SectionTitle eyebrow="FAQ" title="Questions fréquentes" />
            <div className="space-y-3">
              {FAQ.map((f, i) => (
                <div key={f.q} className="rounded-2xl bg-white border border-gray-200 overflow-hidden">
                  <button onClick={() => setOpenFaq(openFaq === i ? -1 : i)} aria-expanded={openFaq === i}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left">
                    <h3 className="font-semibold">{f.q}</h3>
                    <ChevronDown className={`w-5 h-5 text-gray-400 shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`px-5 pb-5 text-gray-600 ${openFaq === i ? 'block' : 'hidden'}`}>{f.a}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="relative overflow-hidden bg-gray-950 py-24">
          <div className="absolute inset-0 opacity-50" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.35), transparent 60%)' }} />
          <div className="relative max-w-3xl mx-auto px-5 text-center">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight">Prêt à moderniser votre salle de sport ?</h2>
            <p className="mt-5 text-lg text-white/65">Découvrez {PRODUCT_NAME} en direct lors d'une démonstration personnalisée de 15 à 20 minutes.</p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3 justify-center">
              <DemoButton>Demander une démo sur WhatsApp</DemoButton>
              <Link to="/login" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-white border border-white/15 hover:bg-white/5 transition-colors">
                Accéder à mon espace
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-950 border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-white font-extrabold tracking-wide">SalleSport <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Pro</span></span>
          <p className="text-white/40 text-sm text-center">Logiciel de gestion de salle de sport au Sénégal · Contrôle d'accès QR Code · <Link to="/blog" className="hover:text-white/70 underline underline-offset-2">Blog</Link></p>
          <p className="text-white/40 text-sm">© {new Date().getFullYear()} {PRODUCT_NAME}</p>
        </div>
      </footer>

      {/* Bouton WhatsApp flottant */}
      <a href={DEMO_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Contacter sur WhatsApp"
        className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-green-500 hover:bg-green-400 shadow-xl flex items-center justify-center transition-colors">
        <MessageCircle className="w-7 h-7 text-white" />
      </a>
    </div>
  );
}

export default Landing;
