import React, { useState, useEffect, useContext } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Container,
  IconButton,
  Button,
  Menu,
  MenuItem,
} from "@mui/material";
import { AccountCircle, Menu as MenuIcon } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTheme, useMediaQuery } from "@mui/material";
import { AuthContext } from "../context/AuthContext";
import Login from "./login/Login";
import { useLocation } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LanguageSwitcher from "./LanguageSwitcher";
import { useTranslation } from "react-i18next";

function HideOnScroll({ hasBanner = true, onMenuClick }) {
  const navigate = useNavigate();
  const [bannerVisible, setBannerVisible] = useState(true);
  const { auth, logoutAuth } = useContext(AuthContext);
  const user = auth.user;
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [anchorElAnon, setAnchorElAnon] = useState(null);
  const [loginRole, setLoginRole] = useState("CLIENT");
  const isMenuOpen = Boolean(anchorEl);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const isBackArrowVisible = !(
    location.pathname === "/" ||
    /^\/project\/reservation\/\d+$/.test(location.pathname)
  );

  const { t } = useTranslation();

  /*
  useEffect(() => {
    // Si hay usuario logueado, ocultamos el banner
    if (auth.user) {
      setBannerVisible(false);
    }
    const handleBannerClosed = () => {
      setBannerVisible(false);
    };
  
    window.addEventListener("bannerClosed", handleBannerClosed);
    return () => {
      window.removeEventListener("bannerClosed", handleBannerClosed);
    };
  }, [auth.user]); // <- importante: dependemos de auth.user
*/


  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const shouldOpenLogin = params.get("login") === "true";
    const roleParam = params.get("role");

    if (shouldOpenLogin) {
      if (roleParam === "BIDDER" || roleParam === "CLIENT") {
        setLoginRole(roleParam); // 👈 Asegura el rol correcto antes de abrir el login
      }

      setIsLoginOpen(true); // 👈 Luego se abre el login

      // Limpiar la URL
      navigate(location.pathname, { replace: true });
    }
  }, []);


  const handleAccountClick = (event) => {
    if (user) {
      setAnchorEl(event.currentTarget);
    } else {
      setAnchorElAnon(event.currentTarget);
    }
  };

  const openAnonLogin = (role) => {
    setAnchorElAnon(null);
    setLoginRole(role);
    setIsLoginOpen(true);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logoutAuth();
    sessionStorage.clear();
    handleMenuClose();
    setTimeout(() => navigate("/", { replace: true }), 0);
  };


  const handleAccount = () => {
    handleMenuClose();
    navigate("/account");
  };

  return (
    <>
      <AppBar
        position="fixed"
        sx={{
          zIndex: (theme) => theme.zIndex.drawer + 1,
          bgcolor: "white",
          color: "text.primary",
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
          top: hasBanner ? "45px" : 0,
          transition: "top 0.3s ease",
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ px: 2, position: "relative" }}>
            {/* IZQUIERDA: Flecha + Logo + Menú hamburguesa en móvil*/}
            <Box sx={{ display: "flex", alignItems: "center" }}>
              {isBackArrowVisible && !isMobile && (
                <IconButton
                  edge="start"
                  color="primary"
                  onClick={() => navigate(-1)}
                  sx={{ mr: 1 }}
                >
                  <ArrowBackIcon />
                </IconButton>
              )}

              {isMobile && location.pathname === "/services" && (
                <IconButton
                  edge="end"
                  color="inherit"
                  aria-label="menu"
                  onClick={onMenuClick}
                  sx={{
                    ml: 1,
                    mr: 2,
                    display: { xs: "block", l: "none" },
                  }}
                >
                  <MenuIcon />
                </IconButton>
              )}

              <Box
                component="img"
                src={require("../assets/logoWeb.png")}
                alt="Logo"
                width="150px"
                onClick={() => navigate("/")}
                sx={{ cursor: "pointer" }}
              />
            </Box>

            {/* CENTRO: Menú navegación */}
            <Box
              sx={{
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                gap: 2,
              }}
            >
              {user && user.role === "CLIENT" && (
                <Button
                  color="inherit"
                  sx={{
                    fontWeight: 500,
                    fontSize: "1rem",
                    color: "text.primary",
                    "&:hover": { color: "primary.main" },
                  }}
                  onClick={() => navigate("/services")}
                >
                  {t("toolBar_Services")}
                </Button>
              )}
              <Button
                color="inherit"
                sx={{
                  fontWeight: 500,
                  fontSize: "1rem",
                  color: "text.primary",
                  "&:hover": { color: "primary.main" },
                }}
                onClick={() => navigate("/about-page")}
              >
                {t("toolBar_About_us")}
              </Button>
            </Box>

            {/* DERECHA: Icono de usuario */}
            <Box
              sx={{ display: "flex", alignItems: "center", marginLeft: "auto" }}
            >
              <IconButton
                color="primary"
                onClick={handleAccountClick}
                sx={{
                  border: "1px solid",
                  borderColor: "primary.main",
                }}
              >
                <AccountCircle />
              </IconButton>

              <LanguageSwitcher />

              <Menu
                anchorEl={anchorEl}
                open={isMenuOpen}
                onClose={handleMenuClose}
                PaperProps={{
                  sx: {
                    mt: 1,
                    boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                    borderRadius: 2,
                    minWidth: 160,
                  },
                }}
              >
                <MenuItem
                  onClick={handleAccount}
                  sx={{
                    px: 2,
                    py: 1.5,
                    fontWeight: 500,
                    fontSize: "0.95rem",
                    "&:hover": {
                      bgcolor: "primary.main",
                      color: "white",
                      transition: "all 0.3s ease",
                    },
                  }}
                >
                  Mi cuenta
                </MenuItem>
                <MenuItem
                  onClick={handleLogout}
                  sx={{
                    px: 2,
                    py: 1.5,
                    fontWeight: 500,
                    fontSize: "0.95rem",
                    "&:hover": {
                      bgcolor: "primary.main",
                      color: "white",
                      transition: "all 0.3s ease",
                    },
                  }}
                >
                  Cerrar sesión
                </MenuItem>
              </Menu>
              <Menu
                anchorEl={anchorElAnon}
                open={Boolean(anchorElAnon)}
                onClose={() => setAnchorElAnon(null)}
                PaperProps={{
                  sx: {
                    mt: 1,
                    minWidth: 190,
                    borderRadius: 2,
                    boxShadow: "0 4px 12px rgba(0,0,0,.15)",
                  },
                }}
              >
                <MenuItem onClick={() => openAnonLogin("CLIENT")}>
                  Acceso clientes
                </MenuItem>

                <MenuItem onClick={() => openAnonLogin("BIDDER")}>
                  Acceso bidders
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Login
        open={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        role={loginRole}
      />
    </>
  );
}

export default HideOnScroll;
