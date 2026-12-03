// Valeur encodée dans le QR des cartes : une URL vers la page publique
// de vérification, lisible par n'importe quel appareil photo.
export function memberQrValue(member) {
  const token = member?.qr_code || member?.member_number || '';
  return token ? `${window.location.origin}/verify/${token}` : '';
}

// Extrait le jeton depuis un texte scanné (URL complète ou jeton brut).
export function extractQrToken(text) {
  const match = (text || '').match(/\/verify\/([^\s/?#]+)/);
  return match ? match[1] : (text || '').trim();
}
