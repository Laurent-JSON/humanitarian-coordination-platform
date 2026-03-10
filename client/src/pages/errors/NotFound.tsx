import { Link } from "react-router-dom";
import { useAppSelector } from "../../redux";
import svg404 from "../../assets/images/404.svg"; // Assurez-vous d'avoir ce SVG en haute résolution

const NotFound = () => {
  const isDarkMode = useAppSelector(state => state.global.isDarkMode);
  const ochaBlue = '#009BDB'; // Couleur bleue OCHA
  const ochaDarkBlue = '#006F9E';
  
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
        {/* Partie illustration - Taille augmentée */}
        <div className="w-full lg:w-1/2 relative mb-8 lg:mb-0 px-4">
          <div className="relative max-w-2xl mx-auto"> {/* Augmentation de max-w-lg à max-w-2xl */}
            <img 
              src={svg404} 
              alt="404 Not Found" 
              className="w-full h-auto z-10 relative transform transition-all duration-700 hover:scale-[1.02]"
              style={{ minHeight: '500px' }} /* Assurance d'une hauteur minimale */
            />
            {/* Cadre adapté */}
            <div className={`absolute -inset-6 rounded-2xl ${isDarkMode ? 'bg-dark-tertiary/80 border border-stroke-dark' : 'bg-white/80 border border-gray-200'} shadow-xl backdrop-blur-sm`}></div>
            
            {/* Badges GIS */}
            <div className={`absolute -top-4 -right-4 px-4 py-2 rounded-full font-bold text-xs ${isDarkMode ? 'bg-blue-800 text-blue-100' : 'bg-blue-100 text-blue-800'}`}>
              NOT FOUND
            </div>
          </div>
        </div>

        {/* Partie texte */}
        <div className="w-full lg:w-1/2 lg:pl-12 px-4 py-8">
          <div className={`inline-block px-4 py-1 rounded-full mb-6 text-xs tracking-wider font-medium ${isDarkMode ? 'bg-dark-tertiary text-blue-300' : 'bg-blue-100 text-blue-600'}`}>
            ERREUR 404 • PAGE INTROUVABLE
          </div>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
            <span className="block mb-2">Ressource</span>
            <span className="relative inline-block">
              <span className={`relative z-10 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Manquante</span>
              <span className={`absolute bottom-1 left-0 w-full h-2 ${isDarkMode ? 'bg-blue-900/60' : 'bg-blue-100'} -z-0`}></span>
            </span>
          </h1>

          <p className={`text-base md:text-lg mb-8 max-w-lg leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} font-normal`}>
            La page que vous recherchez n'existe pas ou a été déplacée.
            <br /><br />
            Vérifiez l'URL ou utilisez notre système de navigation pour trouver ce que vous cherchez.
          </p>

          {/* Boutons avec espacement */}
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Link
              to="/"
              className={`flex-1 text-center px-8 py-3 rounded-lg font-semibold transition-all duration-300 shadow-md hover:shadow-lg ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-500 hover:bg-blue-600 text-white'}`}
              style={{ backgroundColor: isDarkMode ? ochaDarkBlue : ochaBlue }}
            >
              Retour à l'accueil
            </Link>
            <Link
              to="/contact"
              className={`flex-1 text-center px-8 py-3 rounded-lg font-medium transition-all duration-300 border ${isDarkMode ? 'border-blue-400/40 hover:border-blue-400/60 hover:bg-dark-tertiary text-blue-300' : 'border-blue-300 hover:border-blue-400 hover:bg-blue-50 text-blue-600'}`}
            >
              Contact Support
            </Link>
          </div>

          {/* Aide contextuelle enrichie */}
          <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-dark-tertiary border border-stroke-dark' : 'bg-white border border-gray-200'}`}>
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-lg ${isDarkMode ? 'bg-dark-secondary' : 'bg-blue-50'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 className={`font-semibold mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>Vous êtes perdu ?</h3>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Consultez notre <Link to="/help" className={`underline ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>centre d'aide</Link> ou <br />
                  contactez-nous à <a href="mailto:webmaster@ocha.org" className={`underline ${isDarkMode ? 'text-blue-300' : 'text-blue-600'}`}>webmaster@ocha.org</a>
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

export default NotFound;