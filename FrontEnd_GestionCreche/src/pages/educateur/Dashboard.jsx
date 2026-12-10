import { useMemo } from "react";
import Shell from "../../components/layout/Shell";
import {
  Baby, CheckSquare, BookOpen, AlertTriangle,
  MessageSquare, Clock, TrendingUp, ChevronRight
} from "lucide-react";
import { T } from "../../constants/theme";
import { useNavigate } from "react-router-dom";
import { listFrom } from "../../services/api";
import { useApi } from "../../hooks/useApi";
import { getUser } from "../../services/session";
import { GRAVITE, PRESENCE_STATUT, fullName, initials, todayISO } from "../../utils/format";

const asList = { select: listFrom, initial: [] };

export default function DashEdu() {
  const navigate = useNavigate();
  const user = getUser() ?? {};

  const enfants   = useApi("/enfants?per_page=200", asList);
  const presences = useApi(`/presences?date=${todayISO()}`, asList);
  const incidents = useApi("/incidents?traite=false", asList);
  const messages  = useApi("/messages?lu=false", asList);
  const loading = enfants.loading || presences.loading;
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

  const statutDuJour = useMemo(
    () => Object.fromEntries(presences.data.map((p) => [p.enfant_id, p.statut])),
    [presences.data],
  );

  const compte = (statut) => presences.data.filter((p) => p.statut === statut).length;
  const nonPointes = enfants.data.filter((e) => !statutDuJour[e.id]).length;
  const displayStats = { presents: compte("present"), absents: compte("absent"), retards: compte("retard"), nonPointes };
  const displayEnfants = enfants.data.slice(0, 5);
  const displayIncidents = incidents.data.slice(0, 3);
  // Seuls les messages reçus non lus sont à traiter.
  const displayMessages = messages.data.filter((m) => m.destinataire_id === user.id).slice(0, 3);

  const statCards = [
    { label:"Présents",      value:displayStats.presents, Icon:CheckSquare, color:T.teal,   bg:T.tealLight },
    { label:"Absents",       value:displayStats.absents,  Icon:Clock,       color:T.danger, bg:T.dangerLight },
    { label:"Retards",       value:displayStats.retards,  Icon:TrendingUp,  color:T.amber,  bg:T.amberLight },
    { label:"Non pointés",   value:displayStats.nonPointes, Icon:BookOpen,  color:T.purple, bg:T.purpleLight },
  ];


  return (
    <Shell role="edu" title="Tableau de bord">
      <style>{`
        .dash-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-bottom: 22px; }
        .dash-bottom { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
        .dash-right-col { display: flex; flex-direction: column; gap: 16px; }
        @media (max-width: 900px) {
          .dash-grid { grid-template-columns: 1fr 1fr; }
          .dash-bottom { grid-template-columns: 1fr; }
        }
        @media (max-width: 500px) {
          .dash-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
        }
      `}</style>

      {/* ── Bannière bienvenue ── */}
      <div style={{
        background: `linear-gradient(135deg, ${T.teal}, ${T.tealDark})`,
        borderRadius: 18, padding: "20px 24px",
        marginBottom: 22, color: "#fff",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12,
      }}>
        <div>
          <div style={{ fontSize: 13, opacity: .75, marginBottom: 2 }}>{today}</div>
          <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "Nunito,sans-serif" }}>
            Bonjour {user.prenom} 👋
          </div>
          <div style={{ fontSize: 13, opacity: .75, marginTop: 4 }}>
            Groupe Les Poussins
          </div>
        </div>
        <button onClick={() => navigate("/edu/presences")} style={{
          background: "rgba(255,255,255,0.2)", border: "1.5px solid rgba(255,255,255,0.35)",
          borderRadius: 12, padding: "10px 18px",
          color: "#fff", fontFamily: "Nunito,sans-serif", fontWeight: 700,
          fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
        }}>
          <CheckSquare size={15}/>
          Pointer les présences
        </button>
      </div>

      {/* ── Cartes stats ── */}
      <div className="dash-grid">
        {statCards.map(({ label, value, Icon, color, bg }) => (
          <div key={label} style={{
            background: T.surface, borderRadius: 14,
            padding: "16px", border: `1px solid ${T.border}`,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: 10,
              background: bg, display: "flex", alignItems: "center",
              justifyContent: "center", marginBottom: 10,
            }}>
              <Icon size={18} color={color}/>
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color, fontFamily: "Nunito,sans-serif" }}>
              {loading ? "—" : value}
            </div>
            <div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* ── Bas du dashboard ── */}
      <div className="dash-bottom">

        {/* Liste enfants du jour */}
        <div style={{
          background: T.surface, borderRadius: 14,
          border: `1px solid ${T.border}`, overflow: "hidden",
        }}>
          <div style={{
            padding: "14px 16px",
            borderBottom: `1px solid ${T.border}`,
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div style={{ fontSize: 14, fontWeight: 800, fontFamily: "Nunito,sans-serif" }}>
              Mes enfants aujourd'hui
            </div>
            <button onClick={() => navigate("/edu/enfants")} style={{
              background: T.tealLight, border: "none", borderRadius: 8,
              padding: "5px 10px", color: T.teal, fontWeight: 700,
              fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4,
            }}>
              Voir tout <ChevronRight size={12}/>
            </button>
          </div>

          {!loading && displayEnfants.length === 0 && (
            <p style={{ margin:0, padding:"16px", fontSize:13, color:T.text2 }}>Aucun enfant dans vos groupes.</p>
          )}
          {displayEnfants.map((e, idx) => {
            const presence = PRESENCE_STATUT[statutDuJour[e.id]] ?? { label: "Non pointé", color: T.text2, bg: T.bg };
            const ini = initials(e);
            const bgAv = presence.bg, colAv = presence.color, badgeBg = presence.bg, badgeCol = presence.color;

            return (
              <div key={e.id || idx} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "11px 16px", borderBottom: `1px solid ${T.border}`,
                cursor: "pointer",
              }}
              onClick={() => navigate(`/edu/enfants/${e.id}`)}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: bgAv, color: colAv,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 800, fontSize: 12, fontFamily: "Nunito,sans-serif", flexShrink: 0,
                }}>
                  {ini}
                </div>
                <div style={{ flex: 1, fontSize: 13, fontWeight: 700, fontFamily: "Nunito,sans-serif" }}>
                  {e.prenom} {e.nom}
                </div>
                <span style={{
                  background: badgeBg, color: badgeCol,
                  padding: "3px 10px", borderRadius: 20,
                  fontSize: 11, fontWeight: 700, fontFamily: "Nunito,sans-serif",
                  display: "flex", alignItems: "center", gap: 4,
                }}>
                  <span style={{ width:5, height:5, borderRadius:"50%", background:badgeCol }}/>
                  {presence.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Colonne droite */}
        <div className="dash-right-col">

          {/* Incidents */}
          <div style={{
            background: T.surface, borderRadius: 14,
            border: `1px solid ${T.border}`, overflow: "hidden",
          }}>
            <div style={{
              padding: "14px 16px", borderBottom: `1px solid ${T.border}`,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div style={{ fontSize: 14, fontWeight: 800, fontFamily: "Nunito,sans-serif", display:"flex", alignItems:"center", gap:6 }}>
                <AlertTriangle size={15} color={T.amber}/>
                Incidents ouverts
              </div>
              <button onClick={() => navigate("/edu/incidents")} style={{
                background: T.dangerLight, border: "none", borderRadius: 8,
                padding: "5px 10px", color: T.danger, fontWeight: 700,
                fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", gap: 4,
              }}>
                Voir tout <ChevronRight size={12}/>
              </button>
            </div>
            {!loading && displayIncidents.length === 0 && (
              <p style={{ margin:0, padding:"16px", fontSize:13, color:T.text2 }}>Aucun incident en attente.</p>
            )}
            {displayIncidents.map((inc, idx) => {
              const gravite = GRAVITE[inc.gravite] ?? GRAVITE.moyen;
              return (
                <div key={inc.id || idx} style={{
                  display: "flex", gap: 10, alignItems: "center",
                  padding: "10px 16px", borderBottom: `1px solid ${T.border}`,
                }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: 9,
                    background: gravite.bg,
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <AlertTriangle size={15} color={gravite.color}/>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "Nunito,sans-serif" }}>
                      {inc.type || inc.description}
                    </div>
                    <div style={{ fontSize: 11, color: T.text2 }}>
                      {fullName(inc.enfant)}
                    </div>
                  </div>
                  <span style={{
                    background: gravite.bg, color: gravite.color,
                    padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 700,
                    fontFamily: "Nunito,sans-serif",
                  }}>
                    {gravite.label}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Messages non lus */}
          <div style={{
            background: T.surface, borderRadius: 14,
            border: `1px solid ${T.border}`, overflow: "hidden",
          }}>
            <div style={{
              padding: "14px 16px", borderBottom: `1px solid ${T.border}`,
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <div style={{ fontSize: 14, fontWeight: 800, fontFamily: "Nunito,sans-serif", display:"flex", alignItems:"center", gap:6 }}>
                <MessageSquare size={15} color={T.teal}/>
                Messages non lus
              </div>
              <span style={{
                background: T.tealLight, color: T.tealDark,
                padding: "3px 10px", borderRadius: 20,
                fontSize: 11, fontWeight: 700, fontFamily: "Nunito,sans-serif",
              }}>
                {displayMessages.length}
              </span>
            </div>
            {!loading && displayMessages.length === 0 && (
              <p style={{ margin:0, padding:"16px", fontSize:13, color:T.text2 }}>Aucun message non lu.</p>
            )}
            {displayMessages.map((msg, idx) => (
              <div key={msg.id || idx} onClick={() => navigate("/edu/messagerie")} style={{
                display: "flex", gap: 10, alignItems: "center",
                padding: "10px 16px", borderBottom: `1px solid ${T.border}`,
                cursor: "pointer", borderLeft: `3px solid ${T.teal}`,
              }}>
                <div style={{
                  width: 34, height: 34, borderRadius: "50%",
                  background: T.tealLight, color: T.tealDark,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 11, fontWeight: 800, fontFamily: "Nunito,sans-serif", flexShrink: 0,
                }}>
                  {initials(msg.expediteur)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, fontFamily: "Nunito,sans-serif",
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {msg.sujet || msg.corps || "Pièce jointe"}
                  </div>
                  <div style={{ fontSize: 11, color: T.text2 }}>
                    {fullName(msg.expediteur)}
                  </div>
                </div>
                <ChevronRight size={14} color={T.text3}/>
              </div>
            ))}
          </div>

          {/* Raccourci suivi */}
          <div onClick={() => navigate("/edu/suivi")} style={{
            background: T.amberLight, borderRadius: 14,
            border: `1px solid ${T.amber}30`,
            padding: "14px 16px", cursor: "pointer",
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: 11,
              background: T.amber + "25",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <BookOpen size={20} color={T.amber}/>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: T.amber, fontFamily: "Nunito,sans-serif" }}>
                {displayStats.nonPointes ? `${displayStats.nonPointes} enfant(s) sans présence` : "Saisir le suivi du jour"}
              </div>
              <div style={{ fontSize: 12, color: T.text2 }}>Appuyer pour saisir maintenant</div>
            </div>
            <ChevronRight size={16} color={T.amber}/>
          </div>

        </div>
      </div>
    </Shell>
  );
}