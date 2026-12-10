import { useState } from "react";
import Shell from "../../components/layout/Shell";
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { T } from "../../constants/theme";
import { listFrom } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { AsyncContent } from "../../components/ui/States";
import { HUMEUR, REPAS, formatSieste, fullName } from "../../utils/format";

const HUMEUR_COLORS = { 1: T.danger, 2: T.text2, 3: T.teal, 4: T.teal, 5: T.teal };

export default function Journal() {
  const { data: suivis, loading, error, reload } = useApi("/parent/suivis", { select: listFrom, initial: [] });
  const { data: enfant } = useApi("/parent/enfant");
  const [page,   setPage]   = useState(1);
  const PER_PAGE = 5;

  const total     = Math.ceil(suivis.length / PER_PAGE);
  const paginated = suivis.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <Shell role="parent" title="Journal de suivi">

      {/* Header info */}
      <div style={{ background:`linear-gradient(135deg, ${T.coral}, ${T.coralDark})`, borderRadius:16, padding:"16px 20px", marginBottom:20, color:"#fff", display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ width:46, height:46, borderRadius:12, background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
          <BookOpen size={24} color="#fff"/>
        </div>
        <div>
          <div style={{ fontSize:16, fontWeight:800, fontFamily:"Nunito,sans-serif" }}>{enfant ? `Journal de ${fullName(enfant)}` : "Journal de suivi"}</div>
          <div style={{ fontSize:12, opacity:.8 }}>{suivis.length} entrée{suivis.length > 1 ? "s" : ""}{enfant?.groupe?.nom ? ` · ${enfant.groupe.nom}` : ""}</div>
        </div>
      </div>

      {/* Liste suivis */}
      <AsyncContent loading={loading} error={error} onRetry={reload}>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {paginated.length === 0 && (
          <div style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, padding:40, textAlign:"center", color:T.text2 }}>
            Aucun suivi enregistré
          </div>
        )}

        {paginated.map((s, i) => {
          const date    = new Date(s.date);
          const humeur  = HUMEUR[s.humeur];
          const hColor  = HUMEUR_COLORS[s.humeur] ?? T.text2;
          const hBg     = s.humeur <= 2 ? T.dangerLight : s.humeur === 3 ? T.bg : T.tealLight;

          return (
            <div key={s.id || i} style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, overflow:"hidden" }}>

              {/* Date header */}
              <div style={{ padding:"12px 18px", background:T.bg, borderBottom:`1px solid ${T.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, fontFamily:"Nunito,sans-serif", textTransform:"capitalize" }}>
                    {date.toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
                  </div>
                </div>
                {humeur && (
                  <div style={{ display:"flex", alignItems:"center", gap:6, background:hBg, padding:"5px 12px", borderRadius:20 }}>
                    <span style={{ fontSize:18 }} aria-hidden="true">{humeur.icon}</span>
                    <span style={{ fontSize:12, fontWeight:700, color:hColor }}>{humeur.label}</span>
                  </div>
                )}
              </div>

              <div style={{ padding:"14px 18px" }}>
                {/* Infos grille */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(140px,1fr))", gap:10, marginBottom:s.note ? 14 : 0 }}>
                  {[
                    ["🍽️", "Repas",  REPAS[s.repas] ?? "Non renseigné"],
                    ["😴", "Sieste", formatSieste(s.sieste_debut, s.sieste_fin)],
                  ].map(([icon, label, val]) => (
                    <div key={label} style={{ background:T.bg, borderRadius:10, padding:"10px 12px" }}>
                      <div style={{ fontSize:11, color:T.text2, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:3 }}>
                        {icon} {label}
                      </div>
                      <div style={{ fontSize:13, fontWeight:600, color:T.text1 }}>{val}</div>
                    </div>
                  ))}
                </div>

                {/* Note éducateur */}
                {s.note && (
                  <div style={{ background:`${T.coralLight}80`, borderRadius:10, padding:"10px 14px", borderLeft:`3px solid ${T.coral}`, marginTop:10 }}>
                    <div style={{ fontSize:11, color:T.coral, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:4 }}>
                      📝 Note de l'éducateur
                    </div>
                    <div style={{ fontSize:13, color:T.text1, lineHeight:1.6 }}>{s.note}</div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      </AsyncContent>

      {/* Pagination */}
      {total > 1 && (
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:20, padding:"12px 16px", background:T.surface, borderRadius:12, border:`1px solid ${T.border}` }}>
          <span style={{ fontSize:12, color:T.text2 }}>
            Page {page} sur {total} · {suivis.length} entrées
          </span>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              style={{ padding:"7px 12px", borderRadius:9, background:T.surface, border:`1px solid ${T.border}`, cursor:page===1?"not-allowed":"pointer", opacity:page===1?0.4:1, display:"flex", alignItems:"center", gap:4, fontFamily:"Nunito,sans-serif", fontWeight:700, fontSize:13, color:T.text2 }}>
              <ChevronLeft size={15}/> Précédent
            </button>
            <button onClick={() => setPage(p => Math.min(total, p+1))} disabled={page === total}
              style={{ padding:"7px 12px", borderRadius:9, background:T.coral, border:"none", cursor:page===total?"not-allowed":"pointer", opacity:page===total?0.4:1, display:"flex", alignItems:"center", gap:4, fontFamily:"Nunito,sans-serif", fontWeight:700, fontSize:13, color:"#fff" }}>
              Suivant <ChevronRight size={15}/>
            </button>
          </div>
        </div>
      )}
    </Shell>
  );
}