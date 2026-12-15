// Données structurées (schema.org) lues par Google. Garder les prix, horaires et
// coordonnées identiques à ceux affichés sur le site.
export const SITE_URL = 'https://adogpetsitting.fr/';
const BUSINESS_ID = `${SITE_URL}#adog`;

const offer = (name, price, unit) => ({
  '@type': 'Offer',
  itemOffered: { '@type': 'Service', name },
  priceSpecification: {
    '@type': 'UnitPriceSpecification',
    price,
    priceCurrency: 'EUR',
    ...(unit && { unitText: unit }),
  },
});

const business = {
  '@type': 'LocalBusiness',
  '@id': BUSINESS_ID,
  name: 'ADOG',
  description: 'Dog sitting à Brest et alentours : garde de chien en journée, pension, promenades et visites à domicile.',
  url: SITE_URL,
  telephone: '+33601055082',
  email: 'adog.mediation@gmail.com',
  image: [`${SITE_URL}assets/partage.jpg`, `${SITE_URL}assets/chien-main.jpg`],
  logo: `${SITE_URL}assets/logo.png`,
  priceRange: '12 € - 50 €',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Brest',
    addressRegion: 'Bretagne',
    addressCountry: 'FR',
  },
  areaServed: [{ '@type': 'City', name: 'Brest' }, 'Brest et alentours'],
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '08:00',
    closes: '18:00',
  },
  sameAs: [
    'https://www.instagram.com/adog.mediation/',
    'https://www.facebook.com/p/Adog-pet-sitting-61589345139394/',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Garde de chien et visites à domicile',
    itemListElement: [
      offer('Garde de chien, demi-journée', 25),
      offer('Garde de chien, journée complète', 50),
      offer('Sortie hygiène de 15 minutes', 15),
      offer('Pension pour chien, 1 à 3 jours', 30, 'jour'),
      offer('Pension pour chien, 3 à 7 jours', 25, 'jour'),
      offer('Pension pour chien, 7 jours et +', 20, 'jour'),
      offer('Visite à domicile courte', 12),
      offer('Visite à domicile complète', 20),
      offer('Visite à domicile étendue', 25),
    ],
  },
};

const service = (name, url) => ({
  '@type': 'Service',
  name,
  url,
  areaServed: 'Brest et alentours',
  provider: { '@type': 'LocalBusiness', '@id': BUSINESS_ID, name: 'ADOG', url: SITE_URL },
});

const BY_PAGE = {
  accueil: business,
  mediation: service('Médiation animale', `${SITE_URL}mediation.html`),
  prevention: service('Ateliers de prévention des morsures de chien', `${SITE_URL}prevention-morsures.html`),
};

export const structuredData = (page) =>
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...BY_PAGE[page] })}</script>`;
