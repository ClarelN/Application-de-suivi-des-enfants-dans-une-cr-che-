import { useState } from "react";
import Shell from "../../components/layout/Shell";
import { BarChart2, Download, Users, Baby, CreditCard, TrendingUp } from "lucide-react";
import { T } from "../../constants/theme";
import api, { apiErrorMessage } from "../../services/api";
import toast from "react-hot-toast";

const RAPPORTS = [
  { id:"presences",  label:"Rapport de présences",   desc:"Taux de présence par groupe et par période", Icon:Users,    color:T.teal,   bg:T.tealLight   },
  { id:"enfants",    label:"Liste des enfants",       desc:"Fiche complète de tous les enfants inscrits",Icon:Baby,     color:T.purple, bg:T.purpleLight },
  { id:"factures",   label:"Rapport de facturation",  desc:"État des paiements et impayés",              Icon:CreditCard,color:T.coral, bg:T.coralLight  },
  { id:"incidents",  label:"Rapport d'incidents",     desc:"Récapitulatif des incidents par période",    Icon:TrendingUp,color:T.amber, bg:T.amberLight  },
  { id:"activites",  label:"Rapport d'activités",     desc:"Suivi des activités et sorties",             Icon:BarChart2, color:T.teal,  bg:T.tealLight   },
];

const MOIS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];

export default function Rapports() {
  const [mois,      setMois]      = useState(new Date().getMonth());
  const [annee,     setAnnee]     = useState(new Date().getFullYear());
  const [generating,setGenerating]= useState(null);

  const handleGenerate = async (rapport) => {
    setGenerating(rapport.id);
    try {
      const res = await api.get(`/rapports/${rapport.id}`, {
        params: { mois: mois + 1, annee },
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${rapport.id}_${annee}-${String(mois + 1).padStart(2, "0")}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(`${rapport.label} téléchargé.`);
    } catch (err) {
      // Avec responseType "blob", le JSON d'erreur arrive sous forme de Blob.
      const body = err.response?.data instanceof Blob ? JSON.parse(await err.response.data.text().catch(() => "{}") || "{}") : null;
      toast.error(body?.message ?? apiErrorMessage(err, "Le rapport n'a pas pu être généré."));
    } finally {
      setGenerating(null);
    }
  };

  const years = Array.from({ length: 3 }, (_, i) => new Date().getFullYear() - i);

  return (
    <Shell role="admin" title="Rapports">

      {/* Période */}
      <div style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, padding:"16px 20px", marginBottom:20, display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
        <div style={{ fontSize:14, fontWeight:800, fontFamily:"Nunito,sans-serif" }}>Période :</div>
        <select aria-label="Mois" value={mois} onChange={e => setMois(Number(e.target.value))}
          style={{ padding:"8px 12px", borderRadius:10, border:`1.5px solid ${T.border}`, fontSize:13, fontFamily:"Nunito,sans-serif" }}>
          {MOIS.map((m, i) => <option key={i} value={i}>{m}</option>)}
        </select>
        <select aria-label="Année" value={annee} onChange={e => setAnnee(Number(e.target.value))}
          style={{ padding:"8px 12px", borderRadius:10, border:`1.5px solid ${T.border}`, fontSize:13, fontFamily:"Nunito,sans-serif" }}>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
        <span style={{ fontSize:13, color:T.text2 }}>
          Rapports pour <strong>{MOIS[mois]} {annee}</strong>
        </span>
      </div>

      {/* Cartes rapports */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(280px,1fr))", gap:16 }}>
        {RAPPORTS.map(r => (
          <div key={r.id} style={{ background:T.surface, borderRadius:14, border:`1px solid ${T.border}`, padding:20 }}>
            <div style={{ display:"flex", gap:14, alignItems:"flex-start", marginBottom:16 }}>
              <div style={{ width:46, height:46, borderRadius:12, background:r.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <r.Icon size={22} color={r.color}/>
              </div>
              <div>
                <div style={{ fontSize:15, fontWeight:800, fontFamily:"Nunito,sans-serif" }}>{r.label}</div>
                <div style={{ fontSize:12, color:T.text2, marginTop:3, lineHeight:1.5 }}>{r.desc}</div>
              </div>
            </div>
            <button onClick={() => handleGenerate(r)} disabled={generating === r.id}
              style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:6, padding:"10px", background:r.bg, color:r.color, border:`1px solid ${r.color}30`, borderRadius:10, fontFamily:"Nunito,sans-serif", fontWeight:700, fontSize:13, cursor:"pointer", opacity:generating===r.id?0.7:1 }}>
              {generating === r.id ? (
                "Génération…"
              ) : (
                <><Download size={14} aria-hidden="true"/> Télécharger (CSV)</>
              )}
            </button>
          </div>
        ))}
      </div>

    </Shell>
  );
}