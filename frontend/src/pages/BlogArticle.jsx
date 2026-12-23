import { useEffect } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Calendar } from 'lucide-react';
import { getPost, blogPosts } from '../data/blogPosts';
import { PRODUCT_NAME, DEMO_WHATSAPP_URL } from '../config';

const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

function Block({ block }) {
  if (block.type === 'h2') return <h2 className="mt-10 mb-4 text-2xl font-extrabold tracking-tight text-gray-900">{block.text}</h2>;
  if (block.type === 'ul') return (
    <ul className="my-4 space-y-2.5">
      {block.items.map((item, i) => (
        <li key={i} className="flex gap-3 text-gray-700 leading-relaxed">
          <span className="mt-2 w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" /> {item}
        </li>
      ))}
    </ul>
  );
  return <p className="my-4 text-gray-700 leading-relaxed">{block.text}</p>;
}

function BlogArticle() {
  const { slug } = useParams();
  const post = getPost(slug);

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | ${PRODUCT_NAME}`;
    const meta = document.querySelector('meta[name="description"]');
    const prev = meta?.getAttribute('content');
    meta?.setAttribute('content', post.description);
    return () => { if (meta && prev) meta.setAttribute('content', prev); };
  }, [post]);

  if (!post) return <Navigate to="/blog" replace />;

  const others = blogPosts.filter(p => p.slug !== post.slug).slice(0, 2);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    inLanguage: 'fr',
    author: { '@type': 'Organization', name: PRODUCT_NAME },
    publisher: { '@type': 'Organization', name: PRODUCT_NAME },
    mainEntityOfPage: `https://salle-sport.sambasy.com/blog/${post.slug}`,
  };

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="bg-gray-950 border-b border-white/10">
        <nav className="max-w-3xl mx-auto px-5 h-16 flex items-center justify-between">
          <Link to="/" className="text-white font-extrabold tracking-wide text-lg">
            SalleSport <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">Pro</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/blog" className="text-sm text-white/70 hover:text-white">Blog</Link>
            <Link to="/login" className="text-sm text-white/70 hover:text-white">Connexion</Link>
          </div>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-14">
        <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-orange-600 mb-8">
          <ArrowLeft className="w-4 h-4" /> Tous les articles
        </Link>

        <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">{post.category}</p>
        <h1 className="mt-2 text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">{post.title}</h1>
        <div className="mt-4 flex items-center gap-4 text-sm text-gray-400">
          <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> {fmtDate(post.date)}</span>
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {post.readTime} de lecture</span>
        </div>

        <article className="mt-8">
          {post.content.map((block, i) => <Block key={i} block={block} />)}
        </article>

        {/* CTA */}
        <div className="mt-14 rounded-2xl bg-gray-950 p-8 text-center">
          <h2 className="text-2xl font-extrabold text-white">Gérez votre salle avec {PRODUCT_NAME}</h2>
          <p className="mt-3 text-white/60">Adhérents, abonnements, paiements et contrôle d'accès QR Code dans une seule plateforme en ligne.</p>
          <a href={DEMO_WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-gray-950 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 shadow-lg shadow-orange-500/25 transition-all">
            Demander une démo <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Articles liés */}
        {others.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-bold mb-5">À lire aussi</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {others.map(p => (
                <Link key={p.slug} to={`/blog/${p.slug}`}
                  className="rounded-xl border border-gray-200 p-5 hover:border-orange-300 hover:shadow-lg transition-all">
                  <p className="text-xs font-semibold text-orange-600 uppercase tracking-wider">{p.category}</p>
                  <p className="mt-1.5 font-bold leading-snug">{p.title}</p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="bg-gray-950 border-t border-white/10 py-8">
        <div className="max-w-3xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-white/40">
          <span className="text-white font-extrabold">SalleSport <span className="text-amber-400">Pro</span></span>
          <p>© {new Date().getFullYear()} {PRODUCT_NAME} — Logiciel de gestion de salle de sport</p>
        </div>
      </footer>
    </div>
  );
}

export default BlogArticle;
