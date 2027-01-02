export const creativePaths = [
  { href: '/caricatures/', title: 'Caricatures', action: 'Try a sample', note: 'Turn a photo into a portrait.', image: '/images/caricature-hero-v2.webp' },
  { href: '/name-plates/', title: 'Name plates', action: 'Design yours', note: 'See your name on a handmade design.', image: '/images/name-plates-hero-v2.webp' },
  { href: '/digital-prints/', title: 'Digital art', action: 'Plan your artwork', note: 'Choose a style for your space.', image: '/images/digital-hero-v3.webp' },
  { href: '/artzy-world/preview/', title: 'Artzy World', action: 'Try a room', note: 'See art on a wall before you buy.', image: '/images/artzy-world-hero-v2.webp' },
];
export function museKey(path: string) {
  return 'artzy-muse-conversation-v6:' + (path.replace(/\/+$/, '') || '/');
}
export const startLinks: Record<string, string> = {
  '/caricatures': '#caricature-builder',
  '/name-plates': '#name-plate-builder',
  '/digital-prints': '#digital-planner',
  '/personalised': '#personalised-concept',
  '/artzy-world': '/artzy-world/preview/',
};
export function museIntroduction(path: string, language: 'en'|'hi'|'mr', fallback: string) {
  if (language === 'en') return fallback;
  const translations: Record<string, [string,string]> = {
    '/caricatures': ['फ़ोटो या नमूना चुनें, फिर चित्र की शैली चुनें।','फोटो किंवा नमुना निवडा, मग चित्राची शैली निवडा.'],
    '/name-plates': ['नेमप्लेट पर कौन सा नाम लिखना है?','नावाच्या पाटीवर कोणते नाव लिहायचे आहे?'],
    '/digital-prints': ['चित्र कहाँ लगाना है? रंग और आकार चुनें।','चित्र कुठे लावायचे आहे? रंग आणि आकार निवडा.'],
    '/artzy-world': ['नमूना कमरा या अपनी दीवार की फ़ोटो चुनें।','नमुना खोली किंवा तुमच्या भिंतीचा फोटो निवडा.'],
  };
  return translations[path.replace(/\/+$/, '')]?.[language === 'hi' ? 0 : 1] || '';
}
