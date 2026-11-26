import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect, useContext } from "react";
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  styled,
  Button,
} from "@mui/material";
import { VerifiedUser, Speed, Security } from "@mui/icons-material";
import Footer from "./Footer";
import Cookies from "js-cookie";
import BannerRegistro from "./BannerRegistro";
import HideOnScroll from "./Toolbar";
import CitySearch from "./CitySearch";
import CookieRulesDialog from "./cookies/CookieRulesDialog";
import { AuthContext } from "../context/AuthContext";
import "../assets/css/BotonHome.css";
import ReviewSlider from "../components/Reviews/ReviewSlider";
import { useTranslation } from "react-i18next";
import { t } from "i18next";


const HeroHeader = styled(Box)(({ theme }) => ({
  position: "relative",
  height: "70vh",
  minHeight: "500px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "visible",
  marginTop: "109px",
  [theme.breakpoints.down("sm")]: {
    height: "65vh",
    marginTop: "99px",
  },
}));

const VideoBackground = styled("video")({
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  objectFit: "cover",
  zIndex: 1,
});

const Overlay = styled(Box)({
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background: "linear-gradient(rgba(0, 51, 102, 0.25), rgba(0, 51, 102, 0.7))",
  zIndex: 2,
});

const HeaderContent = styled(Box)(({ theme }) => ({
  width: "100%",
  maxWidth: "1200px",
  margin: "0 auto",
  padding: theme.spacing(2),
  textAlign: "center",
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 3,
}));

