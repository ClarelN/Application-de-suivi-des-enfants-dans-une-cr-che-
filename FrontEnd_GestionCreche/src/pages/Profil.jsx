import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, LogOut, Mail, Shield } from "lucide-react";
import toast from "react-hot-toast";
import Shell from "../components/layout/Shell";
import api, { apiErrorMessage } from "../services/api";
import { logout } from "../services/auth";
import { getUser, updateStoredUser } from "../services/session";
import { ROLES, T } from "../constants/theme";

const inputStyle = {
  width: "100%", padding: "10px 12px", borderRadius: 10,
  border: `1.5px solid ${T.border}`, fontSize: 14, color: T.text1, background: T.surface,
};

const card = { background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`, overflow: "hidden" };
const cardTitle = {
  padding: "14px 18px", borderBottom: `1px solid ${T.border}`, fontSize: 14, fontWeight: 800,
  display: "flex", alignItems: "center", gap: 6,
};

function Field({ id, label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label htmlFor={id} style={{ fontSize: 12, fontWeight: 700, color: T.text2, display: "block", marginBottom: 5 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const EMPTY_PASSWORDS = { ancien: "", nouveau: "", confirmation: "" };

export default function Profil({ role = "edu" }) {
  const navigate = useNavigate();
  const R = ROLES[role];
  const stored = getUser() ?? {};

  const [form, setForm] = useState({ nom: stored.nom ?? "", prenom: stored.prenom ?? "", email: stored.email ?? "" });
  const [identity, setIdentity] = useState(form);
  const [passwords, setPasswords] = useState(EMPTY_PASSWORDS);
  const [savingInfo, setSavingInfo] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const initials = `${identity.prenom?.[0] ?? ""}${identity.nom?.[0] ?? ""}`.toUpperCase() || "?";

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    setSavingInfo(true);
    try {
      const { data } = await api.put("/profile", form);
      const saved = { nom: data.utilisateur.nom, prenom: data.utilisateur.prenom, email: data.utilisateur.email };
      updateStoredUser(saved);
      setIdentity(saved);
      toast.success("Profil mis à jour.");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Le profil n'a pas pu être enregistré."));
    } finally {
      setSavingInfo(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (passwords.nouveau.length < 8) return toast.error("Le nouveau mot de passe doit faire au moins 8 caractères.");
    if (passwords.nouveau !== passwords.confirmation) return toast.error("La confirmation ne correspond pas au nouveau mot de passe.");

    setSavingPw(true);
    try {
      await api.put("/profile/password", {
        ancien_password: passwords.ancien,
        nouveau_password: passwords.nouveau,
        nouveau_password_confirmation: passwords.confirmation,
      });
      toast.success("Mot de passe modifié.");
      setPasswords(EMPTY_PASSWORDS);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Le mot de passe n'a pas pu être modifié."));
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logout().catch(() => {});
    navigate("/", { replace: true });
  };

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm((f) => ({ ...f, [key]: e.target.value })) });
  const bindPw = (key) => ({ value: passwords[key], onChange: (e) => setPasswords((p) => ({ ...p, [key]: e.target.value })) });

  return (
    <Shell role={role} title="Mon profil">
      <div className="profil-grid">
        <section style={{ ...card, padding: 20, textAlign: "center", alignSelf: "start" }} aria-label="Identité">
          <div aria-hidden="true" style={{ width: 80, height: 80, margin: "0 auto 12px", borderRadius: "50%",
            background: `linear-gradient(135deg, ${R.color}, ${R.dark})`, display: "grid", placeItems: "center",
            fontSize: 28, fontWeight: 800, color: "#fff" }}>
            {initials}
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 800 }}>{identity.prenom} {identity.nom}</h2>
          <span style={{ display: "inline-block", margin: "6px 0", background: R.light, color: R.color, padding: "4px 12px",
            borderRadius: 20, fontSize: 12, fontWeight: 700 }}>
            {R.label}
          </span>
          <div style={{ height: 1, background: T.border, margin: "14px 0" }} />
          <p style={{ display: "flex", gap: 8, alignItems: "center", justifyContent: "center", fontSize: 13, color: T.text2, wordBreak: "break-all" }}>
            <Mail size={13} color={T.text3} aria-hidden="true" /> {identity.email}
          </p>
          <button type="button" onClick={handleLogout}
            style={{ width: "100%", marginTop: 16, padding: 10, background: "transparent", border: `1.5px solid ${T.danger}`,
              borderRadius: 10, color: T.danger, fontWeight: 700, fontSize: 13, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <LogOut size={14} aria-hidden="true" /> Se déconnecter
          </button>
        </section>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <section style={card}>
            <h2 style={cardTitle}>Informations personnelles</h2>
            <form onSubmit={handleSaveInfo} style={{ padding: 18 }}>
              <div className="form-grid">
                <Field id="profil-nom" label="Nom">
                  <input id="profil-nom" required autoComplete="family-name" style={inputStyle} {...bind("nom")} />
                </Field>
                <Field id="profil-prenom" label="Prénom">
                  <input id="profil-prenom" required autoComplete="given-name" style={inputStyle} {...bind("prenom")} />
                </Field>
              </div>
              <Field id="profil-email" label="Adresse e-mail">
                <input id="profil-email" type="email" required autoComplete="email" style={inputStyle} {...bind("email")} />
              </Field>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" disabled={savingInfo}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 22px", background: R.color, color: "#fff",
                    border: "none", borderRadius: 10, fontWeight: 800, fontSize: 14, cursor: "pointer", opacity: savingInfo ? 0.75 : 1 }}>
                  <Check size={14} aria-hidden="true" /> {savingInfo ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </form>
          </section>

          <section style={card}>
            <h2 style={cardTitle}><Shield size={15} color={R.color} aria-hidden="true" /> Mot de passe</h2>
            <form onSubmit={handleSavePassword} style={{ padding: 18 }}>
              <Field id="pw-ancien" label="Mot de passe actuel">
                <input id="pw-ancien" type="password" required autoComplete="current-password" style={inputStyle} {...bindPw("ancien")} />
              </Field>
              <div className="form-grid">
                <Field id="pw-nouveau" label="Nouveau mot de passe (8 caractères minimum)">
                  <input id="pw-nouveau" type="password" required minLength={8} autoComplete="new-password" style={inputStyle} {...bindPw("nouveau")} />
                </Field>
                <Field id="pw-confirmation" label="Confirmation">
                  <input id="pw-confirmation" type="password" required autoComplete="new-password" style={inputStyle} {...bindPw("confirmation")} />
                </Field>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button type="submit" disabled={savingPw}
                  style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 22px", background: T.coral, color: "#fff",
                    border: "none", borderRadius: 10, fontWeight: 800, fontSize: 14, cursor: "pointer", opacity: savingPw ? 0.75 : 1 }}>
                  <Check size={14} aria-hidden="true" /> {savingPw ? "Modification…" : "Changer le mot de passe"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </Shell>
  );
}
