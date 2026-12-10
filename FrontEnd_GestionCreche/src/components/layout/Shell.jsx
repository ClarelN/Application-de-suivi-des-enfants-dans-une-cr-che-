import { useCallback, useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function Shell({ children, role = "edu", title }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className="shell">
      <Sidebar role={role} open={menuOpen} onClose={closeMenu} />
      <div className="shell-main">
        <Topbar title={title} role={role} onMenuClick={() => setMenuOpen(true)} />
        <main className="shell-content">{children}</main>
      </div>
    </div>
  );
}
