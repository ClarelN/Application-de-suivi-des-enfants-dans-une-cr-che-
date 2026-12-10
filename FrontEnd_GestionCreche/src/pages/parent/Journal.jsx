import { useState } from "react";
import Shell from "../../components/layout/Shell";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { T } from "../../constants/theme";
import { listFrom } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { AsyncContent } from "../../components/ui/States";
import { HUMEUR, REPAS, formatSieste, fullName, capitalize } from "../../utils/format";

const HUMEUR_COLORS = { 1: T.danger, 2: T.text2, 3: T.sapin, 4: T.sapin, 5: T.sapin };

export default function Journal() {
  const { data: suivis, loading, error, reload } = useApi("/parent/suivis", { select: listFrom, initial: [] });
  const { data: enfant } = useApi("/parent/enfant");
  const [page,   setPage]   = useState(1);
  const PER_PAGE = 5;

  const total     = Math.ceil(suivis.length / PER_PAGE);
  const paginated = suivis.slice((page-1)*PER_PAGE, page*PER_PAGE);

  return (
    <Shell role="parent" title="Journal de suivi">

      <header style={{ marginBottom:20 }}>
        <h2 className="cursive" style={{ fontSize:24, fontWeight:400, lineHeight:1.7 }}>
          {enfant ? fullName(enfant) : "Journal de suivi"}
        </h2>
        <p style={{ fontSize:14, color:T.text2 }}>
          {suivis.length} journée{suivis.length > 1 ? "s" : ""} racontée{suivis.length > 1 ? "s" : ""} par l'équipe{enfant?.groupe?.nom ? `, groupe ${enfant.groupe.nom}` : ""}
        </p>
      </header>

      {/* Liste suivis */}
      <AsyncContent loading={loading} error={error} onRetry={reload}>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {paginated.length === 0 && (
          <div style={{ background:T.surface, borderRadius:8, border:`1px solid ${T.border}`, padding:40, textAlign:"center", color:T.text2 }}>
            Aucun suivi enregistré
          </div>
        )}

        {paginated.map((s, i) => {
          const date    = new Date(s.date);
          const humeur  = HUMEUR[s.humeur];
          const hColor  = HUMEUR_COLORS[s.humeur] ?? T.text2;
          const hBg     = s.humeur <= 2 ? T.dangerLight : s.humeur === 3 ? T.bg : T.sapinLight;

          return (
            <div key={s.id || i} style={{ background:T.surface, borderRadius:8, border:`1px solid ${T.border}`, overflow:"hidden" }}>

              {/* Date header */}
              <div style={{ padding:"12px 18px", background:T.bg, borderBottom:`1px solid ${T.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div>
                  <div style={{ fontSize:14, fontWeight:800, fontFamily:"var(--font-ui)" }}>
                    {capitalize(date.toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long", year:"numeric" }))}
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
                    ["Repas", REPAS[s.repas] ?? "Non renseigné"],
                    ["Sieste", formatSieste(s.sieste_debut, s.sieste_fin)],
                  ].map(([label, val]) => (
                    <div key={label} style={{ background:T.bg, borderRadius:6, padding:"10px 12px" }}>
                      <div style={{ fontSize:11, color:T.text2, fontWeight:700, marginBottom:3 }}>
                        {label}
                      </div>
                      <div style={{ fontSize:13, fontWeight:600, color:T.text1 }}>{val}</div>
                    </div>
                  ))}
                </div>

                {/* Note éducateur */}
                {s.note && (
                  <figure className="cahier" style={{ border:`1px solid ${T.border}`, borderRadius:4, padding:"0 16px 0 68px", marginTop:10 }}>
                    <blockquote className="cursive" style={{ fontSize:16, lineHeight:"32px", color:T.text1, paddingTop:14 }}>{s.note}</blockquote>
                    <figcaption style={{ fontSize:12, color:T.text2, lineHeight:"32px" }}>Le mot de l'équipe</figcaption>
                  </figure>
                )}
              </div>
            </div>
          );
        })}
      </div>
      </AsyncContent>

      {/* Pagination */}
      {total > 1 && (
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:20, padding:"12px 16px", background:T.surface, borderRadius:6, border:`1px solid ${T.border}` }}>
          <span style={{ fontSize:12, color:T.text2 }}>
            Page {page} sur {total} · {suivis.length} entrées
          </span>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              style={{ padding:"7px 12px", borderRadius:6, background:T.surface, border:`1px solid ${T.border}`, cursor:page===1?"not-allowed":"pointer", opacity:page===1?0.4:1, display:"flex", alignItems:"center", gap:4, fontFamily:"var(--font-ui)", fontWeight:700, fontSize:13, color:T.text2 }}>
              <ChevronLeft size={15}/> Précédent
            </button>
            <button onClick={() => setPage(p => Math.min(total, p+1))} disabled={page === total}
              style={{ padding:"7px 12px", borderRadius:6, background:T.ciel, border:"none", cursor:page===total?"not-allowed":"pointer", opacity:page===total?0.4:1, display:"flex", alignItems:"center", gap:4, fontFamily:"var(--font-ui)", fontWeight:700, fontSize:13, color:"#fff" }}>
              Suivant <ChevronRight size={15}/>
            </button>
          </div>
        </div>
      )}
    </Shell>
  );
}