export const GYM_NAME = import.meta.env.VITE_GYM_NAME || 'SALLE DE SPORT';

// Page d'accueil commerciale
export const PRODUCT_NAME = 'SalleSport Pro';
export const CONTACT_WHATSAPP = '221773784814';
export const DEMO_WHATSAPP_URL = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(
  `Bonjour, je souhaite une démonstration de ${PRODUCT_NAME} pour ma salle de sport.`
)}`;
