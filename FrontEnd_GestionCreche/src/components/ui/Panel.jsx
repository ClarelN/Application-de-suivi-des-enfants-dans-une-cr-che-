import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { T } from "../../constants/theme";

/** Carte de tableau de bord : titre, lien « Voir tout » optionnel, contenu. */
export default function Panel({ title, icon: Icon, iconColor = T.purple, to, linkLabel = "Voir tout", children, footer }) {
  return (
    <section style={{ background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`, overflow: "hidden" }}>
      <header style={{ padding: "14px 16px", borderBottom: `1px solid ${T.border}`, display: "flex",
        justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <h2 style={{ fontSize: 14, fontWeight: 800, display: "flex", alignItems: "center", gap: 6 }}>
          {Icon && <Icon size={14} color={iconColor} aria-hidden="true" />} {title}
        </h2>
        {to && (
          <Link to={to} style={{ color: T.tealDark, fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center",
            gap: 3, textDecoration: "none" }}>
            {linkLabel} <ChevronRight size={12} aria-hidden="true" />
          </Link>
        )}
      </header>
      {children}
      {footer}
    </section>
  );
}
