import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Check, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import { ErrorState, Loading } from "../../components/ui/States";
import { useApi } from "../../hooks/useApi";
import api, { apiErrorMessage } from "../../services/api";
import { T } from "../../constants/theme";

const EMPTY = {
  nom: "", prenom: "", date_naissance: "", sexe: "M",
  groupe_id: "", allergie: "", obs_medicale: "", statut: "actif",
};

const SEXES = [["M", "Masculin"], ["F", "Féminin"]];
const STATUTS = [["actif", "Actif"], ["inactif", "Inactif"], ["archive", "Archivé"]];

const inputStyle = (hasError) => ({
  width: "100%", padding: "10px 12px", borderRadius: 10,
  border: `1.5px solid ${hasError ? T.danger : T.border}`,
  fontSize: 14, color: T.text1, background: T.surface,
});

const sectionTitle = (color) => ({
  fontSize: 12, fontWeight: 800, color, marginBottom: 16,
  display: "flex", alignItems: "center", gap: 8,
});

function Field({ id, label, required, error, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={id} style={{ fontSize: 12, fontWeight: 700, color: T.text2, display: "block", marginBottom: 5 }}>
        {label}{required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && <div id={`${id}-error`} style={{ fontSize: 12, color: T.danger, marginTop: 4 }}>{error}</div>}
    </div>
  );
}

