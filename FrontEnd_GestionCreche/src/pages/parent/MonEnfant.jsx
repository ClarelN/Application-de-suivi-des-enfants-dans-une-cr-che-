import { useNavigate } from "react-router-dom";
import Shell from "../../components/layout/Shell";
import {
  Baby, AlertTriangle, BookOpen,
  UserCheck, ChevronRight, CheckSquare
} from "lucide-react";
import { T } from "../../constants/theme";
import { listFrom } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { ErrorState, Loading } from "../../components/ui/States";
import { HUMEUR, PRESENCE_STATUT, REPAS, formatSieste } from "../../utils/format";

const calcAge = (dob) => {
  if (!dob) return "";
  const m = Math.floor((Date.now() - new Date(dob)) / (1000*60*60*24*30.44));
  return m >= 24 ? `${Math.floor(m/12)} ans` : `${m} mois`;
};

export default function MonEnfant() {
  const navigate = useNavigate();
  const { data: enfant, loading, error, reload } = useApi("/parent/enfant");
  const { data: suivis } = useApi("/parent/suivis?per_page=3", { select: listFrom, initial: [] });

  if (!enfant) {
    return (
      <Shell role="parent" title="Mon enfant">
        {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : (
          <p style={{ color:T.text2 }}>Aucun enfant n'est encore rattaché à votre compte. Contactez la crèche.</p>
        )}
      </Shell>
    );
  }

  const e = enfant;
  const ini = `${(e.prenom||"?")[0]}${(e.nom||"?")[0]}`;
  const presence = PRESENCE_STATUT[e.statut_presence];
  const { bg: pbg, color: pcol, label: plabel } = presence ?? { bg: T.bg, color: T.text2, label: "Pas encore pointé" };

  const displaySuivis  = suivis.slice(0, 3);
  const personnes      = e.personnes_autorisees ?? [];
  const pBgs  = [T.coralLight,  T.tealLight,  T.purpleLight];
  const pCols = [T.coralDark,   T.tealDark,   T.purpleDark ];

  return (
    <Shell role="parent" title="Mon enfant">
      <style>{`
        .enfant-grid { display:grid; grid-template-columns:280px 1fr; gap:18px; }
        .enfant-right { display:flex; flex-direction:column; gap:14px; }
        @media(max-width:800px){ .enfant-grid { grid-template-columns:1fr; } }
      `}</style>

      <div className="enfant-grid">

        {/* ── Colonne gauche ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Carte identité */}
          <div style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, padding:20, textAlign:"center" }}>
            <div style={{ width:80, height:80, borderRadius:"50%", margin:"0 auto 12px", background:pbg, border:`3px solid ${pcol}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, fontWeight:800, color:pcol, fontFamily:"Nunito,sans-serif" }}>
              {ini}
            </div>
            <div style={{ fontSize:19, fontWeight:800, fontFamily:"Nunito,sans-serif" }}>
              {e.prenom} {e.nom}
            </div>
            <div style={{ fontSize:12, color:T.text2, margin:"4px 0 8px" }}>
              {e.groupe?.nom} · {calcAge(e.date_naissance)}
            </div>
            <span style={{ background:pbg, color:pcol, padding:"4px 14px", borderRadius:20, fontSize:12, fontWeight:700 }}>
              {plabel}
            </span>

            <div style={{ height:1, background:T.border, margin:"14px 0" }}/>

            {[[Baby,"Naissance",new Date(e.date_naissance).toLocaleDateString("fr-FR")],[UserCheck,"Sexe",e.sexe==="M"?"Masculin":"Féminin"]].map(([Icon,l,v]) => (
              <div key={l} style={{ display:"flex", gap:10, alignItems:"center", padding:"7px 0", borderBottom:`1px solid ${T.border}`, textAlign:"left" }}>
                <Icon size={14} color={T.text3}/>
                <div>
                  <div style={{ fontSize:10, color:T.text3, fontWeight:700, textTransform:"uppercase" }}>{l}</div>
                  <div style={{ fontSize:13, fontWeight:700 }}>{v}</div>
                </div>
              </div>
            ))}

            {/* Actions parent */}
            <div style={{ display:"flex", gap:8, marginTop:14 }}>
              <button onClick={() => navigate("/parent/journal")} style={{ flex:1, padding:"9px", background:T.coralLight, color:T.coral, border:"none", borderRadius:10, fontFamily:"Nunito,sans-serif", fontWeight:700, fontSize:12, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
                <BookOpen size={13}/> Journal
              </button>
              <button onClick={() => navigate("/parent/signaler-absence")} style={{ flex:1, padding:"9px", background:T.dangerLight, color:T.danger, border:"none", borderRadius:10, fontFamily:"Nunito,sans-serif", fontWeight:700, fontSize:12, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
                Absence
              </button>
            </div>
          </div>

          {/* Personnes autorisées */}
          <div style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, overflow:"hidden" }}>
            <div style={{ padding:"12px 16px", borderBottom:`1px solid ${T.border}`, fontSize:13, fontWeight:800, fontFamily:"Nunito,sans-serif" }}>
              Personnes autorisées
            </div>
            {personnes.map((p, i) => (
              <div key={p.id} style={{ display:"flex", gap:10, padding:"10px 16px", borderBottom:`1px solid ${T.border}`, alignItems:"center" }}>
                <div style={{ width:34, height:34, borderRadius:"50%", background:pBgs[i%3], color:pCols[i%3], display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:11, fontFamily:"Nunito,sans-serif", flexShrink:0 }}>
                  {p.prenom[0]}{p.nom[0]}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700 }}>{p.prenom} {p.nom}</div>
                  <div style={{ fontSize:11, color:T.text2 }}>{p.lien_parente} · {p.telephone}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Colonne droite ── */}
        <div className="enfant-right">

          {/* Infos médicales */}
          <div style={{ background:T.dangerLight, borderRadius:14, border:`1px solid ${T.danger}25`, padding:18 }}>
            <div style={{ fontSize:13, fontWeight:800, color:T.danger, marginBottom:12, display:"flex", alignItems:"center", gap:6 }}>
              <AlertTriangle size={14}/> Informations médicales
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
              <div>
                <div style={{ fontSize:10, color:T.danger, fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Allergies</div>
                <div style={{ fontSize:13 }}>{e.allergie || "Aucune"}</div>
              </div>
              <div>
                <div style={{ fontSize:10, color:T.amber, fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Observations</div>
                <div style={{ fontSize:13 }}>{e.obs_medicale || "Aucune"}</div>
              </div>
            </div>
          </div>

          {/* Derniers suivis */}
          <div style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, overflow:"hidden" }}>
            <div style={{ padding:"14px 16px", borderBottom:`1px solid ${T.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div style={{ fontSize:14, fontWeight:800, fontFamily:"Nunito,sans-serif", display:"flex", alignItems:"center", gap:6 }}>
                <BookOpen size={14} color={T.coral}/> Derniers suivis
              </div>
              <button onClick={() => navigate("/parent/journal")} style={{ background:"none", border:"none", cursor:"pointer", color:T.coral, fontSize:12, fontWeight:700, display:"flex", alignItems:"center", gap:3 }}>
                Voir tout <ChevronRight size={12}/>
              </button>
            </div>
            {displaySuivis.map((s, i) => (
              <div key={s.id || i} style={{ display:"flex", alignItems:"center", gap:14, padding:"12px 16px", borderBottom:`1px solid ${T.border}` }}>
                <div style={{ width:38, height:38, borderRadius:10, background:T.coralLight, display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, flexShrink:0 }}>
                  {HUMEUR[s.humeur]?.icon ?? "📝"}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700, fontFamily:"Nunito,sans-serif" }}>
                    {new Date(s.date).toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long" })}
                  </div>
                  <div style={{ fontSize:12, color:T.text2 }}>
                    🍽️ {REPAS[s.repas] ?? "Repas non renseigné"} · 😴 {formatSieste(s.sieste_debut, s.sieste_fin)}
                  </div>
                </div>
                {s.note && (
                  <div style={{ fontSize:12, color:T.text2, maxWidth:200, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {s.note}
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      </div>
    </Shell>
  );
}