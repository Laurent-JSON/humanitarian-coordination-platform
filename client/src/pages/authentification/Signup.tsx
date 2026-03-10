import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Spinner from "../../spinner";
import LogoOcha from "../../assets/images/ocha-lockup-blue.svg";
import axios from "../../state/axios";
import { useToast } from "../../hooks/useToast";

const Signup = () => {
  const [username, setUsername] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [organizationCode, setOrganizationCode] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(
        "/auth/register",
        JSON.stringify({ username, email, password, organizationCode }),
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      // Succès
      toast.open(
        "Email de vérification envoyé ! Veuillez vérifier votre boîte mail.",
        "success"
      );
      
      // Réinitialiser le formulaire
      setUsername("");
      setEmail("");
      setPassword("");
      setOrganizationCode("");

      // Redirection ou message de succès
      // Vous pourriez rediriger vers une page de confirmation
      // navigate('/auth/confirm-email');

    } catch (err: any) {
      console.error("Erreur d'inscription:", err);
      
      let errorMsg = "Échec de l'inscription";
      
      if (err.response) {
        // Le serveur a répondu avec un statut d'erreur
        errorMsg = err.response.data?.error || `Erreur ${err.response.status}`;
        
        // Messages d'erreur spécifiques
        if (err.response.status === 400) {
          if (err.response.data.error.includes("email")) {
            errorMsg = "Format d'email invalide";
          } else if (err.response.data.error.includes("Password")) {
            errorMsg = "Le mot de passe doit contenir au moins 8 caractères avec majuscule, minuscule, chiffre et symbole";
          }
        } else if (err.response.status === 409) {
          if (err.response.data.error.includes("Email")) {
            errorMsg = "Email déjà utilisé";
          } else if (err.response.data.error.includes("Username")) {
            errorMsg = "Nom d'utilisateur déjà pris";
          }
        } else if (err.response.status === 404) {
          errorMsg = "Code organisation invalide";
        }
      } else if (err.request) {
        errorMsg = "Impossible de se connecter au serveur";
      }
      
      toast.open(errorMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form autoComplete="off" className="form sign-up-form" onSubmit={handleSubmit}>
      <div className="auth_logo">
        <a href="/">
          <img src={LogoOcha} alt="logo ocha" />
        </a>
      </div>

      <div className="heading">
        <h2>Créer un compte</h2>
        <h6>Vous avez déjà un compte ?</h6> &nbsp;
        <a href="#" className="toggle">
          Se connecter
        </a>
      </div>

      <div className="actual-form">
        <div className="input-wrap">
          <input
            type="text"
            minLength={4}
            className="input-field"
            autoComplete="off"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={isLoading}
          />
          <label>Nom d'utilisateur</label>
        </div>

        <div className="input-wrap">
          <input
            type="email"
            className="input-field"
            autoComplete="off"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isLoading}
          />
          <label>Adresse e-mail</label>
        </div>

        <div className="input-wrap">
          <input
            type="password"
            minLength={8}
            className="input-field"
            autoComplete="off"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
          />
          <label>Mot de passe</label>
        </div>

        <div className="input-wrap">
          <input
            type="text"
            className="input-field"
            autoComplete="off"
            required
            value={organizationCode}
            onChange={(e) => setOrganizationCode(e.target.value)}
            disabled={isLoading}
          />
          <label>Code Organisation</label>
        </div>

        <button type="submit" className="sign-btn" disabled={isLoading}>
          {isLoading ? (
            <Spinner
              size="3vh"
              color="#fff"
              message="Création du compte..."
              textPosition="right"
              textStyle={{ color: "#ffffff", marginLeft: "10px" }}
            />
          ) : (
            <>S'inscrire</>
          )}
        </button>

        <p className="text">
          En m'inscrivant, j'accepte les <a href="#">Conditions d'utilisation</a> et la{" "}
          <a href="#">Politique de confidentialité</a>.
        </p>
      </div>
    </form>
  );
};

export default Signup;

// import { useState } from "react";
// import Spinner from "../../spinner";
// import LogoOcha from "../../assets/images/ocha-lockup-blue.svg"

// const Signup = () => {
//   const [nom, setNom] = useState<string>("");
//   const [email, setEmail] = useState<string>("");
//   const [motDePasse, setMotDePasse] = useState<string>("");
//   const [isLoading, setIsLoading] = useState<boolean>(false);

//   const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
//     e.preventDefault();
//     setIsLoading(true);

//     // Simulation de soumission
//     setTimeout(() => {
//       console.log({ nom, email, motDePasse });
//       setIsLoading(false);
//       setNom("");
//       setEmail("");
//       setMotDePasse("");
//     }, 2500);
//   };

//   return (
//     <form autoComplete="off" className="form sign-up-form" onSubmit={handleSubmit}>
//       <div className="auth_logo">
//         <a href="/">
//           <img src={LogoOcha} alt="logo ocha" />
//         </a>
//       </div>

//       <div className="heading">
//         <h2>Créer un compte</h2>
//         <h6>Vous avez déjà un compte ?</h6> &nbsp;
//         <a href="#" className="toggle">
//           Se connecter
//         </a>
//       </div>

//       <div className="actual-form">
//         <div className="input-wrap">
//           <input
//             type="text"
//             minLength={4}
//             className="input-field"
//             autoComplete="off"
//             required
//             value={nom}
//             onChange={(e) => setNom(e.target.value)}
//           />
//           <label>Code Agence</label>
//         </div>

//         <div className="input-wrap">
//           <input
//             type="email"
//             className="input-field"
//             autoComplete="off"
//             required
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//           />
//           <label>Adresse e-mail</label>
//         </div>

//         <div className="input-wrap">
//           <input
//             type="password"
//             minLength={4}
//             className="input-field"
//             autoComplete="off"
//             required
//             value={motDePasse}
//             onChange={(e) => setMotDePasse(e.target.value)}
//           />
//           <label>Mot de passe</label>
//         </div>

//         <button type="submit" className="sign-btn" disabled={isLoading}>
//           {isLoading ? (
//             <Spinner
//               size="3vh"
//               color="#fff"
//               message="Création du compte..."
//               textPosition="right"
//               textStyle={{ color: "#ffffff", marginLeft: "10px" }}
//             />
//           ) : (
//             <>S'inscrire</>
//           )}
//         </button>

//         <p className="text">
//           En m’inscrivant, j’accepte les <a href="#">Conditions d’utilisation</a> et la{" "}
//           <a href="#">Politique de confidentialité</a>.
//         </p>
//       </div>
//     </form>
//   );
// };

// export default Signup;
