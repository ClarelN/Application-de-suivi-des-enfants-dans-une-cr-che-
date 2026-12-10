import { Navigate, useLocation } from "react-router-dom";
import { currentSpace, homeFor, getUser } from "../services/session";

/** Protège un espace : non connecté → /login ; mauvais rôle → son propre tableau de bord. */
export default function RequireSpace({ space, children }) {
  const location = useLocation();
  const userSpace = currentSpace();

  if (!userSpace) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (userSpace !== space) return <Navigate to={homeFor(getUser())} replace />;
  return children;
}
