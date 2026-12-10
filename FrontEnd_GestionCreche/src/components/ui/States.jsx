import { AlertCircle, Inbox, Loader2 } from "lucide-react";
import { T } from "../../constants/theme";

const box = {
  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
  gap: 8, padding: "28px 16px", textAlign: "center", color: T.text2, fontSize: 13,
};

export function Loading({ label = "Chargement…" }) {
  return (
    <div style={box} role="status" aria-live="polite">
      <Loader2 size={22} className="spin" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Empty({ children = "Rien à afficher pour l'instant." }) {
  return (
    <div style={box}>
      <Inbox size={22} aria-hidden="true" />
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div style={{ ...box, color: T.danger }} role="alert">
      <AlertCircle size={22} aria-hidden="true" />
      {message}
      {onRetry && (
        <button type="button" onClick={onRetry}
          style={{ marginTop: 4, padding: "6px 14px", borderRadius: 8, border: `1px solid ${T.border}`,
            background: T.surface, color: T.text1, fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
          Réessayer
        </button>
      )}
    </div>
  );
}

/** Affiche le bon état ; `children` n'est rendu que si les données sont prêtes et non vides. */
export function AsyncContent({ loading, error, onRetry, isEmpty, empty, children }) {
  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (isEmpty) return <Empty>{empty}</Empty>;
  return children;
}
