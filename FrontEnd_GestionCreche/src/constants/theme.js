/*
 * Palette « cahier de liaison » : encre marine sur papier d'école,
 * et des couleurs de gommettes pour distinguer les espaces et les statuts.
 *   sapin  → équipe éducative, présences, validations
 *   ciel   → parents
 *   encre  → administration, texte
 */
export const T = {
  sapin:       "#1F7A5A",
  sapinLight:  "#E2F0E8",
  sapinDark:   "#135740",
  ciel:        "#2D6FB7",
  cielLight:   "#E3EDF8",
  cielDark:    "#1C4E86",
  encre:       "#2B3A67",
  encreLight:  "#E7EAF3",
  encreDark:   "#1E2B4D",
  amber:       "#9A6B00",
  amberLight:  "#FBF0D2",
  danger:      "#C3343A",
  dangerLight: "#FBE8E8",
  marge:       "#E0565B",
  bg:          "#F3F5F2",
  surface:     "#FFFFFF",
  text1:       "#1E2B4D",
  text2:       "#56607A",
  text3:       "#8790A3",
  border:      "#D8DEE5",
};

export const FONT_UI = "var(--font-ui)";
export const FONT_MAIN = "var(--font-main)";

export const ROLES = {
  edu:    { color: T.sapin, light: T.sapinLight, dark: T.sapinDark, label: "Éducateur" },
  parent: { color: T.ciel,  light: T.cielLight,  dark: T.cielDark,  label: "Parent" },
  admin:  { color: T.encre, light: T.encreLight, dark: T.encreDark, label: "Admin" },
};
