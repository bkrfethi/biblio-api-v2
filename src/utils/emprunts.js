export const DUREE_JOURS = 14;
export const MAX_EMPRUNTS = 3;

export function formaterDate(date = new Date()) {
  return date.toISOString().split('T')[0]; // "YYYY-MM-DD"
}

export function dateRetourPrevue(dateEmprunt, jours = DUREE_JOURS) {
  const date = new Date(`${dateEmprunt}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + jours);
  return formaterDate(date);
}

export function estEnRetard(emprunt, aujourdhui = new Date()) {
  if (emprunt.dateRetour) return false;
  const dateJourStr = formaterDate(aujourdhui);
  return emprunt.dateRetourPrevue < dateJourStr;
}

export function peutEmprunter(nbEnCours) {
  return nbEnCours < MAX_EMPRUNTS;
}