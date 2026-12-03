import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { CartProvider } from "./context/CartContext.jsx";
import { LanguageProvider } from "./context/LanguageContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { StorefrontSettingsProvider } from "./context/StorefrontSettingsContext.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <StorefrontSettingsProvider>
          <AuthProvider>
            <LanguageProvider>
              <CartProvider><App/></CartProvider>
            </LanguageProvider>
          </AuthProvider>
        </StorefrontSettingsProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
