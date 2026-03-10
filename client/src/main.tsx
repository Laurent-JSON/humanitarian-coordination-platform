import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import './assets/styles/globals.css';
import "@fontsource/inter";
import App from "./App.tsx";
import StoreProvider from "./redux";
import { ToastProvider } from "./components/common/toast"; // ton toast custom
import { AuthProvider } from "./providers/AuthProvider";
import DarkModeInitializer from "./providers/DarkModeInitializer";

//  Toastify
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

//  Hot Toast
import { Toaster as HotToaster } from "react-hot-toast";

document.documentElement.lang = "en";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StoreProvider>
      <DarkModeInitializer />
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/*" element={<App />} />
            </Routes>
          </BrowserRouter>

          {/*  React Toastify */}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme={document.documentElement.classList.contains("dark") ? "dark" : "light"} // thème dynamique
          />

          {/*  React Hot Toast */}
          <HotToaster
            position="bottom-center"
            reverseOrder={false}
            toastOptions={{
              duration: 5000,
              style: {
                background: document.documentElement.classList.contains("dark")
                  ? "#1f2937" // gray-800 pour dark
                  : "#fff",
                color: document.documentElement.classList.contains("dark")
                  ? "#f9fafb" // gray-50 pour dark
                  : "#111827", // gray-900
              },
            }}
          />
        </AuthProvider>
      </ToastProvider>
    </StoreProvider>
  </StrictMode>
);
