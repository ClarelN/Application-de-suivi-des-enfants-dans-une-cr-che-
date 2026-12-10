import { lazy as page } from "react";
import { createBrowserRouter } from "react-router-dom";
import RequireSpace from "./RequireSpace";
import Root from "./Root";

// Chaque page est chargée à la demande : un parent ne télécharge pas l'espace admin.

const Splash = page(() => import("../pages/auth/Splash"));
const ChoixRole = page(() => import("../pages/auth/ChoixRole"));
const Login = page(() => import("../pages/auth/Login"));
const NotFound = page(() => import("../pages/NotFound"));
const Profil = page(() => import("../pages/Profil"));
const Evenements = page(() => import("../pages/Evenements"));

const DashEdu = page(() => import("../pages/educateur/Dashboard"));
const EduEnfants = page(() => import("../pages/educateur/Enfants"));
const FicheEnfant = page(() => import("../pages/educateur/FicheEnfant"));
const Presences = page(() => import("../pages/educateur/Presences"));
const Suivi = page(() => import("../pages/educateur/Suivi"));
const Incidents = page(() => import("../pages/educateur/Incidents"));
const Messagerie = page(() => import("../pages/educateur/Messagerie"));

const DashParent = page(() => import("../pages/parent/Dashboard"));
const MonEnfant = page(() => import("../pages/parent/MonEnfant"));
const Journal = page(() => import("../pages/parent/Journal"));
const Factures = page(() => import("../pages/parent/Factures"));
const SignalerAbsence = page(() => import("../pages/parent/SignalerAbsence"));

const DashAdmin = page(() => import("../pages/admin/Dashboard"));
const AdminEnfants = page(() => import("../pages/admin/Enfants"));
const FormulaireEnfant = page(() => import("../pages/admin/FormulaireEnfant"));
const Groupes = page(() => import("../pages/admin/Groupes"));
const Utilisateurs = page(() => import("../pages/admin/Utilisateurs"));
const Facturation = page(() => import("../pages/admin/Facturation"));
const Tarifs = page(() => import("../pages/admin/Tarifs"));
const Annonces = page(() => import("../pages/admin/Annonces"));
const Rapports = page(() => import("../pages/admin/Rapports"));

const space = (key, routes) => routes.map(({ path, element }) => ({
  path,
  element: <RequireSpace space={key}>{element}</RequireSpace>,
}));

export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: "/", element: <Splash /> },
      { path: "/role", element: <ChoixRole /> },
      { path: "/login", element: <Login /> },

      ...space("edu", [
        { path: "/edu/dashboard", element: <DashEdu /> },
        { path: "/edu/enfants", element: <EduEnfants /> },
        { path: "/edu/enfants/:id", element: <FicheEnfant /> },
        { path: "/edu/presences", element: <Presences /> },
        { path: "/edu/suivi", element: <Suivi /> },
        { path: "/edu/incidents", element: <Incidents role="edu" /> },
        { path: "/edu/messagerie", element: <Messagerie role="edu" /> },
        { path: "/edu/profil", element: <Profil role="edu" /> },
      ]),

      ...space("parent", [
        { path: "/parent/dashboard", element: <DashParent /> },
        { path: "/parent/mon-enfant", element: <MonEnfant /> },
        { path: "/parent/journal", element: <Journal /> },
        { path: "/parent/evenements", element: <Evenements role="parent" /> },
        { path: "/parent/messagerie", element: <Messagerie role="parent" /> },
        { path: "/parent/factures", element: <Factures /> },
        { path: "/parent/signaler-absence", element: <SignalerAbsence /> },
        { path: "/parent/profil", element: <Profil role="parent" /> },
      ]),

      ...space("admin", [
        { path: "/admin/dashboard", element: <DashAdmin /> },
        { path: "/admin/enfants", element: <AdminEnfants /> },
        { path: "/admin/enfants/nouveau", element: <FormulaireEnfant /> },
        { path: "/admin/enfants/:id", element: <FormulaireEnfant /> },
        { path: "/admin/enfants/:id/modifier", element: <FormulaireEnfant /> },
        { path: "/admin/groupes", element: <Groupes /> },
        { path: "/admin/utilisateurs", element: <Utilisateurs /> },
        { path: "/admin/incidents", element: <Incidents role="admin" /> },
        { path: "/admin/presences", element: <Presences role="admin" /> },
        { path: "/admin/facturation", element: <Facturation /> },
        { path: "/admin/tarifs", element: <Tarifs /> },
        { path: "/admin/annonces", element: <Annonces /> },
        { path: "/admin/evenements", element: <Evenements role="admin" /> },
        { path: "/admin/rapports", element: <Rapports /> },
        { path: "/admin/messagerie", element: <Messagerie role="admin" /> },
        { path: "/admin/profil", element: <Profil role="admin" /> },
      ]),

      { path: "*", element: <NotFound /> },
    ],
  },
]);