function Choice({ legend, options, value, onChange }) {
  return (
    <fieldset style={{ border: 0, marginBottom: 16 }}>
      <legend style={{ fontSize: 12, fontWeight: 700, color: T.text2, marginBottom: 5 }}>{legend}</legend>
      <div style={{ display: "flex", gap: 10 }}>
        {options.map(([val, label]) => {
          const active = value === val;
          return (
            <button key={val} type="button" aria-pressed={active} onClick={() => onChange(val)}
              style={{ flex: 1, padding: 10, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700,
                border: `2px solid ${active ? T.purple : T.border}`,
                background: active ? T.purpleLight : T.surface, color: active ? T.purple : T.text2 }}>
              {label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function toForm(enfant) {
  return {
    nom: enfant.nom ?? "",
    prenom: enfant.prenom ?? "",
    date_naissance: enfant.date_naissance ?? "",
    sexe: enfant.sexe ?? "M",
    groupe_id: enfant.groupe?.id ? String(enfant.groupe.id) : "",
    allergie: enfant.allergie ?? "",
    obs_medicale: enfant.obs_medicale ?? "",
    statut: enfant.statut ?? "actif",
  };
}

export default function AdminFormulaireEnfant() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const groupes = useApi("/groupes", { initial: [] });
  const enfant = useApi(isEdit ? `/enfants/${id}` : null);

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Pré-remplissage une fois la fiche chargée.
  const [loadedId, setLoadedId] = useState(null);
  if (isEdit && enfant.data && loadedId !== enfant.data.id) {
    setLoadedId(enfant.data.id);
    setForm(toForm(enfant.data));
  }

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const err = {};
    if (!form.nom.trim()) err.nom = "Le nom est obligatoire.";
    if (!form.prenom.trim()) err.prenom = "Le prénom est obligatoire.";
    if (!form.date_naissance) err.date_naissance = "La date de naissance est obligatoire.";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = { ...form, groupe_id: form.groupe_id || null };
    if (!isEdit) delete payload.statut;

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/enfants/${id}`, payload);
        toast.success("Fiche mise à jour.");
      } else {
        await api.post("/enfants", payload);
        toast.success(`${form.prenom} est inscrit(e).`);
      }
      navigate("/admin/enfants");
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        setErrors(Object.fromEntries(Object.entries(serverErrors).map(([k, v]) => [k, v[0]])));
      }
      toast.error(apiErrorMessage(err, "L'enregistrement a échoué."));
    } finally {
      setSaving(false);
    }
  };

  const title = isEdit ? "Modifier l'enfant" : "Inscrire un enfant";
  const today = new Date().toISOString().slice(0, 10);

  if (isEdit && enfant.loading) return <Shell role="admin" title={title}><Loading /></Shell>;
  if (isEdit && enfant.error) {
    return <Shell role="admin" title={title}><ErrorState message={enfant.error} onRetry={enfant.reload} /></Shell>;
  }

  const describedBy = (key) => (errors[key] ? `enfant-${key}-error` : undefined);

  return (
    <Shell role="admin" title={title}>
      <button type="button" onClick={() => navigate("/admin/enfants")}
        style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: T.text2,
          fontSize: 13, fontWeight: 700, cursor: "pointer", marginBottom: 18 }}>
        <ArrowLeft size={16} aria-hidden="true" /> Retour à la liste
      </button>

      <form onSubmit={handleSubmit} noValidate style={{ maxWidth: 720 }}>
        <div style={{ background: T.surface, borderRadius: 16, border: `1px solid ${T.border}`, overflow: "hidden" }}>
          <div style={{ background: `linear-gradient(135deg, ${T.purple}, ${T.purpleDark})`, padding: "18px 24px" }}>
            <h2 style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>
              {isEdit ? `Fiche de ${form.prenom || "l'enfant"}` : "Nouvelle inscription"}
            </h2>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>Les champs marqués * sont obligatoires.</p>
          </div>

          <div style={{ padding: 24 }}>
            <h3 style={sectionTitle(T.purple)}>Informations personnelles</h3>

            <div className="form-grid">
              <Field id="enfant-nom" label="Nom" required error={errors.nom}>
                <input id="enfant-nom" value={form.nom} onChange={(e) => set("nom", e.target.value)}
                  autoComplete="off" aria-invalid={Boolean(errors.nom)} aria-describedby={describedBy("nom")}
                  style={inputStyle(errors.nom)} />
              </Field>
              <Field id="enfant-prenom" label="Prénom" required error={errors.prenom}>
                <input id="enfant-prenom" value={form.prenom} onChange={(e) => set("prenom", e.target.value)}
                  autoComplete="off" aria-invalid={Boolean(errors.prenom)} aria-describedby={describedBy("prenom")}
                  style={inputStyle(errors.prenom)} />
              </Field>
              <Field id="enfant-date_naissance" label="Date de naissance" required error={errors.date_naissance}>
                <input id="enfant-date_naissance" type="date" max={today} value={form.date_naissance}
                  onChange={(e) => set("date_naissance", e.target.value)}
                  aria-invalid={Boolean(errors.date_naissance)} aria-describedby={describedBy("date_naissance")}
                  style={inputStyle(errors.date_naissance)} />
              </Field>
              <Choice legend="Sexe" options={SEXES} value={form.sexe} onChange={(v) => set("sexe", v)} />
            </div>

            <Field id="enfant-groupe" label="Groupe" error={errors.groupe_id}>
              <div style={{ position: "relative" }}>
                <select id="enfant-groupe" value={form.groupe_id} onChange={(e) => set("groupe_id", e.target.value)}
                  disabled={groupes.loading}
                  style={{ ...inputStyle(errors.groupe_id), appearance: "none", paddingRight: 36, cursor: "pointer" }}>
                  <option value="">{groupes.loading ? "Chargement des groupes…" : "Sans groupe"}</option>
                  {groupes.data.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
                </select>
                <ChevronDown size={14} aria-hidden="true"
                  style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", color: T.text3, pointerEvents: "none" }} />
              </div>
              {groupes.error && <div style={{ fontSize: 12, color: T.danger, marginTop: 4 }}>Groupes indisponibles : {groupes.error}</div>}
            </Field>

            <h3 style={{ ...sectionTitle(T.danger), marginTop: 8 }}>
              <AlertTriangle size={13} aria-hidden="true" /> Informations médicales
            </h3>

            <div className="form-grid">
              <Field id="enfant-allergie" label="Allergies">
                <textarea id="enfant-allergie" value={form.allergie} onChange={(e) => set("allergie", e.target.value)}
                  rows={3} placeholder="Aucune si vide" style={{ ...inputStyle(false), resize: "vertical" }} />
              </Field>
              <Field id="enfant-obs" label="Observations médicales">
                <textarea id="enfant-obs" value={form.obs_medicale} onChange={(e) => set("obs_medicale", e.target.value)}
                  rows={3} placeholder="Antécédents, traitements…" style={{ ...inputStyle(false), resize: "vertical" }} />
              </Field>
            </div>

            {isEdit && <Choice legend="Statut" options={STATUTS} value={form.statut} onChange={(v) => set("statut", v)} />}

            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 16, borderTop: `1px solid ${T.border}`, marginTop: 8 }}>
              <button type="button" onClick={() => navigate("/admin/enfants")}
                style={{ padding: "10px 20px", background: T.bg, color: T.text2, border: `1.5px solid ${T.border}`,
                  borderRadius: 10, fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
                Annuler
              </button>
              <button type="submit" disabled={saving}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "10px 28px", background: T.purple, color: "#fff",
                  border: "none", borderRadius: 10, fontWeight: 800, fontSize: 14,
                  cursor: saving ? "wait" : "pointer", opacity: saving ? 0.75 : 1 }}>
                <Check size={15} aria-hidden="true" />
                {saving ? "Enregistrement…" : isEdit ? "Enregistrer" : "Inscrire l'enfant"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </Shell>
  );
}
