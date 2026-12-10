import { useState } from "react";
import { useLocation } from "react-router-dom";
import Shell from "../../components/layout/Shell";
import { Check, Utensils, Moon, Smile, FileText, ChevronDown } from "lucide-react";
import { T } from "../../constants/theme";
import api, { apiErrorMessage, listFrom } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { HUMEUR, REPAS, todayISO } from "../../utils/format";
import toast from "react-hot-toast";

const HUMEURS = Object.entries(HUMEUR).map(([val, h]) => ({ val: Number(val), ...h }));

export default function Suivi() {
  const { state } = useLocation();
  const { data: enfants } = useApi("/enfants?per_page=200", { select: listFrom, initial: [] });
  const [enfantId, setEnfantId] = useState(state?.enfantId ? String(state.enfantId) : "");
  const [date,     setDate]     = useState(todayISO);
  const [repas,    setRepas]    = useState("");
  const [siesteD,  setSiesteD]  = useState("");
  const [siesteF,  setSiesteF]  = useState("");
  const [humeur,   setHumeur]   = useState(0);
  const [note,     setNote]     = useState("");
  const [saving,   setSaving]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!enfantId) return toast.error("Sélectionnez un enfant");
    if (!repas)    return toast.error("Indiquez le repas");
    if (!humeur)   return toast.error("Indiquez l'humeur");

    setSaving(true);
    try {
      await api.post("/suivis", {
        enfant_id:    enfantId,
        date,
        repas,
        sieste_debut: siesteD || null,
        sieste_fin:   siesteF || null,
        humeur,
        note: note || null,
      });
      toast.success("Suivi enregistré");
      setRepas(""); setSiesteD(""); setSiesteF(""); setHumeur(0); setNote(""); setEnfantId("");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Enregistrement impossible."));
    } finally {
      setSaving(false);
    }
  };

  const enfantSelectionne = enfants.find(e => e.id === Number(enfantId));

  return (
    <Shell role="edu" title="Suivi journalier">
      <style>{`
        .suivi-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .suivi-repas { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; }
        .suivi-humeurs { display:flex; justify-content:space-between; gap:8px; }
        @media(max-width:640px){
          .suivi-grid { grid-template-columns:1fr; }
          .suivi-humeurs { gap:4px; }
        }
      `}</style>

      <form onSubmit={handleSubmit} style={{ maxWidth:680 }}>
        <div style={{ background:T.surface, borderRadius:8, border:`1px solid ${T.border}`, overflow:"hidden" }}>

          {/* Header */}
          <div style={{ padding:"16px 20px", borderBottom:`1px solid ${T.border}`, background:T.sapin }}>
            <div style={{ fontSize:16, fontWeight:800, fontFamily:"var(--font-ui)", color:"#fff" }}>
              Nouveau suivi journalier
            </div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.75)", marginTop:2 }}>
              Remplissez les informations pour l'enfant
            </div>
          </div>

          <div style={{ padding:20 }}>

            {/* Enfant + Date */}
            <div className="suivi-grid" style={{ marginBottom:20 }}>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"block", marginBottom:6 }}>
                  Enfant *
                </label>
                <div style={{ position:"relative" }}>
                  <select
                    value={enfantId}
                    onChange={e => setEnfantId(e.target.value)}
                    required
                    style={{ width:"100%", padding:"10px 36px 10px 12px", borderRadius:6, border:`1.5px solid ${T.border}`, fontSize:14, fontFamily:"var(--font-ui)", background:T.surface, color:T.text1, appearance:"none", cursor:"pointer" }}
                  >
                    <option value="">Sélectionner un enfant</option>
                    {enfants.map(e => (
                      <option key={e.id} value={e.id}>{e.prenom} {e.nom}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", color:T.text3, pointerEvents:"none" }}/>
                </div>
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"block", marginBottom:6 }}>
                  Date
                </label>
                <input type="date" value={date} max={todayISO()} onChange={e => setDate(e.target.value)}
                  style={{ width:"100%", padding:"10px 12px", borderRadius:6, border:`1.5px solid ${T.border}`, fontSize:14, fontFamily:"var(--font-ui)" }}/>
              </div>
            </div>

            {/* Carte enfant sélectionné */}
            {enfantSelectionne && (
              <div style={{ background:T.sapinLight, borderRadius:6, padding:"10px 14px", marginBottom:20, display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:36, height:36, borderRadius:"50%", background:T.sapin, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:12, fontFamily:"var(--font-ui)" }}>
                  {enfantSelectionne.prenom[0]}{enfantSelectionne.nom[0]}
                </div>
                <div>
                  <div style={{ fontSize:14, fontWeight:700, color:T.sapinDark, fontFamily:"var(--font-ui)" }}>
                    {enfantSelectionne.prenom} {enfantSelectionne.nom}
                  </div>
                  <div style={{ fontSize:11, color:T.sapin }}>Suivi du {new Date(date).toLocaleDateString("fr-FR")}</div>
                </div>
              </div>
            )}

            {/* Repas */}
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"flex", alignItems:"center", gap:6, marginBottom:10 }}>
                <Utensils size={13}/> Repas *
              </label>
              <div className="suivi-repas">
                {Object.entries(REPAS).map(([opt, libelle]) => (
                  <button type="button" key={opt} onClick={() => setRepas(opt)} aria-pressed={repas===opt}
                    style={{
                      padding:"11px 12px", borderRadius:6, cursor:"pointer", textAlign:"center",
                      border:`2px solid ${repas===opt ? T.sapin : T.border}`,
                      background: repas===opt ? T.sapinLight : T.surface,
                      fontSize:13, fontWeight:700,
                      color: repas===opt ? T.sapin : T.text2,
                      fontFamily:"inherit", transition:"all .15s",
                    }}>
                    {libelle}
                  </button>
                ))}
              </div>
            </div>

            {/* Sieste */}
            <div className="suivi-grid" style={{ marginBottom:20 }}>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
                  <Moon size={13}/> Sieste début
                </label>
                <input type="time" value={siesteD} onChange={e => setSiesteD(e.target.value)}
                  style={{ width:"100%", padding:"10px 12px", borderRadius:6, border:`1.5px solid ${T.border}`, fontSize:14, fontFamily:"var(--font-ui)" }}/>
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
                  <Moon size={13}/> Sieste fin
                </label>
                <input type="time" value={siesteF} onChange={e => setSiesteF(e.target.value)}
                  style={{ width:"100%", padding:"10px 12px", borderRadius:6, border:`1.5px solid ${T.border}`, fontSize:14, fontFamily:"var(--font-ui)" }}/>
              </div>
            </div>

            {/* Humeur */}
            <div style={{ marginBottom:20 }}>
              <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"flex", alignItems:"center", gap:6, marginBottom:12 }}>
                <Smile size={13}/> Humeur *
              </label>
              <div className="suivi-humeurs">
                {HUMEURS.map(h => (
                  <div key={h.val} onClick={() => setHumeur(h.val)}
                    style={{ textAlign:"center", cursor:"pointer", flex:1 }}>
                    <div style={{
                      height:52, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center",
                      border:`2px solid ${humeur===h.val ? T.sapin : T.border}`,
                      background: humeur===h.val ? T.sapinLight : T.bg,
                      fontSize:26, marginBottom:4, transition:"all .15s",
                    }}>
                      {h.icon}
                    </div>
                    <div style={{ fontSize:10, color:humeur===h.val ? T.sapin : T.text3, fontWeight:700 }}>
                      {h.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Note */}
            <div style={{ marginBottom:24 }}>
              <label style={{ fontSize:11, fontWeight:700, color:T.text2, display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
                <FileText size={13}/> Note / Observations
              </label>
              <textarea
                value={note} onChange={e => setNote(e.target.value)}
                rows={3} placeholder="Observations du jour, événements particuliers…"
                style={{ width:"100%", padding:"10px 12px", borderRadius:6, border:`1.5px solid ${T.border}`, fontSize:14, fontFamily:"inherit", resize:"none", boxSizing:"border-box", color:T.text1 }}
              />
            </div>

            {/* Boutons */}
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", paddingTop:16, borderTop:`1px solid ${T.border}` }}>
              <button type="button"
                style={{ padding:"10px 20px", background:T.bg, color:T.text2, border:`1.5px solid ${T.border}`, borderRadius:6, fontFamily:"var(--font-ui)", fontWeight:700, fontSize:14, cursor:"pointer" }}>
                Annuler
              </button>
              <button type="submit" disabled={saving}
                style={{ display:"flex", alignItems:"center", gap:6, padding:"10px 24px", background:T.sapin, color:"#fff", border:"none", borderRadius:6, fontFamily:"var(--font-ui)", fontWeight:800, fontSize:14, cursor:saving?"not-allowed":"pointer", opacity:saving?0.75:1 }}>
                <Check size={15}/> {saving ? "Enregistrement…" : "Enregistrer le suivi"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </Shell>
  );
}