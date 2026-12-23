import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Calendar } from 'lucide-react';
import { blogPosts } from '../data/blogPosts';
import { PRODUCT_NAME } from '../config';

const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

function Blog() {
  useEffect(() => {
    document.title = `Blog — Conseils gestion de salle de sport | ${PRODUCT_NAME}`;
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute('content');
    meta?.setAttribute('content', 'Conseils pratiques pour gérer une salle de sport : adhérents, abonnements, contrôle d\u2019accès QR Code, paiements et pilotage à distance.');
    return () => { if (meta && prev) meta.setAttribute('content', prev); };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-gray-950 border-b border-white/10">
        <nav className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="text-white font-extrabold tracking-wide text-lg">
            SalleSport <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Pro</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-sm text-white/70 hover:text-white">Accueil</Link>
            <Link to="/login" className="text-sm text-white/70 hover:text-white">Connexion</Link>
          </div>
        </nav>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-16">
        <p className="text-orange-500 font-semibold text-sm uppercase tracking-[0.2em] mb-3">Blog</p>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Conseils pour gérer votre salle de sport</h1>
        <p className="mt-4 text-lg text-gray-600 max-w-2xl">
          Guides pratiques sur la gestion d'adhérents, les abonnements, le contrôle d'accès QR Code et le pilotage à distance de votre salle.
        </p>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogPosts.map(post => (
            <article key={post.slug} className="rounded-2xl bg-white border border-gray-200 p-6 flex flex-col hover:border-orange-300 hover:shadow-xl hover:shadow-orange-500/5 transition-all">
              <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">{post.category}</p>
              <h2 className="mt-2 text-lg font-bold leading-snug">
                <Link to={`/blog/${post.slug}`} className="hover:text-orange-600 transition-colors">{post.title}</Link>
              </h2>
              <p className="mt-3 text-sm text-gray-600 leading-relaxed flex-1">{post.description}</p>
              <div className="mt-5 flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {fmtDate(post.date)}</span>
                <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {post.readTime}</span>
              </div>
              <Link to={`/blog/${post.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-orange-600 hover:text-orange-700">
                Lire l'article <ArrowRight className="w-4 h-4" />
              </Link>
            </article>
          ))}
        </div>
      </main>

      <footer className="bg-gray-950 border-t border-white/10 py-8">
        <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/40">
          <span className="text-white font-extrabold">SalleSport <span className="text-amber-400">Pro</span></span>
          <p>© {new Date().getFullYear()} {PRODUCT_NAME} — Logiciel de gestion de salle de sport</p>
        </div>
      </footer>
    </div>
  );
}

export default Blog;
