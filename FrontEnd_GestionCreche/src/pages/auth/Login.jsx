import { useState } from "react";
import { Navigate, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Logo } from "../../components/brand/Logo";
import { apiErrorMessage } from "../../services/api";
import { login } from "../../services/auth";
import { currentSpace, getUser, homeFor } from "../../services/session";
import "./login.css";

const hier = new Date(Date.now() - 864e5).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const notice = params.get("expired") ? "Votre session a expiré. Reconnectez-vous." : "";

  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Renseignez votre adresse e-mail et votre mot de passe.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      const from = location.state?.from;
      const home = homeFor(user);
      // On ne renvoie vers la page d'origine que si elle appartient à l'espace de l'utilisateur.
      navigate(from && from.startsWith(home.split("/").slice(0, 2).join("/")) ? from : home, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) setError("Adresse e-mail ou mot de passe incorrect.");
      else if (status === 429) setError("Trop de tentatives. Patientez une minute avant de réessayer.");
      else setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (currentSpace()) return <Navigate to={homeFor(getUser())} replace />;

  return (
    <main className="login">
      <section className="login-cahier" aria-label="Exemple de mot du jour">
        <Logo size={34} />
        <div className="login-page cahier">
          <p className="login-date">{hier}</p>
          <p className="login-mot cursive">
            Emma a tout mangé, même les haricots.
            Sieste de 13 h à 14 h 30.
            Elle a peint un grand soleil pour vous !
          </p>
          <p className="login-signature">Claire, éducatrice aux Poussins</p>
        </div>
        <p className="login-pitch">
          Le cahier de liaison de la crèche, partagé entre l'équipe et les familles :
          présences, repas, siestes et petits mots du jour.
        </p>
      </section>

      <section className="login-panel">
        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <h1>Connexion</h1>
          <p className="login-hint">Utilisez l'adresse e-mail communiquée par la crèche.</p>

          {notice && <p className="login-notice" role="status">{notice}</p>}

          <label htmlFor="login-email">Adresse e-mail</label>
          <input id="login-email" type="email" required autoComplete="username" autoFocus
            value={email} onChange={(e) => setEmail(e.target.value)} />

          <label htmlFor="login-password">Mot de passe</label>
          <div className="login-password">
            <input id="login-password" type={showPass ? "text" : "password"} required
              autoComplete="current-password"
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPass((s) => !s)}
              aria-label={showPass ? "Masquer le mot de passe" : "Afficher le mot de passe"}>
              {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p className="login-error" role="alert">{error}</p>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? "Connexion…" : "Se connecter"}
          </button>
        </form>
      </section>
    </main>
  );
}
