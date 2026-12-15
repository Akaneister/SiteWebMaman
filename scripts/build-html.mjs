import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { watch } from 'node:fs';
import { createHash } from 'node:crypto';
import posthtml from 'posthtml';
import expressions from 'posthtml-expressions';
import include from 'posthtml-include';
import { minify } from 'html-minifier-terser';
import { SITE_URL, structuredData } from '../src/data/structured-data.mjs';

const PAGES = [
  {
    src: 'src/pages/index.html',
    out: 'dist/index.html',
    locals: {
      title: "Dog sitting à Brest : garde de chien et promenades | ADOG",
      description: 'Dog sitting à Brest et alentours : garde de chien en journée (25 € la demi-journée), pension, promenades, visites à domicile. Première visite offerte.',
      ogTitle: 'ADOG – Dog sitting à Brest et alentours',
      ogDescription: 'Service de dog sitting à Brest et alentours : garde de chien à domicile, promenades et soins personnalisés.',
      ogUrl: 'https://adogpetsitting.fr/',
      homePrefix: '',
      navActive: 'accueil',
    },
  },
  {
    src: 'src/pages/mediation.html',
    out: 'dist/mediation.html',
    locals: {
      title: 'Médiation Animale à Brest – ADOG',
      description: "Médiation animale à Brest et alentours. Animation et thérapie assistées par l'animal (AAA / TAA) avec ADOG pour enfants, adultes et personnes âgées.",
      ogTitle: 'Médiation Animale – ADOG Brest',
      ogDescription: "Médiation animale à Brest : accompagnement émotionnel et thérapeutique avec l'animal.",
      ogUrl: 'https://adogpetsitting.fr/mediation.html',
      homePrefix: './',
      navActive: 'mediation',
    },
  },
  {
    src: 'src/pages/prevention-morsures.html',
    out: 'dist/prevention-morsures.html',
    locals: {
      title: 'Ateliers de prévention des morsures de chien à Brest – ADOG',
      description: "Ateliers de prévention des morsures de chien pour les écoles et collèges de Brest (CE1 à 5e) : comprendre le chien, reconnaître ses signaux et adopter les bons gestes.",
      ogTitle: 'Prévention des morsures de chien – Ateliers scolaires ADOG',
      ogDescription: 'Ateliers ludiques pour apprendre aux enfants les bons réflexes face aux chiens. Écoles et collèges de Brest et alentours.',
      ogUrl: 'https://adogpetsitting.fr/prevention-morsures.html',
      homePrefix: './',
      navActive: 'prevention',
    },
  },
];

const MINIFY_OPTIONS = {
  collapseWhitespace: true,
  removeComments: true,
  minifyCSS: true,
  minifyJS: true,
};

const GOOGLE_REVIEW_URL = 'https://g.page/r/CRDfPTUbB-PgEBM/review';

// Avis Google (voir scripts/fetch-reviews.mjs), préformatés pour le template
async function loadReviews() {
  const data = JSON.parse(await readFile('src/data/reviews.json', 'utf8'));
  const stars = (n) => '★'.repeat(Math.round(n));
  const emptyStars = (n) => '★'.repeat(5 - Math.round(n));
  return {
    writeUrl: GOOGLE_REVIEW_URL,
    count: data.count,
    rating: data.rating ? data.rating.toFixed(1).replace('.', ',') : '',
    ratingStars: data.rating ? stars(data.rating) : '',
    ratingEmptyStars: data.rating ? emptyStars(data.rating) : '',
    reviews: data.reviews.map((r) => ({
      ...r,
      initial: r.author.charAt(0).toUpperCase(),
      stars: stars(r.rating),
      emptyStars: emptyStars(r.rating),
    })),
  };
}

// Ajoute une empreinte du contenu à l'adresse du style et du script : les navigateurs
// ne réutilisent jamais une ancienne version gardée en cache.
async function versioned(file) {
  try {
    const hash = createHash('sha256').update(await readFile(`dist/${file}`)).digest('hex').slice(0, 8);
    return `${file}?v=${hash}`;
  } catch {
    return file; // fichier pas encore généré (npm run dev)
  }
}

async function buildPage({ src, out, locals }, googleReviews) {
  const html = await readFile(src, 'utf8');

  const result = await posthtml([
    include({ root: 'src', encoding: 'utf8' }),
    expressions({ locals: { ...locals, googleReviews } }),
  ]).process(html);

  const [css, js] = [await versioned('style.css'), await versioned('main.js')];
  const withData = result.html
    .replace('href="style.css"', `href="${css}"`)
    .replace('src="main.js"', `src="${js}"`)
    .replace('</head>', () => `${structuredData(locals.navActive)}</head>`);
  const finalHtml = await minify(withData, MINIFY_OPTIONS);

  await writeFile(out, finalHtml, 'utf8');
  console.log(`Built ${out}`);
}

// Plan du site et consignes pour les moteurs de recherche
async function buildSeoFiles() {
  const urls = PAGES.map(({ locals }) => `  <url><loc>${locals.ogUrl}</loc></url>`).join('\n');
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    'utf8',
  );
  await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`, 'utf8');
}

async function buildAll() {
  await mkdir('dist', { recursive: true });
  const googleReviews = await loadReviews();
  for (const page of PAGES) {
    await buildPage(page, googleReviews);
  }
  await buildSeoFiles();
}

await buildAll();

if (process.argv.includes('--watch')) {
  console.log('Watching src/pages and src/partials for changes...');
  const rebuild = () => buildAll().catch((err) => console.error(err));
  watch('src/pages', { recursive: true }, rebuild);
  watch('src/partials', { recursive: true }, rebuild);
  watch('src/data', { recursive: true }, rebuild);
}
