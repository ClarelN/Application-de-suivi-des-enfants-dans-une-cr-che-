import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { T } from "../../constants/theme";

/** Fenêtre modale native (<dialog>) : focus piégé, Échap et fond gérés par le navigateur. */
export default function Dialog({ open, title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} onCancel={onClose} aria-labelledby="dialog-title"
      style={{ border: "none", borderRadius: 16, padding: 0, width: "min(440px, calc(100vw - 32px))",
        boxShadow: "0 20px 60px rgba(0,0,0,0.25)", color: T.text1 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "16px 20px", borderBottom: `1px solid ${T.border}` }}>
        <h2 id="dialog-title" style={{ fontSize: 16, fontWeight: 800 }}>{title}</h2>
        <button type="button" onClick={onClose} aria-label="Fermer"
          style={{ background: "none", border: "none", cursor: "pointer", color: T.text2, display: "flex" }}>
          <X size={18} />
        </button>
      </header>
      <div style={{ padding: 20 }}>{open && children}</div>
    </dialog>
  );
}
