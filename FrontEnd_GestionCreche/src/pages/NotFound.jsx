import { Link } from "react-router-dom";
import { currentSpace, getUser, homeFor } from "../services/session";
import { T } from "../constants/theme";

export default function NotFound() {
  const target = currentSpace() ? homeFor(getUser()) : "/";
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: T.bg }}>
      <div style={{ textAlign: "center", maxWidth: 360 }}>
        <h1 style={{ fontFamily: "Nunito, sans-serif", fontSize: 24, fontWeight: 900, marginBottom: 8 }}>
          Page introuvable
        </h1>
        <p style={{ color: T.text2, fontSize: 14, marginBottom: 20 }}>
          L'adresse demandée n'existe pas ou a été déplacée.
        </p>
        <Link to={target} style={{ color: T.purple, fontWeight: 700 }}>Revenir à l'accueil</Link>
      </div>
    </main>
  );
}
