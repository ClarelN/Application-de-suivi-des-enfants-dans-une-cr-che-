import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import toast from "react-hot-toast";
import Shell from "../../components/layout/Shell";
import Dialog from "../../components/ui/Dialog";
import { AsyncContent } from "../../components/ui/States";
import { useApi } from "../../hooks/useApi";
import api, { apiErrorMessage } from "../../services/api";
import { FACTURE_STATUT, formatMoney, fullName, initials, periodLabel } from "../../utils/format";
import { T } from "../../constants/theme";

const FILTERS = [
  ["tous", "Toutes"],
  ["impaye", "Non réglées"],
  ["regle", "Réglées"],
];

const MODES = [["especes", "Espèces"], ["virement", "Virement"], ["cheque", "Chèque"], ["carte", "Carte"]];

const resteDu = (f) => Math.max(0, Number(f.montant_du) - Number(f.montant_paye ?? 0));
const cell = { padding: "11px 14px", fontSize: 13 };
const inputStyle = { width: "100%", padding: "10px 12px", borderRadius: 10, border: `1.5px solid ${T.border}`, fontSize: 14 };

function PaiementForm({ facture, onDone }) {
  const [montant, setMontant] = useState(resteDu(facture).toFixed(2));
  const [mode, setMode] = useState("especes");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.post(`/factures/${facture.id}/paiement`, { montant, mode, note: note || null });
      toast.success("Paiement enregistré.");
      onDone(data.data);
    } catch (err) {
      toast.error(apiErrorMessage(err, "Le paiement n'a pas été enregistré."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <p style={{ fontSize: 13, color: T.text2, marginBottom: 16 }}>
        {fullName(facture.enfant)}, {periodLabel(facture.mois, facture.annee)}.
        Reste dû : <strong style={{ color: T.text1 }}>{formatMoney(resteDu(facture))}</strong>
      </p>
      <label htmlFor="paiement-montant" style={{ fontSize: 12, fontWeight: 700, color: T.text2 }}>Montant reçu</label>
      <input id="paiement-montant" type="number" min="0.01" step="0.01" required value={montant}
        onChange={(e) => setMontant(e.target.value)} style={{ ...inputStyle, margin: "5px 0 14px" }} />
      <label htmlFor="paiement-mode" style={{ fontSize: 12, fontWeight: 700, color: T.text2 }}>Mode de paiement</label>
      <select id="paiement-mode" value={mode} onChange={(e) => setMode(e.target.value)} style={{ ...inputStyle, margin: "5px 0 14px" }}>
        {MODES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <label htmlFor="paiement-note" style={{ fontSize: 12, fontWeight: 700, color: T.text2 }}>Note (facultatif)</label>
      <input id="paiement-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="N° de chèque, référence…"
        style={{ ...inputStyle, margin: "5px 0 18px" }} />
      <button type="submit" disabled={saving}
        style={{ width: "100%", padding: 11, background: T.purple, color: "#fff", border: "none", borderRadius: 10,
          fontWeight: 800, fontSize: 14, cursor: saving ? "wait" : "pointer", opacity: saving ? 0.75 : 1 }}>
        {saving ? "Enregistrement…" : "Enregistrer le paiement"}
      </button>
    </form>
  );
}

export default function Facturation() {
  const { data: factures, loading, error, reload, setData } = useApi("/factures", { initial: [] });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("tous");
  const [encaissement, setEncaissement] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return factures.filter((f) => {
      if (filter === "impaye" && f.statut === "regle") return false;
      if (filter === "regle" && f.statut !== "regle") return false;
      return !q || fullName(f.enfant).toLowerCase().includes(q);
    });
  }, [factures, search, filter]);

  const totals = useMemo(() => ({
    du: factures.reduce((sum, f) => sum + resteDu(f), 0),
    nonReglees: factures.filter((f) => f.statut !== "regle").length,
    percu: factures.reduce((sum, f) => sum + Number(f.montant_paye ?? 0), 0),
  }), [factures]);

  const onPaid = (updated) => {
    setData((list) => list.map((f) => (f.id === updated.id ? updated : f)));
    setEncaissement(null);
  };

  return (
    <Shell role="admin" title="Facturation">
      <div className="fact-stats">
        {[
          ["Reste à percevoir", formatMoney(totals.du), T.danger, T.dangerLight],
          ["Factures non réglées", totals.nonReglees, T.amber, T.amberLight],
          ["Total encaissé", formatMoney(totals.percu), T.tealDark, T.tealLight],
        ].map(([label, value, color, bg]) => (
          <div key={label} style={{ background: bg, borderRadius: 14, padding: 16 }}>
            <div style={{ fontSize: 24, fontWeight: 900, color }}>{loading ? "–" : value}</div>
            <div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ flex: 1, position: "relative", minWidth: 180 }}>
          <Search size={14} aria-hidden="true" style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", color: T.text3 }} />
          <input type="search" aria-label="Rechercher un enfant" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un enfant…"
            style={{ width: "100%", padding: "9px 12px 9px 33px", borderRadius: 10, border: `1.5px solid ${T.border}`, fontSize: 13 }} />
        </div>
        <div style={{ display: "flex", gap: 6 }} role="group" aria-label="Filtrer par statut">
          {FILTERS.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
              style={{ padding: "8px 14px", borderRadius: 10, border: `1px solid ${T.border}`, fontWeight: 700, fontSize: 12,
                cursor: "pointer", background: filter === value ? T.purple : T.surface, color: filter === value ? "#fff" : T.text2 }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ background: T.surface, borderRadius: 14, border: `1px solid ${T.border}`, overflow: "hidden" }}>
        <AsyncContent loading={loading} error={error} onRetry={reload} isEmpty={!filtered.length}
          empty={factures.length ? "Aucune facture ne correspond à la recherche." : "Aucune facture émise."}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 560 }}>
              <thead>
                <tr style={{ background: T.bg, borderBottom: `2px solid ${T.border}` }}>
                  {["Enfant", "Période", "Montant", "Payé", "Statut", ""].map((h, i) => (
                    <th key={i} scope="col" style={{ padding: "10px 14px", textAlign: "left", fontSize: 12, fontWeight: 700, color: T.text2 }}>
                      {h || <span className="visually-hidden">Actions</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((f) => {
                  const st = FACTURE_STATUT[f.statut] ?? FACTURE_STATUT.en_attente;
                  return (
                    <tr key={f.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                      <td style={cell}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span aria-hidden="true" style={{ width: 34, height: 34, borderRadius: "50%", background: st.bg, color: st.color,
                            display: "grid", placeItems: "center", fontWeight: 800, fontSize: 11, flexShrink: 0 }}>
                            {initials(f.enfant)}
                          </span>
                          <span style={{ fontWeight: 700 }}>{fullName(f.enfant)}</span>
                        </div>
                      </td>
                      <td style={{ ...cell, color: T.text2, textTransform: "capitalize" }}>{periodLabel(f.mois, f.annee)}</td>
                      <td style={{ ...cell, fontWeight: 800 }}>{formatMoney(f.montant_du)}</td>
                      <td style={{ ...cell, color: T.text2 }}>{formatMoney(f.montant_paye)}</td>
                      <td style={cell}>
                        <span style={{ background: st.bg, color: st.color, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                          {st.label}
                        </span>
                      </td>
                      <td style={cell}>
                        {f.statut !== "regle" && (
                          <button type="button" onClick={() => setEncaissement(f)}
                            style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 10px", borderRadius: 7,
                              background: T.purpleLight, color: T.purple, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>
                            <Check size={12} aria-hidden="true" /> Encaisser
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </AsyncContent>
        <div style={{ padding: "12px 14px", background: T.bg, borderTop: `1px solid ${T.border}`, fontSize: 12, color: T.text2 }}>
          {filtered.length} facture{filtered.length > 1 ? "s" : ""}
        </div>
      </div>

      <Dialog open={Boolean(encaissement)} title="Encaisser un paiement" onClose={() => setEncaissement(null)}>
        {encaissement && <PaiementForm facture={encaissement} onDone={onPaid} />}
      </Dialog>
    </Shell>
  );
}
