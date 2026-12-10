import { useMemo, useState } from "react";
import { Check, CheckSquare, Clock, HelpCircle, X } from "lucide-react";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import { AsyncContent } from "../../components/ui/States";
import { useApi } from "../../hooks/useApi";
import api, { apiErrorMessage, listFrom } from "../../services/api";
import { PRESENCE_STATUT, fullName, initials, todayISO } from "../../utils/format";
import { T } from "../../constants/theme";

const CHOICES = [
  ["present", "P", T.teal],
  ["retard", "R", T.amber],
  ["absent", "A", T.danger],
];

/** Appel du jour (ou d'une date passée) pour les enfants visibles par l'utilisateur. */
export default function Presences({ role = "edu" }) {
  const [date, setDate] = useState(todayISO());
  const enfants = useApi("/enfants", { initial: [] });
  const appel = useApi(`/presences?date=${date}`, { select: listFrom, initial: [] });

  // Saisies locales non encore enregistrées, par date puis par enfant.
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(false);

  const saved = useMemo(
    () => Object.fromEntries(appel.data.map((p) => [p.enfant_id, p.statut])),
    [appel.data],
  );
  const dayEdits = edits[date] ?? {};
  const statutOf = (id) => dayEdits[id] ?? saved[id] ?? null;
  const dirty = Object.keys(dayEdits).length > 0;

  const setStatut = (id, statut) => setEdits((e) => ({ ...e, [date]: { ...e[date], [id]: statut } }));
  const toutPresent = () => setEdits((e) => ({
    ...e,
    [date]: Object.fromEntries(enfants.data.map((enfant) => [enfant.id, statutOf(enfant.id) ?? "present"])),
  }));

  const counts = enfants.data.reduce((acc, e) => {
    const s = statutOf(e.id) ?? "non_renseigne";
    return { ...acc, [s]: (acc[s] ?? 0) + 1 };
  }, {});

  const handleSave = async () => {
    const presences = enfants.data
      .filter((e) => statutOf(e.id))
      .map((e) => ({ enfant_id: e.id, status: statutOf(e.id) }));
    if (!presences.length) return toast.error("Aucune présence à enregistrer.");

    setSaving(true);
    try {
      const { data } = await api.post("/presences/batch", { date, presences });
      toast.success(data.message ?? "Présences enregistrées.");
      setEdits((e) => ({ ...e, [date]: {} }));
      appel.reload();
    } catch (err) {
      toast.error(apiErrorMessage(err, "L'appel n'a pas été enregistré."));
    } finally {
      setSaving(false);
    }
  };

  const loading = enfants.loading || appel.loading;
  const error = enfants.error || appel.error;
  const dateLabel = new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Shell role={role} title="Présences">
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 18 }}>
        <label htmlFor="presence-date" style={{ fontSize: 13, fontWeight: 700 }}>Jour de l'appel</label>
        <input id="presence-date" type="date" value={date} max={todayISO()} onChange={(e) => setDate(e.target.value || todayISO())}
          style={{ padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${T.border}`, fontSize: 13 }} />
        <span style={{ fontSize: 13, color: T.text2, textTransform: "capitalize" }}>{dateLabel}</span>
      </div>

      <div className="pres-stats">
        {[
          [CheckSquare, "present", "Présents", T.teal, T.tealLight],
          [Clock, "retard", "En retard", T.amber, T.amberLight],
          [X, "absent", "Absents", T.danger, T.dangerLight],
          [HelpCircle, "non_renseigne", "Non pointés", T.text2, T.bg],
        ].map(([Icon, key, label, color, bg]) => (
          <div key={key} style={{ background: bg, borderRadius: 14, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
            <Icon size={20} color={color} aria-hidden="true" />
            <div>
              <div style={{ fontSize: 22, fontWeight: 900, color }}>{loading ? "–" : counts[key] ?? 0}</div>
              <div style={{ fontSize: 12, color: T.text2 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      <section style={{ background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`, overflow: "hidden" }}>
        <header style={{ padding: "14px 16px", borderBottom: `1px solid ${T.border}`, display: "flex",
          justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <h2 style={{ fontSize: 14, fontWeight: 800 }}>
            {enfants.data.length} enfant{enfants.data.length > 1 ? "s" : ""}
            {dirty && <span style={{ fontWeight: 600, color: T.amber }}>, modifications non enregistrées</span>}
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={toutPresent} disabled={!enfants.data.length}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 14px", background: T.tealLight, color: T.tealDark,
                border: "none", borderRadius: 10, fontWeight: 700, fontSize: 12, cursor: "pointer" }}>
              <Check size={13} aria-hidden="true" /> Compléter en présent
            </button>
            <button type="button" onClick={handleSave} disabled={saving || !dirty}
              style={{ padding: "8px 16px", background: T.teal, color: "#fff", border: "none", borderRadius: 10, fontWeight: 700,
                fontSize: 12, cursor: saving ? "wait" : "pointer", opacity: saving || !dirty ? 0.6 : 1 }}>
              {saving ? "Enregistrement…" : "Enregistrer l'appel"}
            </button>
          </div>
        </header>

        <AsyncContent loading={loading} error={error} onRetry={() => { enfants.reload(); appel.reload(); }}
          isEmpty={!enfants.data.length}
          empty={role === "edu" ? "Aucun enfant dans vos groupes. Demandez à l'administration de vous affecter un groupe." : "Aucun enfant inscrit."}>
          <ul style={{ listStyle: "none" }}>
            {enfants.data.map((e) => {
              const statut = statutOf(e.id);
              const style = PRESENCE_STATUT[statut] ?? { bg: T.bg, color: T.text2, label: "Non pointé" };
              return (
                <li key={e.id} className="pres-row">
                  <span aria-hidden="true" style={{ width: 40, height: 40, borderRadius: "50%", background: style.bg, color: style.color,
                    display: "grid", placeItems: "center", fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                    {initials(e)}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{fullName(e)}</div>
                    <div style={{ fontSize: 12, color: T.text2 }}>{e.groupe?.nom ?? "Sans groupe"}</div>
                  </div>
                  <div role="radiogroup" aria-label={`Présence de ${fullName(e)}`} style={{ display: "flex", gap: 6 }}>
                    {CHOICES.map(([value, letter, color]) => {
                      const active = statut === value;
                      return (
                        <button key={value} type="button" role="radio" aria-checked={active}
                          aria-label={PRESENCE_STATUT[value].label} title={PRESENCE_STATUT[value].label}
                          onClick={() => setStatut(e.id, value)} className="pres-btn"
                          style={{ background: active ? color : T.bg, color: active ? "#fff" : T.text2 }}>
                          {letter}
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </AsyncContent>
      </section>
    </Shell>
  );
}
