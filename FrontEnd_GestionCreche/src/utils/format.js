import { T } from "../constants/theme";

// Valeurs des enums de l'API (migrations Laravel) → libellés et couleurs affichés.

export const GRAVITE = {
  faible: { label: "Faible", color: T.sapin, bg: T.sapinLight },
  moyen: { label: "Moyenne", color: T.amber, bg: T.amberLight },
  eleve: { label: "Élevée", color: T.danger, bg: T.dangerLight },
};

export const FACTURE_STATUT = {
  en_attente: { label: "En attente", color: T.danger, bg: T.dangerLight },
  partiellement_regle: { label: "Partiellement réglée", color: T.amber, bg: T.amberLight },
  regle: { label: "Réglée", color: T.sapinDark, bg: T.sapinLight },
};

export const PRESENCE_STATUT = {
  present: { label: "Présent", color: T.sapin, bg: T.sapinLight },
  retard: { label: "En retard", color: T.amber, bg: T.amberLight },
  absent: { label: "Absent", color: T.danger, bg: T.dangerLight },
};

export const REPAS = { tout: "A tout mangé", un_peu: "A un peu mangé", rien: "N'a pas mangé" };

/** Échelle d'humeur 1–5 telle que stockée par l'API. */
export const HUMEUR = {
  1: { label: "Triste", icon: "😢" },
  2: { label: "Neutre", icon: "😐" },
  3: { label: "Bien", icon: "🙂" },
  4: { label: "Super", icon: "😄" },
  5: { label: "Excellent", icon: "🤩" },
};

/** "13:30:00" → "13h30" ; plage de sieste lisible ou tiret. */
export function formatHeure(value) {
  return value ? value.slice(0, 5).replace(":", "h") : "";
}

export function formatSieste(debut, fin) {
  if (!debut) return "—";
  return fin ? `${formatHeure(debut)} – ${formatHeure(fin)}` : `depuis ${formatHeure(debut)}`;
}

export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août",
  "septembre", "octobre", "novembre", "décembre"];

const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: import.meta.env.VITE_CURRENCY ?? "EUR" });

export const formatMoney = (value) => money.format(Number(value ?? 0));

export const formatDate = (value, options = { day: "numeric", month: "long", year: "numeric" }) =>
  value ? new Date(value).toLocaleDateString("fr-FR", options) : "";

/** Majuscule initiale seulement : « jeudi 10 décembre » → « Jeudi 10 décembre ». */
export const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : "");

export const periodLabel = (mois, annee) => capitalize(`${MOIS[mois - 1] ?? ""} ${annee}`);

export const initials = (person) =>
  `${person?.prenom?.[0] ?? ""}${person?.nom?.[0] ?? ""}`.toUpperCase() || "?";

export const fullName = (person) => [person?.prenom, person?.nom].filter(Boolean).join(" ");

/** Date du jour au format AAAA-MM-JJ, dans le fuseau local (toISOString() donne l'UTC). */
export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
