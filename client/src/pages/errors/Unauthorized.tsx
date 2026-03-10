
import { Link } from "react-router-dom";
import { useAppSelector } from "../../redux";
import svg401 from "../../assets/images/401_Error_Unauthorized.svg";

const Unauthorized = () => {
  const isDarkMode = useAppSelector(state => state.global.isDarkMode);
  
  return (
    <div className={`min-h-screen overflow-hidden relative transition-colors duration-300 ${isDarkMode ? 'bg-dark-bg text-gray-200' : 'bg-[#f8fafc] text-gray-800'}`}>
      {/* Fond avec éléments GIS subtils */}
      <div className="absolute inset-0 opacity-[3%] z-0">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDYwIDYwIj48cGF0aCBkPSJNMCAwSDYwVjYwSDBWMHoiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMzAgMTVMMTUgMzBNMzAgNDVMMTUgMzBNMzAgNDVMMjUgMzBNMzAgMTVMMjUgMzBNNDUgMzBMMzAgMTVNNDUgMzBMMzAgNDVNMzAgMTVMMzAgNDVNNDUgMzBMMjUgMzAiIHN0cm9rZT0iIzAwOUJEQiIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+')]"></div>
      </div>

      {/* Effets visuels */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-10 overflow-hidden">
        <div className={`absolute rounded-full opacity-10 ${isDarkMode ? 'bg-blue-700' : 'bg-blue-300'}`} style={{
          width: '400px',
          height: '400px',
          top: '-100px',
          left: '-100px',
          filter: 'blur(80px)'
        }}></div>
        <div className={`absolute rounded-full opacity-10 ${isDarkMode ? 'bg-blue-900' : 'bg-blue-200'}`} style={{
          width: '600px',
          height: '600px',
          bottom: '-200px',
          right: '-200px',
          filter: 'blur(100px)'
        }}></div>
      </div>

      <div className="relative z-20 container mx-auto px-4 flex flex-col lg:flex-row items-center justify-center min-h-screen">
        {/* Partie illustration - Taille réduite pour éviter le scroll */}
        <div className="w-full lg:w-1/2 relative mb-8 lg:mb-0 px-4">
          <div className="relative max-w-lg mx-auto">
            <img 
              src={svg401} 
              alt="401 Unauthorized" 
              className="w-full h-auto z-10 relative transform transition-all duration-700 hover:scale-[1.02]" 
            />
            {/* Cadre réduit */}
            <div className={`absolute -inset-4 rounded-xl ${isDarkMode ? 'bg-dark-tertiary/80 border border-stroke-dark' : 'bg-white/80 border border-gray-200'} shadow-lg backdrop-blur-sm`}></div>
            
            {/* Badges GIS */}
            <div className={`absolute -top-3 -right-3 px-3 py-1 rounded-full font-bold text-xs ${isDarkMode ? 'bg-blue-800 text-blue-100' : 'bg-blue-100 text-blue-800'}`}>
              RESTRICTED
            </div>
          </div>
        </div>

        {/* Partie texte */}
        <div className="w-full lg:w-1/2 lg:pl-8 px-4 py-8">
          <div className={`inline-block px-3 py-1 rounded-full mb-4 text-xs tracking-wider font-medium ${isDarkMode ? 'bg-dark-tertiary text-blue-300' : 'bg-blue-100 text-blue-600'}`}>
            ERREUR 401 • ACCÈS NON AUTORISÉ
          </div>

          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
            <span className="block mb-1">Zone</span>
            <span className="relative inline-block">
              <span className={`relative z-10 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Sécurisée</span>
              <span className={`absolute bottom-1 left-0 w-full h-2 ${isDarkMode ? 'bg-blue-900/60' : 'bg-blue-100'} -z-0`}></span>
            </span>
          </h1>

          <p className={`text-sm md:text-base mb-6 max-w-lg leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} font-normal`}>
            Vous tentez d'accéder à une zone sécurisée du système. Votre niveau d'autorisation ne vous permet pas de visualiser cette ressource.
          </p>

          {/* Boutons avec espacement ajouté */}
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <Link
              to="/auth/signin"
              className={`flex-1 text-center px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 shadow-md hover:shadow-lg ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'}`}
            >
              Authentification requise
            </Link>
            <Link
              to="/"
              className={`flex-1 text-center px-6 py-2 rounded-lg font-medium transition-all duration-300 border ${isDarkMode ? 'border-blue-400/40 hover:border-blue-400/60 hover:bg-dark-tertiary text-blue-300' : 'border-blue-300 hover:border-blue-400 hover:bg-blue-50 text-blue-600'}`}
            >
              Retour à l'accueil
            </Link>
          </div>

          {/* Aide contextuelle */}
          <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-dark-tertiary border border-stroke-dark' : 'bg-white border border-gray-200'}`}>
            <div className="flex items-start">
              <div className={`p-1.5 rounded mr-2 ${isDarkMode ? 'bg-dark-secondary' : 'bg-blue-50'}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className={`font-medium text-sm ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Besoin d'accès ?</h3>
                <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Contactez <a href="mailto:support@ocha.org" className={`underline ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>support@ocha.org</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Barre de bas de page */}
      <div className={`absolute bottom-0 left-0 w-full h-1 ${isDarkMode ? 'bg-gradient-to-r from-blue-900 via-blue-600 to-blue-900' : 'bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200'}`}></div>
    </div>
  );
};

export default Unauthorized;

// import { Link } from "react-router-dom";
// import { useAppSelector } from "../../redux";
// import svg401 from "../../assets/images/401_Error_Unauthorized.svg";

// const Unauthorized = () => {
//   const isDarkMode = useAppSelector(state => state.global.isDarkMode);
  
//   return (
//     <div className={`min-h-screen overflow-hidden relative transition-colors duration-300 ${isDarkMode ? 'bg-dark-bg text-gray-200' : 'bg-[#f8fafc] text-gray-800'}`}>
//       {/* Fond avec éléments GIS subtils */}
//       <div className="absolute inset-0 opacity-[3%] z-0">
//         <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDYwIDYwIj48cGF0aCBkPSJNMCAwSDYwVjYwSDBWMHoiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMzAgMTVMMTUgMzBNMzAgNDVMMTUgMzBNMzAgNDVMMjUgMzBNMzAgMTVMMjUgMzBNNDUgMzBMMzAgMTVNNDUgMzBMMzAgNDVNMzAgMTVMMzAgNDVNNDUgMzBMMjUgMzAiIHN0cm9rZT0iIzAwOUJEQiIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9zdmc+')]"></div>
//       </div>

//       {/* Effets visuels */}
//       <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-10 overflow-hidden">
//         <div className={`absolute rounded-full opacity-10 ${isDarkMode ? 'bg-blue-700' : 'bg-blue-300'}`} style={{
//           width: '400px',
//           height: '400px',
//           top: '-100px',
//           left: '-100px',
//           filter: 'blur(80px)'
//         }}></div>
//         <div className={`absolute rounded-full opacity-10 ${isDarkMode ? 'bg-blue-900' : 'bg-blue-200'}`} style={{
//           width: '600px',
//           height: '600px',
//           bottom: '-200px',
//           right: '-200px',
//           filter: 'blur(100px)'
//         }}></div>
//       </div>

//       <div className="relative z-20 container mx-auto px-4 flex flex-col lg:flex-row items-center justify-center min-h-screen">
//         {/* Partie illustration - Taille réduite pour éviter le scroll */}
//         <div className="w-full lg:w-1/2 relative mb-8 lg:mb-0 px-4">
//           <div className="relative max-w-lg mx-auto">
//             <img 
//               src={svg401} 
//               alt="401 Unauthorized" 
//               className="w-full h-auto z-10 relative transform transition-all duration-700 hover:scale-[1.02]" 
//             />
//             {/* Cadre réduit */}
//             <div className={`absolute -inset-4 rounded-xl ${isDarkMode ? 'bg-dark-tertiary/80 border border-stroke-dark' : 'bg-white/80 border border-gray-200'} shadow-lg backdrop-blur-sm`}></div>
            
//             {/* Badges GIS */}
//             <div className={`absolute -top-3 -right-3 px-3 py-1 rounded-full font-bold text-xs ${isDarkMode ? 'bg-blue-800 text-blue-100' : 'bg-blue-100 text-blue-800'}`}>
//               RESTRICTED
//             </div>
//           </div>
//         </div>

//         {/* Partie texte */}
//         <div className="w-full lg:w-1/2 lg:pl-8 px-4 py-8">
//           <div className={`inline-block px-3 py-1 rounded-full mb-4 text-xs tracking-wider font-medium ${isDarkMode ? 'bg-dark-tertiary text-blue-300' : 'bg-blue-100 text-blue-600'}`}>
//             ERREUR 401 • ACCÈS NON AUTORISÉ
//           </div>

//           <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
//             <span className="block mb-1">Zone</span>
//             <span className="relative inline-block">
//               <span className={`relative z-10 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Sécurisée</span>
//               <span className={`absolute bottom-1 left-0 w-full h-2 ${isDarkMode ? 'bg-blue-900/60' : 'bg-blue-100'} -z-0`}></span>
//             </span>
//           </h1>

//           <p className={`text-sm md:text-base mb-6 max-w-lg leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} font-normal`}>
//             Vous tentez d'accéder à une zone sécurisée du système. Votre niveau d'autorisation ne vous permet pas de visualiser cette ressource.
//           </p>

//           {/* Boutons avec espacement ajouté */}
//           <div className="flex flex-col sm:flex-row gap-3 mb-8">
//             <Link
//               to="/auth/signin"
//               className={`flex-1 text-center px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 shadow-md hover:shadow-lg ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'}`}
//             >
//               Authentification requise
//             </Link>
//             <Link
//               to="/"
//               className={`flex-1 text-center px-6 py-2 rounded-lg font-medium transition-all duration-300 border ${isDarkMode ? 'border-blue-400/40 hover:border-blue-400/60 hover:bg-dark-tertiary text-blue-300' : 'border-blue-300 hover:border-blue-400 hover:bg-blue-50 text-blue-600'}`}
//             >
//               Retour à l'accueil
//             </Link>
//           </div>

//           {/* Aide contextuelle */}
//           <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-dark-tertiary border border-stroke-dark' : 'bg-white border border-gray-200'}`}>
//             <div className="flex items-start">
//               <div className={`p-1.5 rounded mr-2 ${isDarkMode ? 'bg-dark-secondary' : 'bg-blue-50'}`}>
//                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
//                 </svg>
//               </div>
//               <div>
//                 <h3 className={`font-medium text-sm ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Besoin d'accès ?</h3>
//                 <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
//                   Contactez <a href="mailto:support@ocha.org" className={`underline ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>support@ocha.org</a>
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Barre de bas de page */}
//       <div className={`absolute bottom-0 left-0 w-full h-1 ${isDarkMode ? 'bg-gradient-to-r from-blue-900 via-blue-600 to-blue-900' : 'bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200'}`}></div>
//     </div>
//   );
// };

// export default Unauthorized;
