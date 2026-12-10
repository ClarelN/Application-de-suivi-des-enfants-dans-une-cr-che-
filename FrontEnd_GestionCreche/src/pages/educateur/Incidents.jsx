import { useState } from "react";
import { AlertTriangle, Check, Plus } from "lucide-react";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import Dialog from "../../components/ui/Dialog";
import { AsyncContent } from "../../components/ui/States";
import { useApi } from "../../hooks/useApi";
import api, { apiErrorMessage } from "../../services/api";
import { GRAVITE, formatDate, fullName, todayISO } from "../../utils/format";
import { T } from "../../constants/theme";

const FILTERS = [
  ["tous", "Tous", () => true],
  ["ouverts", "À traiter", (i) => !i.traite],
  ["traites", "Traités", (i) => i.traite],
];

const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${T.border}`, fontSize: 14 };
const labelStyle = { fontSize: 12, fontWeight: 700, color: T.text2, display: "block", marginBottom: 5 };

const EMPTY_FORM = { enfant_id: "", type: "", description: "", gravite: "faible", date: todayISO() };

function IncidentForm({ enfants, onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post("/incidents", form);
      toast.success("Incident signalé.");
      onCreated(data.data);
    } catch (err) {
      toast.error(apiErrorMessage(err, "L'incident n'a pas été enregistré."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor="incident-enfant" style={labelStyle}>Enfant concerné</label>
      <select id="incident-enfant" required value={form.enfant_id} onChange={set("enfant_id")} style={{ ...inputStyle, marginBottom: 14 }}>
        <option value="" disabled>Choisir un enfant</option>
        {enfants.map((e) => <option key={e.id} value={e.id}>{fullName(e)}</option>)}
      </select>

      <div className="form-grid">
        <div style={{ marginBottom: 14 }}>
          <label htmlFor="incident-type" style={labelStyle}>Type</label>
          <input id="incident-type" required maxLength={255} value={form.type} onChange={set("type")}
            placeholder="Chute, fièvre, conflit…" style={inputStyle} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label htmlFor="incident-date" style={labelStyle}>Date</label>
          <input id="incident-date" type="date" required max={todayISO()} value={form.date} onChange={set("date")} style={inputStyle} />
        </div>
      </div>

      <fieldset style={{ border: 0, marginBottom: 14 }}>
        <legend style={labelStyle}>Gravité</legend>
        <div style={{ display: "flex", gap: 8 }}>
          {Object.entries(GRAVITE).map(([value, g]) => {
            const active = form.gravite === value;
            return (
              <button key={value} type="button" aria-pressed={active} onClick={() => setForm((f) => ({ ...f, gravite: value }))}
                style={{ flex: 1, padding: 9, borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 700,
                  border: `2px solid ${active ? g.color : T.border}`, background: active ? g.bg : T.surface, color: active ? g.color : T.text2 }}>
                {g.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label htmlFor="incident-description" style={labelStyle}>Description</label>
      <textarea id="incident-description" rows={3} value={form.description} onChange={set("description")}
        placeholder="Circonstances, soins apportés, parents prévenus…" style={{ ...inputStyle, resize: "vertical", marginBottom: 18 }} />

      <button type="submit" disabled={saving}
        style={{ width: "100%", padding: 11, background: T.danger, color: "#fff", border: "none", borderRadius: 10,
          fontWeight: 800, fontSize: 14, cursor: saving ? "wait" : "pointer", opacity: saving ? 0.75 : 1 }}>
        {saving ? "Enregistrement…" : "Signaler l'incident"}
      </button>
    </form>
  );
}

export default function Incidents({ role = "edu" }) {
  const incidents = useApi("/incidents", { initial: [] });
  const enfants = useApi("/enfants", { initial: [] });
  const [filter, setFilter] = useState("ouverts");
  const [formOpen, setFormOpen] = useState(false);
  const [pending, setPending] = useState(null);

  const predicate = FILTERS.find(([key]) => key === filter)[2];
  const visible = incidents.data.filter(predicate);

  const marquerTraite = async (incident) => {
    setPending(incident.id);
    try {
      const { data } = await api.patch(`/incidents/${incident.id}`, { traite: true });
      incidents.setData((list) => list.map((i) => (i.id === incident.id ? data.data : i)));
      toast.success("Incident marqué comme traité.");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setPending(null);
    }
  };

  const onCreated = (incident) => {
    incidents.setData((list) => [incident, ...list]);
    setFormOpen(false);
  };

  return (
    <Shell role={role} title="Incidents">
      <div style={{ display: "flex", gap: 8, marginBottom: 18, flexWrap: "wrap", alignItems: "center" }}>
        <div role="group" aria-label="Filtrer les incidents" style={{ display: "flex", gap: 8 }}>
          {FILTERS.map(([key, label, test]) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}
              style={{ padding: "8px 16px", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer",
                border: `1px solid ${filter === key ? T.danger : T.border}`,
                background: filter === key ? T.danger : T.surface, color: filter === key ? "#fff" : T.text2 }}>
              {label} ({incidents.data.filter(test).length})
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setFormOpen(true)}
          style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", background: T.danger,
            color: "#fff", border: "none", borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
          <Plus size={15} aria-hidden="true" /> Signaler un incident
        </button>
      </div>

      <AsyncContent loading={incidents.loading} error={incidents.error} onRetry={incidents.reload}
        isEmpty={!visible.length} empty={filter === "ouverts" ? "Aucun incident à traiter." : "Aucun incident."}>
        <ul style={{ listStyle: "none", display: "grid", gap: 12 }}>
          {visible.map((inc) => {
            const g = GRAVITE[inc.gravite] ?? GRAVITE.moyen;
            return (
              <li key={inc.id} style={{ background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`,
                borderLeft: `4px solid ${inc.traite ? T.border : g.color}`, padding: "14px 16px",
                display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
                <span aria-hidden="true" style={{ width: 38, height: 38, borderRadius: 10, background: g.bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
                  <AlertTriangle size={17} color={g.color} />
                </span>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <h2 style={{ fontSize: 15, fontWeight: 800 }}>{inc.type}</h2>
                    <span style={{ background: g.bg, color: g.color, padding: "2px 9px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>{g.label}</span>
                    {inc.traite && <span style={{ fontSize: 11, fontWeight: 700, color: T.tealDark }}>Traité</span>}
                  </div>
                  <p style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{fullName(inc.enfant)}, {formatDate(inc.date)}</p>
                  {inc.description && <p style={{ fontSize: 13, marginTop: 6 }}>{inc.description}</p>}
                </div>
                {!inc.traite && (
                  <button type="button" onClick={() => marquerTraite(inc)} disabled={pending === inc.id}
                    style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 12px", background: T.tealLight, color: T.tealDark,
                      border: "none", borderRadius: 9, fontWeight: 700, fontSize: 12, cursor: "pointer", opacity: pending === inc.id ? 0.6 : 1 }}>
                    <Check size={13} aria-hidden="true" /> Marquer traité
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </AsyncContent>

      <Dialog open={formOpen} title="Signaler un incident" onClose={() => setFormOpen(false)}>
        {enfants.error
          ? <p style={{ color: T.danger, fontSize: 13 }}>{enfants.error}</p>
          : <IncidentForm enfants={enfants.data} onCreated={onCreated} />}
      </Dialog>
    </Shell>
  );
}
