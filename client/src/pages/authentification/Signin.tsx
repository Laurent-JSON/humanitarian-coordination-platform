import { useState, FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../../state/axios";
import useAuth from "../../hooks/useAuth";
import Spinner from "../../spinner";
import LogoOcha from "../../assets/images/ocha-lockup-blue.svg"
import { useToast } from "../../hooks/useToast";
import { Eye, EyeOff } from "lucide-react";


const SIGNIN_URL = "auth/signin";

const Signin = () => {
  const { auth, setAuth } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  // const from = location.state?.from?.pathname || "/coordination/";
  const from = location.state?.from?.pathname || "/coordination/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(
        SIGNIN_URL,
        JSON.stringify({ username, password }),
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      const { accessToken, role } = response.data;

      // mise à jour du contexte auth
      setAuth({ user: username, pwd: password, role, accessToken });

      setUsername("");
      setPassword("");
      navigate(from, { replace: true });
      toast.open(
        "Authentification réussie - Bienvenue sur la plateforme de coordination humanitaire en Ituri", "success"
      );

    } catch (err: any) {
      const errorMsg = err.response?.data?.error || "Échec de la connexion";
      toast.open(errorMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form autoComplete="off" className="form sign-in-form" onSubmit={handleSubmit}>
      <div className="auth_logo">
        <a href="/">
          <img src={ LogoOcha } alt="logo OCHA" />
        </a>
      </div>

      <div className="heading">
        <h2>Connexion</h2>
        <h6>Pas encore inscrit ?</h6> &nbsp;
        <a href="#" className="toggle">Créer un compte</a>
      </div>

      <div className="actual-form">
        <div className="input-wrap">
          <input
            type="text"
            minLength={4}
            className="input-field"
            autoComplete="off"
            required
            onChange={(e) => setUsername(e.target.value)}
            value={username}
          />
          <label>Nom d’utilisateur</label>
        </div>

        {/* <div className="input-wrap">
          <input
            type="password"
            minLength={4}
            className="input-field"
            autoComplete="off"
            id="password"
            required
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />
          <label>Mot de passe</label>
        </div> */}
        <div className="input-wrap">
          <input
            type={showPassword ? "text" : "password"}
            minLength={4}
            className="input-field"
            autoComplete="off"
            id="password"
            required
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />

          <label>Mot de passe</label>

          {password.length > 0 && (
            <button
              type="button"
              aria-label="Afficher ou masquer le mot de passe"
              className="password-eye"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>


        <button type="submit" className="sign-btn" disabled={isLoading}>
          {isLoading ? (
            <Spinner
              size="3vh"
              color="#fff"
              message="Veuillez patienter..."
              textPosition="right"
              textStyle={{ color: "#ffffff", marginLeft: "10px" }}
            />
          ) : (
            <>Se connecter</>
          )}
        </button>

        <p className="text">
          Mot de passe ou identifiant oublié ?{" "}
          <a href="#">Obtenir de l’aide</a> pour se connecter
        </p>
      </div>
    </form>
  );
};

export default Signin;

