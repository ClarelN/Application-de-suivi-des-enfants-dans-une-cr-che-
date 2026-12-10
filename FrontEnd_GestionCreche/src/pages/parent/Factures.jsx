import Shell from "../../components/layout/Shell";
import { Download, CreditCard, Check, Clock } from "lucide-react";
import { T } from "../../constants/theme";
import { listFrom, storageUrl } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { AsyncContent } from "../../components/ui/States";
import { FACTURE_STATUT, formatMoney, fullName, periodLabel } from "../../utils/format";

const resteDu = (f) => Math.max(0, Number(f.montant_du) - Number(f.montant_paye ?? 0));

export default function Factures() {
  const { data: factures, loading, error, reload } =
    useApi("/parent/factures", { select: listFrom, initial: [] });

  const ouvertes = factures.filter((f) => f.statut !== "regle");
  const totalDu = ouvertes.reduce((acc, f) => acc + resteDu(f), 0);
  const anneeCourante = new Date().getFullYear();
  const regleesCetteAnnee = factures.filter((f) => f.statut === "regle" && f.annee === anneeCourante).length;

  return (
    <Shell role="parent" title="Mes factures">

      {/* Résumé */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:14, marginBottom:20 }}>
        <div style={{ background:T.dangerLight, borderRadius:14, padding:18, border:`1px solid ${T.danger}25` }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
            <CreditCard size={16} color={T.danger}/>
            <span style={{ fontSize:12, fontWeight:700, color:T.danger }}>Montant restant dû</span>
          </div>
          <div style={{ fontSize:28, fontWeight:900, fontFamily:"Nunito,sans-serif", color:T.text1 }}>
            {formatMoney(totalDu)}
          </div>
          <div style={{ fontSize:12, color:T.text2 }}>
            {ouvertes.length === 0 ? "Aucune facture en attente" : `${ouvertes.length} facture${ouvertes.length > 1 ? "s" : ""} à régler`}
          </div>
        </div>
        <div style={{ background:T.tealLight, borderRadius:14, padding:18, border:`1px solid ${T.teal}25` }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
            <Check size={16} color={T.teal}/>
            <span style={{ fontSize:12, fontWeight:700, color:T.tealDark }}>Factures réglées</span>
          </div>
          <div style={{ fontSize:28, fontWeight:900, fontFamily:"Nunito,sans-serif", color:T.text1 }}>
            {regleesCetteAnnee}
          </div>
          <div style={{ fontSize:12, color:T.text2 }}>en {anneeCourante}</div>
        </div>
      </div>

      {/* Liste */}
      <div style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, overflow:"hidden" }}>
        <div style={{ padding:"14px 18px", borderBottom:`1px solid ${T.border}`, fontSize:14, fontWeight:800, fontFamily:"Nunito,sans-serif" }}>
          Historique des factures
        </div>
        <AsyncContent loading={loading} error={error} onRetry={reload}
          isEmpty={factures.length === 0} empty="Aucune facture pour le moment.">
          {factures.map((f) => {
            const statut = FACTURE_STATUT[f.statut] ?? FACTURE_STATUT.en_attente;
            const reglee = f.statut === "regle";
            const pdf = storageUrl(f.pdf_chemin);
            return (
              <div key={f.id} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 18px", borderBottom:`1px solid ${T.border}`, flexWrap:"wrap" }}>
                <div style={{ width:44, height:44, borderRadius:12, background:statut.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  {reglee ? <Check size={20} color={statut.color}/> : <Clock size={20} color={statut.color}/>}
                </div>

                <div style={{ flex:1, minWidth:140 }}>
                  <div style={{ fontSize:14, fontWeight:800, fontFamily:"Nunito,sans-serif", textTransform:"capitalize" }}>
                    {periodLabel(f.mois, f.annee)}
                  </div>
                  <div style={{ fontSize:12, color:T.text2 }}>{fullName(f.enfant)}</div>
                </div>

                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:16, fontWeight:900, fontFamily:"Nunito,sans-serif", color:statut.color }}>
                    {formatMoney(f.montant_du)}
                  </div>
                  {f.statut === "partiellement_regle" && (
                    <div style={{ fontSize:11, color:T.text2 }}>reste {formatMoney(resteDu(f))}</div>
                  )}
                  <span style={{ background:statut.bg, color:statut.color, padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:700 }}>
                    {statut.label}
                  </span>
                </div>

                {pdf ? (
                  <a href={pdf} target="_blank" rel="noreferrer" style={{
                    padding:"8px 12px", background:T.bg, border:`1px solid ${T.border}`,
                    borderRadius:9, display:"flex", alignItems:"center", gap:5, textDecoration:"none",
                    color:T.text2, fontFamily:"Nunito,sans-serif", fontWeight:700, fontSize:12,
                  }}>
                    <Download size={13}/> PDF
                  </a>
                ) : (
                  <span style={{ fontSize:11, color:T.text3, minWidth:60, textAlign:"center" }}>PDF à venir</span>
                )}
              </div>
            );
          })}
        </AsyncContent>
      </div>
    </Shell>
  );
}