function Home() {
  const { t } = useTranslation();

  const companyValues = [
    {
      id: 1,
      title: t("home_value_trust"),
      description: t("home_value_trust_desc"),
      icon: <VerifiedUser sx={{ fontSize: 48, color: "#FF6600" }} />,
    },
    {
      id: 2,
      title: t("home_value_easy"),
      description: t("home_value_easy_desc"),
      icon: <Speed sx={{ fontSize: 48, color: "#FF6600" }} />,
    },
    {
      id: 3,
      title: t("home_value_safe"),
      description: t("home_value_safe_desc"),
      icon: <Security sx={{ fontSize: 48, color: "#FF6600" }} />,
    },
  ];

  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const [openCookieDialog, setOpenCookieDialog] = useState(false);
  const { auth } = useContext(AuthContext);
  const user = auth.user;
  const [bannerVisible, setBannerVisible] = useState(!user);


  useEffect(() => {
    setBannerVisible(!auth.user);
  }, [auth.user]);


  useEffect(() => {
    // Verifica si el usuario ya aceptó las cookies
    const cookieConsent = Cookies.get("cookieConsent");
    if (!cookieConsent) {
      setShowCookieBanner(true);
    }
  }, []);

  useEffect(() => {
    const handleBannerClosed = () => {
      setBannerVisible(false);
    };

    window.addEventListener("bannerClosed", handleBannerClosed);
    return () => window.removeEventListener("bannerClosed", handleBannerClosed);
  }, []);

  const handleAcceptCookies = () => {
    Cookies.set("cookieConsent", "true", { expires: 365 }); // Expira en 1 año
    setShowCookieBanner(false);
  };

  const formatDescription = (desc) => {
    const parts = desc
      .split('.')
      .map(s => s.trim())
      .filter(Boolean);

    if (parts.length > 1) {
      parts[1] = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
    }

    return parts.join('\n');
  };

  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#FFFFFF",
      }}
    >
      {bannerVisible && <BannerRegistro />}
      {/* Toolbar añadido */}
      <HideOnScroll hasBanner={bannerVisible} />
      {/* Hero Header Section */}

      <HeroHeader sx={{ mt: 0, pt: "45px" }}>
        {/* Video de fondo */}
        <VideoBackground
          autoPlay
          loop
          muted
          playsInline
          src="/videos/fondo.mp4"
          type="video/mp4"
        />

        {/* Capa de gradiente */}
        <Overlay />

        {/* Contenido encima del video */}
        <HeaderContent>
          <Box
            sx={{
              position: "absolute",
              top: 20,
              right: 20,
              marginTop: 4.5,
              zIndex: 100,
            }}
          ></Box>

          <Box
            sx={{
              maxWidth: "800px",
              mx: "auto",
              mb: 6,
            }}
          >
            <Box
              component="img"
              src={require("../assets/letrasSloganBlanco.png")}
              alt="Logo"
              width="350px"
              sx={{ mb: 4 }}
            />
            {/* Botón animado directo aquí */}
            <div className="data-container">
              <button className="btn" //onClick={() => navigate("/services")}
              >
                {t("home_button_decide")}
              </button>
            </div>
          </Box>
        </HeaderContent>
      </HeroHeader>

      {/* Sección de Valores */}
      <Box
        sx={{
          py: { xs: 6, md: 10 },
          bgcolor: "#F5F5F5",
          position: "relative",
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h2"
            component="h2"
            sx={{
              color: "#003366",
              textAlign: "center",
              mb: { xs: 5, md: 8 },
              fontSize: { xs: "2rem", md: "2.5rem" },
              fontWeight: 700,
            }}
          >
            {t("home_why_bildding")}
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(3, 1fr)",
              },
              gap: 4,
              position: "relative",
              zIndex: 1,
            }}
          >
            {companyValues.map((value) => (
              <Card
                key={value.id}
                elevation={0}
                sx={{
                  bgcolor: "#FFFFFF",
                  borderRadius: 3,
                  border: "1px solid #DDD",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
                  transition: "all 0.3s ease",
                  overflow: "visible",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: "0 16px 40px rgba(0,0,0,0.12)",
                    border: "1px solid #FF6600",
                    "& .icon-container": {
                      transform: "scale(1.08)",
                      bgcolor: "#FF6600",
                      "& svg": {
                        color: "#FFFFFF",
                      },
                    },
                  },
                }}
              >
                <CardContent
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    textAlign: "center",
                    p: { xs: 3, md: 4 },
                    "&:last-child": { pb: { xs: 3, md: 4 } },
                  }}
                >
                  <Box
                    className="icon-container"
                    sx={{
                      width: 88,
                      height: 88,
                      borderRadius: "50%",
                      bgcolor: "rgba(255,102,0,0.1)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 3,
                      transition: "all 0.4s ease",
                      boxShadow: "0 4px 12px rgba(255,102,0,0.15)",
                      "& svg": {
                        transition: "all 0.4s ease",
                      },
                    }}
                  >
                    {React.cloneElement(value.icon, {
                      sx: {
                        fontSize: 44,
                        color: "#FF6600",
                      },
                    })}
                  </Box>

                  <Typography
                    variant="h5"
                    component="h3"
                    sx={{
                      color: "#000000",
                      fontWeight: 600,
                      mb: 2,
                      fontSize: "1.4rem",
                      letterSpacing: "-0.5px",
                    }}
                  >
                    {value.title}
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      color: "grey.700",
                      lineHeight: 1.7,
                      fontSize: "1rem",
                      maxWidth: "280px",
                      mx: "auto",
                      whiteSpace: "pre-line"
                    }}
                  >
                    {formatDescription(value.description)}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>
      {showCookieBanner && (
        <Box
          sx={{
            position: "fixed",
            bottom: 0,
            width: "100%",
            bgcolor: "rgba(0, 0, 0, 0.8)",
            color: "white",
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            zIndex: 10,
          }}
        >
          <Typography variant="body1">
            {t("home_cookies_text")}{" "}
            <span
              onClick={() => setOpenCookieDialog(true)}
              style={{
                color: "#FF6600",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              {t("home_cookies_policy")}
            </span>
            .
          </Typography>
          <Button
            variant="contained"
            color="primary"
            onClick={handleAcceptCookies}
          >
            {t("home_cookies_accept")}
          </Button>
        </Box>
      )}

      <CookieRulesDialog
        open={openCookieDialog}
        onClose={() => setOpenCookieDialog(false)}
      />
      {/* Slider de Reseñas */}
      <Box sx={{ px: 2 }}>
        <ReviewSlider />
      </Box>

      <Footer />
    </Box>
  );
}

export default Home;
