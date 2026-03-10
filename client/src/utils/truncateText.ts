/**
 * Tronque un texte trop long en ajoutant "..." à la fin
 * @param text Le texte à tronquer
 * @param maxLength Longueur maximale autorisée (par défaut : 20)
 * @returns Texte tronqué avec "..."
 */
export const truncateText = (text: string, maxLength: number = 20): string => {
  if (!text) return "";
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
};
