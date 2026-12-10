import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home, Baby, CheckSquare, BookOpen, AlertTriangle,
  MessageSquare, Heart, Calendar, CreditCard, Settings,
  LogOut, Layers, Users, Megaphone, BarChart2, X, Receipt,
} from "lucide-react";
import { logout } from "../../services/auth";
import { getUser } from "../../services/session";
import { ROLES } from "../../constants/theme";
import { Logo } from "../brand/Logo";
import "./layout.css";

const NAV = {
  edu: [
    { path: "/edu/dashboard",   label: "Tableau de bord", Icon: Home },
    { path: "/edu/enfants",     label: "Mes enfants",      Icon: Baby },
    { path: "/edu/presences",   label: "Présences",        Icon: CheckSquare },
    { path: "/edu/suivi",       label: "Suivi journalier", Icon: BookOpen },
    { path: "/edu/incidents",   label: "Incidents",        Icon: AlertTriangle },
    { path: "/edu/messagerie",  label: "Messagerie",       Icon: MessageSquare },
    { path: "/edu/profil",      label: "Mon profil",       Icon: Settings },
  ],
  parent: [
    { path: "/parent/dashboard",   label: "Tableau de bord", Icon: Home },
    { path: "/parent/mon-enfant",  label: "Mon enfant",       Icon: Heart },
    { path: "/parent/journal",     label: "Journal",          Icon: BookOpen },
    { path: "/parent/evenements",  label: "Événements",       Icon: Calendar },
    { path: "/parent/messagerie",  label: "Messagerie",       Icon: MessageSquare },
    { path: "/parent/factures",    label: "Mes factures",     Icon: CreditCard },
    { path: "/parent/profil",      label: "Mon profil",       Icon: Settings },
  ],
  admin: [
    { path: "/admin/dashboard",    label: "Tableau de bord", Icon: Home },
    { path: "/admin/enfants",      label: "Enfants",          Icon: Baby },
    { path: "/admin/groupes",      label: "Groupes",          Icon: Layers },
    { path: "/admin/utilisateurs", label: "Utilisateurs",     Icon: Users },
    { path: "/admin/facturation",  label: "Facturation",      Icon: CreditCard },
    { path: "/admin/tarifs",       label: "Tarifs",           Icon: Receipt },
    { path: "/admin/incidents",    label: "Incidents",        Icon: AlertTriangle },
    { path: "/admin/annonces",     label: "Annonces",         Icon: Megaphone },
    { path: "/admin/evenements",   label: "Événements",       Icon: Calendar },
    { path: "/admin/messagerie",   label: "Messagerie",       Icon: MessageSquare },
    { path: "/admin/rapports",     label: "Rapports",         Icon: BarChart2 },
    { path: "/admin/profil",       label: "Mon profil",       Icon: Settings },
  ],
};

const ESPACES = { edu: "Espace équipe", parent: "Espace famille", admin: "Administration" };

export default function Sidebar({ role = "edu", open, onClose }) {
  const navigate = useNavigate();
  const R = ROLES[role];
  const user = getUser() ?? {};

  // Sur mobile, le menu se ferme avec Échap.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleLogout = async () => {
    await logout().catch(() => {});
    navigate("/login", { replace: true });
  };

  return (
    <>
      <button type="button" className="sidebar-backdrop" data-open={open} onClick={onClose}
        aria-label="Fermer le menu" tabIndex={open ? 0 : -1} />
      <aside className="sidebar" data-open={open} style={{ "--role": R.color }} aria-label="Navigation principale">
        <div className="sidebar-head">
          <Logo size={26} />
          <button type="button" className="sidebar-close" onClick={onClose} aria-label="Fermer le menu">
            <X size={18} />
          </button>
        </div>

        <p className="sidebar-espace">
          <span className="gommette" aria-hidden="true" />
          {ESPACES[role]}
        </p>

        <nav>
          <ul>
            {(NAV[role] ?? NAV.edu).map(({ path, label, Icon }) => (
              <li key={path}>
                <NavLink to={path} onClick={onClose} className="sidebar-link">
                  <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-foot">
          <p className="sidebar-user">{user.prenom} {user.nom}</p>
          <button type="button" className="sidebar-link sidebar-logout" onClick={handleLogout}>
            <LogOut size={18} aria-hidden="true" />
            <span>Se déconnecter</span>
          </button>
        </div>
      </aside>
    </>
  );
}
