import { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import img1 from "/assets/images/login_images/image1.png";
import img2 from "/assets/images/login_images/image2.png";
import img3 from "/assets/images/login_images/image3.png";
import '../../assets/styles/AuthentificationPage.css';
import { useAppSelector } from "../../redux";
import LogoOcha from "../../assets/images/ocha-lockup-blue.svg";
import { CloudUpload, Delete, ErrorOutline } from "@mui/icons-material";
import axios from "../../state/axios";
import Spinner from "../../spinner";
import { useToast } from "../../hooks/useToast";

const CompleteProfile = () => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef<number>(1);
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  
  // États pour les champs du profil
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [address, setAddress] = useState<string>('');
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePictureUrl, setProfilePictureUrl] = useState<string>('');
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.classList.add("auth-layout");
    
    // Vérifier la présence du token dans l'URL
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    }
    
    return () => document.body.classList.remove("auth-layout");
  }, [searchParams]);
  
  useEffect(() => {
    // Si pas de token, on ne charge pas l'animation du carousel
    if (!token) return;
    
    const bullets = document.querySelectorAll(".bullets span");
    const images = document.querySelectorAll(".image");
    const inputs = document.querySelectorAll(".input-field");
    const authPageMainElem = document.querySelector("#authPage");

    document.body.classList.add("light-theme-variables");

    const handleFocus = (inp: Element) => inp.classList.add("active");
    const handleBlur = (inp: Element) => {
      if ((inp as HTMLInputElement).value !== "") return;
      inp.classList.remove("active");
    };

    inputs.forEach((inp) => {
      inp.addEventListener("focus", () => handleFocus(inp));
      inp.addEventListener("blur", () => handleBlur(inp));
    });

    const moveSlider = (index: number) => {
      currentIndexRef.current = index;
      const currentImage = document.querySelector(`.img-${index}`);

      images.forEach((img) => img.classList.remove("show"));
      currentImage?.classList.add("show");

      const textSlider = document.querySelector(".text-group") as HTMLElement;
      if (textSlider) {
        textSlider.style.transform = `translateY(${-(index - 1) * 2.2}rem)`;
      }

      bullets.forEach((bull) => bull.classList.remove("active"));
      bullets[index - 1]?.classList.add("active");
    };

    const startAutoChange = () => {
      timeoutRef.current = setInterval(() => {
        const nextIndex = (currentIndexRef.current % 3) + 1;
        moveSlider(nextIndex);
      }, 5000);
    };

    bullets.forEach((bullet, index) => {
      bullet.addEventListener("click", () => {
        moveSlider(index + 1);
      });
    });

    startAutoChange();

    return () => {
      inputs.forEach((inp) => {
        inp.removeEventListener("focus", () => handleFocus(inp));
        inp.removeEventListener("blur", () => handleBlur(inp));
      });

      bullets.forEach((bullet) => {
        bullet.removeEventListener("click", () => 
          moveSlider(Number(bullet.getAttribute("data-value")))
        );
      });

      if (timeoutRef.current) {
        clearInterval(timeoutRef.current);
      }

      if (localStorage.getItem("theme") === "dark") {
        document.body.classList.remove("light-theme-variables");
      }
    };
  }, [token]);

  // Fonction pour gérer le téléchargement de l'image de profil
  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfilePicture(file);
      setProfilePictureUrl(URL.createObjectURL(file));
    }
  };

  // Fonction pour soumettre le formulaire avec axios - CORRECTION ICI
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!token) {
      setError("Token manquant");
      return;
    }

    if (!fullName) {
      setError("Le nom complet est requis");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // CORRECTION: Utiliser le chemin complet "/auth/verify-email"
      // car axios est configuré avec baseURL: "http://localhost:8080/api"
      const response = await axios.post(
        `/auth/verify-email?token=${token}`,
        JSON.stringify({ fullName, phone, address }),
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
        }
      );

      const { accessToken, role, message } = response.data;

      // Succès
      toast.open(
        message || "Profil complété avec succès - Bienvenue sur la plateforme",
        "success"
      );
      
      // Redirection vers la page de connexion
      navigate('/auth');

    } catch (err: any) {
      console.error("Erreur détaillée:", err);
      
      let errorMsg = "Échec de la complétion du profil";
      
      if (err.response) {
        // Le serveur a répondu avec un statut d'erreur
        errorMsg = err.response.data?.error || `Erreur ${err.response.status}: ${err.response.statusText}`;
        
        // Message spécifique pour token expiré
        if (err.response.status === 401) {
          errorMsg = "Lien expiré. Veuillez demander un nouveau lien d'activation.";
        }
      } else if (err.request) {
        // La requête a été faite mais aucune réponse n'a été reçue
        errorMsg = "Impossible de se connecter au serveur. Vérifiez votre connexion.";
      } else {
        // Une erreur s'est produite lors de la configuration de la requête
        errorMsg = err.message || "Erreur de configuration de la requête";
      }
      
      setError(errorMsg);
      toast.open(errorMsg, "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Si le token n'est pas présent, afficher un message d'erreur
  if (!token) {
    return (
      <div className={`authPage ${isDarkMode ? "darkmode" : ""}`} id="authPage">
        <div className="box">
          <div className="inner-box">
            <div className="forms-wrap">
              <div className="auth_logo">
                <a href="/">
                  <img src={LogoOcha} alt="logo ocha" />
                </a>
              </div>

              <div className="error-container">
                <ErrorOutline className="error-icon" />
                <h2>Lien invalide</h2>
                <p>Le token d'authentification est manquant ou invalide.</p>
                <p>Veuillez vérifier votre lien ou demander un nouveau lien d'activation.</p>
                <button 
                  className="sign-btn"
                  onClick={() => navigate('/auth')}
                >
                  Retour à la page d'authentification
                </button>
              </div>
            </div>

            <div className="carousel">
              <div className="images-wrapper">
                <img src={img1} className="image img-1 show" alt="" />
                <img src={img2} className="image img-2" alt="" />
                <img src={img3} className="image img-3 mt-12" alt="" />
              </div>

              <div className="text-slider">
                <div className="text-wrap">
                  <div className="text-group">
                    <h2>Complétez votre profil</h2>
                    <h2>Informations précises</h2>
                    <h2>Démarches facilitées</h2>
                  </div>
                </div>

                <div className="bullets">
                  <span className="active" data-value="1"></span>
                  <span data-value="2"></span>
                  <span data-value="3"></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Si le token est présent, afficher le formulaire normal
  return (
    <div className={`authPage ${isDarkMode ? "darkmode" : ""}`} id="authPage">
      <div className="box">
        <div className="inner-box">
          <div className="forms-wrap">
            <form autoComplete="off" className="form sign-in-form" onSubmit={handleSubmit}>
              <div className="auth_logo">
                <a href="/">
                  <img src={LogoOcha} alt="logo ocha" />
                </a>
              </div>

              <div className="heading">
                <h2>Finaliser profil</h2>
              </div>

              {error && (
                <div className="error-message">
                  <ErrorOutline className="error-icon" />
                  <span>{error}</span>
                </div>
              )}

              <div className="actual-form">
                <div className="input-wrap">
                  <input
                    type="text"
                    className="input-field"
                    autoComplete="off"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={isLoading}
                  />
                  <label>Nom complet</label>
                </div>

                <div className="input-wrap">
                  <input
                    type="tel"
                    className="input-field"
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isLoading}
                  />
                  <label>Numéro de téléphone</label>
                </div>

                <div className="input-wrap">
                  <input
                    type="text"
                    className="input-field"
                    autoComplete="off"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    disabled={isLoading}
                  />
                  <label>Adresse physique</label>
                </div>

                <div className="profile-picture-section">
                  <input
                    type="file"
                    id="profilePicture"
                    accept="image/*"
                    onChange={handleProfilePictureChange}
                    className="profile-picture-input"
                    disabled={isLoading}
                  />
                  <label htmlFor="profilePicture" className="profile-picture-label">
                    <div className="profile-picture-container">
                      {profilePictureUrl ? (
                        <>
                          <img src={profilePictureUrl} alt="Profile Preview" className="profile-picture-image" />
                          <div className="profile-picture-overlay">
                            <CloudUpload className="change-icon" />
                            <span>Changer</span>
                          </div>
                        </>
                      ) : (
                        <div className="profile-picture-placeholder">
                          <CloudUpload className="upload-icon" />
                          <span>Ajouter une photo</span>
                        </div>
                      )}
                    </div>
                  </label>
                  {profilePictureUrl && (
                    <button 
                      type="button" 
                      className="remove-image-btn"
                      onClick={() => {
                        setProfilePicture(null);
                        setProfilePictureUrl('');
                      }}
                      disabled={isLoading}
                    >
                      <Delete /> Supprimer
                    </button>
                  )}
                </div>

                <button 
                  type="submit" 
                  className="sign-btn"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Spinner
                      size="3vh"
                      color="#fff"
                      message="Traitement en cours..."
                      textPosition="right"
                      textStyle={{ color: "#ffffff", marginLeft: "10px" }}
                    />
                  ) : (
                    <>Enregistrer le profil</>
                  )}
                </button>

                <p className="text">
                  Ces informations seront utilisées pour vos documents officiels et communications.
                </p>
              </div>
            </form>
          </div>

          <div className="carousel">
            <div className="images-wrapper">
              <img src={img1} className="image img-1 show" alt="" />
              <img src={img2} className="image img-2" alt="" />
              <img src={img3} className="image img-3 mt-12" alt="" />
            </div>

            <div className="text-slider">
              <div className="text-wrap">
                <div className="text-group">
                  <h2>Complétez votre profil</h2>
                  <h2>Informations précises</h2>
                  <h2>Démarches facilitées</h2>
                </div>
              </div>

              <div className="bullets">
                <span className="active" data-value="1"></span>
                <span data-value="2"></span>
                <span data-value="3"></span>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;