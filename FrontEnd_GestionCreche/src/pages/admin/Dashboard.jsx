import { Link } from "react-router-dom";
import { AlertTriangle, Baby, CheckSquare, CreditCard, Layers, Users } from "lucide-react";
import Shell from "../../components/layout/Shell";
import Panel from "../../components/ui/Panel";
import { AsyncContent } from "../../components/ui/States";
import { useApi } from "../../hooks/useApi";
import { getUser } from "../../services/session";
import { FACTURE_STATUT, GRAVITE, formatDate, formatMoney, fullName, initials, periodLabel, capitalize } from "../../utils/format";
import { T } from "../../constants/theme";

const row = { display: "flex", gap: 10, padding: "10px 16px", borderBottom: `1px solid ${T.border}`, alignItems: "center" };

function StatCard({ label, value, Icon, color, bg, to }) {
  return (
    <Link to={to} className="stat-card" style={{ background: T.surface, borderRadius:8, padding: 16,
      border: `1px solid ${T.border}`, textDecoration: "none", color: "inherit" }}>
      <div style={{ width: 38, height: 38, borderRadius:6, background: bg, display: "grid", placeItems: "center", marginBottom: 10 }}>
        <Icon size={18} color={color} aria-hidden="true" />
      </div>
      <div style={{ fontSize: 28, fontWeight: 900, color }}>{value ?? "–"}</div>
      <div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{label}</div>
    </Link>
  );
}

export default function DashAdmin() {
  const user = getUser() ?? {};
  const stats = useApi("/admin/stats");
  const incidents = useApi("/incidents?traite=false", { initial: [] });
  const factures = useApi("/factures?statut=impaye", { initial: [] });

  const s = stats.data ?? {};
  const today = capitalize(new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }));
  const totalImpaye = factures.data.reduce((sum, f) => sum + Number(f.montant_du), 0);

  const cards = [
    { label: "Enfants inscrits", value: s.enfants, Icon: Baby, color: T.sapin, bg: T.sapinLight, to: "/admin/enfants" },
    { label: "Présents aujourd'hui", value: s.presents, Icon: CheckSquare, color: T.encre, bg: T.encreLight, to: "/admin/presences" },
    { label: "Incidents ouverts", value: s.incidents, Icon: AlertTriangle, color: T.amber, bg: T.amberLight, to: "/admin/incidents" },
    { label: "Factures impayées", value: s.factures_impayees, Icon: CreditCard, color: T.danger, bg: T.dangerLight, to: "/admin/facturation" },
  ];

  return (
    <Shell role="admin" title="Tableau de bord">
      <div className="bandeau cahier" style={{ marginBottom: 22, display: "flex", justifyContent: "space-between",
        alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ fontSize: 14, fontWeight: 700, color: T.text2, lineHeight: "32px" }}>{today}</p>
          <h2 className="cursive">Bonjour {user.prenom}</h2>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {[["/admin/enfants/nouveau", Baby, "Inscrire un enfant"], ["/admin/utilisateurs", Users, "Comptes"]].map(([to, Icon, label]) => (
            <Link key={to} to={to} style={{ background: T.encre, border: "none",
              borderRadius:6, padding: "9px 14px", color: "#fff", fontWeight: 700, fontSize: 12, textDecoration: "none",
              display: "flex", alignItems: "center", gap: 5 }}>
              <Icon size={13} aria-hidden="true" /> {label}
            </Link>
          ))}
        </div>
      </div>

      {stats.error
        ? <AsyncContent error={stats.error} onRetry={stats.reload} />
        : <div className="admin-stats">{cards.map((c) => <StatCard key={c.label} {...c} />)}</div>}

      <div className="admin-grid">
        <Panel title="Présences par groupe" icon={Layers} to="/admin/groupes" linkLabel="Gérer les groupes">
          <div style={{ padding: "14px 16px" }}>
            <AsyncContent loading={stats.loading} error={stats.error} onRetry={stats.reload}
              isEmpty={!s.groupes?.length} empty="Aucun groupe créé.">
              {s.groupes?.map((g) => {
                const rate = g.total ? Math.round((g.presents / g.total) * 100) : 0;
                const color = g.couleur || T.sapin;
                return (
                  <div key={g.id} style={{ marginBottom: 16 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 13 }}>
                      <span style={{ fontWeight: 700 }}>{g.nom}</span>
                      <span style={{ fontWeight: 800, color }}>{g.presents}/{g.total}</span>
                    </div>
                    <div style={{ height: 8, background: T.bg, borderRadius:6 }} role="progressbar"
                      aria-valuenow={rate} aria-valuemin={0} aria-valuemax={100} aria-label={`Présence ${g.nom}`}>
                      <div style={{ height: 8, background: color, borderRadius:6, width: `${rate}%` }} />
                    </div>
                    <div style={{ fontSize: 11, color: T.text2, marginTop: 3 }}>{rate} % de présence</div>
                  </div>
                );
              })}
            </AsyncContent>
          </div>
        </Panel>

        <div className="admin-right">
          <Panel title="Incidents à traiter" icon={AlertTriangle} iconColor={T.amber} to="/admin/incidents">
            <AsyncContent loading={incidents.loading} error={incidents.error} onRetry={incidents.reload}
              isEmpty={!incidents.data.length} empty="Aucun incident en attente.">
              {incidents.data.slice(0, 3).map((inc) => {
                const g = GRAVITE[inc.gravite] ?? GRAVITE.moyen;
                return (
                  <div key={inc.id} style={row}>
                    <div style={{ width: 34, height: 34, borderRadius:6, background: g.bg, display: "grid", placeItems: "center", flexShrink: 0 }}>
                      <AlertTriangle size={15} color={g.color} aria-hidden="true" />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{inc.type}</div>
                      <div style={{ fontSize: 11, color: T.text2 }}>{fullName(inc.enfant)}, {formatDate(inc.date)}</div>
                    </div>
                    <span style={{ background: g.bg, color: g.color, padding: "3px 9px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
                      {g.label}
                    </span>
                  </div>
                );
              })}
            </AsyncContent>
          </Panel>

          <Panel title="Factures non réglées" icon={CreditCard} iconColor={T.danger} to="/admin/facturation"
            footer={factures.data.length > 0 && (
              <div style={{ padding: "10px 16px", background: T.dangerLight, fontSize: 12, color: T.danger, fontWeight: 700 }}>
                Total dû : {formatMoney(totalImpaye)}
              </div>
            )}>
            <AsyncContent loading={factures.loading} error={factures.error} onRetry={factures.reload}
              isEmpty={!factures.data.length} empty="Toutes les factures sont réglées.">
              {factures.data.slice(0, 3).map((f) => (
                <div key={f.id} style={row}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: T.dangerLight, color: T.danger,
                    display: "grid", placeItems: "center", fontWeight: 800, fontSize: 11, flexShrink: 0 }} aria-hidden="true">
                    {initials(f.enfant)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{fullName(f.enfant)}</div>
                    <div style={{ fontSize: 11, color: T.text2 }}>
                      {periodLabel(f.mois, f.annee)}, {FACTURE_STATUT[f.statut]?.label.toLowerCase()}
                    </div>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 800, color: T.danger }}>{formatMoney(f.montant_du)}</span>
                </div>
              ))}
            </AsyncContent>
          </Panel>
        </div>
      </div>
    </Shell>
  );
}
