import { Menu } from "lucide-react";
import { getUser } from "../../services/session";
import { ROLES } from "../../constants/theme";
import { initials } from "../../utils/format";

export default function Topbar({ title, role = "edu", onMenuClick }) {
  const R = ROLES[role];
  const user = getUser() ?? {};

  return (
    <header className="topbar">
      <button type="button" className="topbar-menu" onClick={onMenuClick} aria-label="Ouvrir le menu">
        <Menu size={20} />
      </button>
      <h1 className="topbar-title">{title}</h1>
      <div className="topbar-user">
        <span className="topbar-avatar" style={{ background: R.light, color: R.dark }} aria-hidden="true">
          {initials(user)}
        </span>
        <span className="topbar-name">
          {user.prenom} {user.nom}
          <small>{R.label}</small>
        </span>
      </div>
    </header>
  );
}
