export function formatPrice(value) {
  if (!value && value !== 0) return '-';
  const num = Number(value);
  if (isNaN(num)) return value;
  return Math.round(num).toLocaleString('fr-FR');
}

// Numéro de reçu séquentiel (basé sur l'id du paiement)
export function formatReceipt(id) {
  return `R-${String(id).padStart(6, '0')}`;
}
