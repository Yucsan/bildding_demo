import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Account from "./components/users/Account";
import Form from "./components/form/Form";
import ServicesPage from "./components/services/ServicesPage";
import ServiceResultsPage from "./components/services/ServicesResultsPage";
import BidderProfile from "./components/users/BidderProfile";
import ProjectDetails from "./components/projects/userDetailsComponents/ProjectDetails";
import BidderCost from "./components/users/BidderCost";
import BottomNav from "./components/BottomNav";
import BidderWaitingResponse from "./components/projects/bidderDetailComponents/bidderWaitingResponse";
import EditUserInfo from "./components/users/EditUserInfo";
import Box from "@mui/material/Box";
import "./language/i18n"; // ⚠️ Asegúrate de que esta línea exista
import ReviewPlatform from "./components/Reviews/ReviewPlatform";
import CompleteProjectPage from "./components/services/CompleteProjectPage";
import PrivacyPage from "./components/PrivacyPage";
import ReservationPendingPage from "./components/services/ReservationPendingPage";
import ResetPassword from "./components/login/ResetPassword";
import PasswordEmail from "./components/users/PasswordEmail";
import Checkout from "./components/projects/paymentComponents/Checkout";
import AboutPage from "./components/AboutPage";
import PaymentsScreen from "./components/users/PaymentsScreen";
import ReviewPage from "./components/Reviews/ReviewPage";
import BidderPaymentSetup from "./components/projects/bidderDetailComponents/BidderPaymentSetup";

import ContactWidget from "./components/ContactWidget";
import TermsPage from "./components/TermsPage"; // ajusta según estructura

import ProtectedRoute from "./components/ProtectedRoute";
import NotFound from "./components/NotFound";
import BidderEditServices from "./components/projects/bidderDetailComponents/BidderEditServices";

// Definición del tema personalizado para toda la aplicación
const theme = createTheme({
  // Configuración de la paleta de colores
  palette: {
    primary: {
      main: "#FF6600", // Color naranja corporativo
      dark: "#e65c00", // Variante oscura para hover
      light: "#ff8533", // Variante clara para estados activos
    },
    secondary: {
      main: "#003366", // Color azul corporativo
      dark: "#002952", // Variante oscura para hover
      light: "#004080", // Variante clara para estados activos
    },
    tertiary: {
      main: "#9e9e9e", // gris medio
      dark: "#7e7e7e", // gris más oscuro
      light: "#cfcfcf", // gris más claro
    },
    background: {
      default: "#FFFFFF", // Fondo blanco por defecto
    },
  },
  // Configuración de tipografía
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    h1: {
      fontFamily: '"Inter", sans-serif',
      fontWeight: 800, // Extra bold para títulos principales
    },
    h2: {
      fontFamily: '"Inter", sans-serif',
      fontWeight: 400, // Regular para subtítulos
    },
  },
  // Personalización de componentes MUI
  components: {
    // Personalización de las tarjetas
    MuiCard: {
      styleOverrides: {
        root: {
          transition: "transform 0.3s ease, box-shadow 0.3s ease",
          "&:hover": {
            transform: "translateY(-5px)", // Efecto de elevación
            boxShadow: "0 8px 20px rgba(0, 51, 102, 0.15)", // Sombra al hover
          },
        },
      },
    },
    // Personalización de botones
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "50px", // Botones redondeados
          textTransform: "none", // Sin transformación de texto
          fontSize: "1.1rem", // Tamaño de fuente más grande
          padding: "10px 24px",
        },
      },
    },
  },
});

// Componente principal de la aplicación
function App() {
  return (
    // ThemeProvider permite acceder al tema en toda la aplicación
    <ThemeProvider theme={theme}>
      {/* CssBaseline normaliza los estilos base */}
      <CssBaseline />
      <BrowserRouter>
        <ContactWidget />
        <Routes>
          {/* Rutas públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/register/client" element={<Form role="CLIENT" />} />
          <Route path="/register/bidder" element={<Form role="BIDDER" />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/about-page" element={<AboutPage />} />
          <Route path="/reviews" element={<ReviewPage />} />

          {/* Rutas protegidas */}
          {/* CLIENT */}
          <Route element={<ProtectedRoute allowedRoles={["CLIENT"]} />}>
            <Route path="/projects/:id" element={<ProjectDetails />} />
            <Route path="/services/results" element={<ServiceResultsPage />} />
            <Route path="/project/payment/:projectId" element={<Checkout />} />
            <Route
              path="/project/reservation/:projectId"
              element={<ReservationPendingPage />}
            />
            <Route
              path="/account/reviewplatform"
              element={<ReviewPlatform />}
            />
            <Route
              path="/project/summary/:projectId"
              element={<CompleteProjectPage />}
            />
          </Route>
          {/* BIDDER */}
          <Route element={<ProtectedRoute allowedRoles={["BIDDER"]} />}>
            <Route path="/bidder/me" element={<BidderProfile />} />
            <Route path="/bidder/cost" element={<BidderCost />} />
            <Route path="/bidder/editServices/:projectId/:bidderId" element={<BidderEditServices />} />
            <Route
              path="/bidder/waiting-response"
              element={<BidderWaitingResponse />}
            />

            <Route
              path="/bidder/waiting-response/:id"
              element={<BidderWaitingResponse />}
            />
          </Route>

          {/* COMUNES */}
          <Route
            element={<ProtectedRoute allowedRoles={["CLIENT", "BIDDER"]} />}
          >
            <Route path="/account" element={<Account />} />
            <Route path="/account/edit" element={<EditUserInfo />} />
            <Route path="/account/payments" element={<PaymentsScreen />} />
            <Route path="/bidder/:id" element={<BidderProfile />} />
            <Route
              path="/account/change-password-email"
              element={<PasswordEmail />}
            />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Box sx={{ display: { xs: "flex", sm: "none" } }}>
          <BottomNav />
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
