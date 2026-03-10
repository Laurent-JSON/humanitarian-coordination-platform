import { useEffect, useRef } from "react";
import Signin from "./Signin";
import Signup from "./Signup";
import img1 from "/assets/images/login_images/image1.png";
import img2 from "/assets/images/login_images/image2.png";
import img3 from "/assets/images/login_images/image3.png";
import '../../assets/styles/AuthentificationPage.css';
import { useAppSelector } from "../../redux";

const AuthentificationPage = () => {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef<number>(1);
  const isDarkMode = useAppSelector((state) => state.global.isDarkMode);

  useEffect(() => {
    document.body.classList.add("auth-layout");
    return () => document.body.classList.remove("auth-layout");
  }, []);
  
  useEffect(() => {
    const bullets = document.querySelectorAll(".bullets span");
    const images = document.querySelectorAll(".image");
    const inputs = document.querySelectorAll(".input-field");
    const toggle_btn = document.querySelectorAll(".toggle");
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

    const handleSigninAndSignup = () => {
      authPageMainElem?.classList.toggle("sign-up-mode");
    };

    toggle_btn.forEach((btn) => {
      btn.addEventListener("click", handleSigninAndSignup);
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

      toggle_btn.forEach((btn) => {
        btn.removeEventListener("click", handleSigninAndSignup);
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
  }, []);

  return (
    <div className={`authPage ${isDarkMode ? "darkmode" : ""}`} id="authPage">
      <div className="box">
        <div className="inner-box">
          <div className="forms-wrap">
            <Signin />
            <Signup />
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
                  <h2>Coordonnez vos actions vite</h2>
                  <h2>Partagez données en sécurité</h2>
                  <h2>Soutenez toutes les équipes</h2>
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

export default AuthentificationPage;
