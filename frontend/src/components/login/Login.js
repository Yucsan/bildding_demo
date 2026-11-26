import React, {useState, useEffect} from "react";
import {API_URL} from "../../config"; // variable de entorno para la URL de la API
import {
  Dialog,
  DialogContent,
  Box,
  Typography,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  Link,
  IconButton,
  InputAdornment,
} from "@mui/material";
import {
  Lock as LockIcon,
  Close as CloseIcon,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";
import Slide from "@mui/material/Slide";
import ForgotPassword from "./ForgotPassword";
import {AuthContext} from "../../context/AuthContext";
import {useContext} from "react";
import {Alert} from "@mui/material";
import {useLocation, useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";

const initialFormState = {
  email: "",
  password: "",
  rememberMe: false,
};
function SlideTransition(props) {
  return <Slide {...props} direction="left" />;
}

const Login = ({open, onClose, role}) => {
  const [formData, setFormData] = useState(initialFormState);
  const [showPassword, setShowPassword] = useState(false);
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const {loginAuth} = useContext(AuthContext);
  const [authError, setAuthError] = useState("");
  const [redirectMessage, setRedirectMessage] = useState("");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const {t} = useTranslation();

  useEffect(() => {
    if (open) {
      const reason = sessionStorage.getItem("redirectReason");
      if (reason === "quote") {
        setRedirectMessage(t("login_redirect_quote"));
        sessionStorage.removeItem("redirectReason");
      } else {
        setRedirectMessage("");
      }
    }
  }, [open, t]);

  useEffect(() => {
    if (!open) {
      setFormData(initialFormState);
      setShowPassword(false);
    }
  }, [open]);

  const handleChange = (event) => {
    const {name, value, checked} = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "rememberMe" ? checked : value,
    }));
    setAuthError("");
  };

  const handleClickShowPassword = () => {
    setShowPassword((prev) => !prev);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const handleSubmit = async (event) => {
    console.log(formData);
    console.log("Role:", role);
    event.preventDefault();
    setAuthError("");
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role: role,
        }),
      });

      console.log("Response:", response);
      if (response.status === 401 || response.status === 403) {
        setAuthError(t("login_error_invalid"));
        return;
      }

      if (!response.ok) {
        setAuthError(t("login_error_server"));
        return;
      }

      const data = await response.json();

      localStorage.setItem("token", data.token);

      loginAuth(data.token, {
        ...data.user,
        email: formData.email,
      });
      const redirectPath = sessionStorage.getItem("postLoginRedirect");
      onClose();
      if (redirectPath) {
        sessionStorage.removeItem("postLoginRedirect");
        navigate(redirectPath);
      } else if (data.user?.role !== "CLIENT" && location.pathname === "/services") {
        navigate("/account");
      }
      setTimeout(() => {
        setOpenSnackbar(true);
      }, 500);
    } catch (error) {
      console.error("Error al iniciar sesión:", error.message);
    }
  };

  const handleClose = () => {
    setFormData(initialFormState);
    setShowPassword(false);
    onClose();
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md" 
        fullWidth
        PaperProps={{
          sx: {
            zIndex: 1600,
            position: "relative",
            borderRadius: 2,
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
            maxWidth: 540, 
            width: "100%",
            maxHeight: "95vh", 
          },
        }}
        sx={{
          zIndex: 1600,
          "& .MuiBackdrop-root": {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            zIndex: 1599,
          },
        }}
      >
        <DialogContent sx={{p: 0}}>
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              p: 4,
            }}
          >
            {/* Botón de cerrar */}
            <IconButton
              onClick={handleClose}
              sx={{
                position: "absolute",
                right: 8,
                top: 8,
                color: "text.secondary",
                "&:hover": {
                  bgcolor: "rgba(0,0,0,0.04)",
                },
              }}
            >
              <CloseIcon />
            </IconButton>

            {/* Icono y título */}
            <Box
              sx={{
                width: 70,
                height: 70,
                borderRadius: "50%",
                bgcolor: "primary.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 2,
                transition: "transform 0.2s ease",
                "&:hover": {
                  transform: "scale(1.05)",
                },
              }}
            >
              <LockIcon sx={{fontSize: 36, color: "white"}} />
            </Box>

            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 700,
                color: "secondary.main",
                mb: 4,
              }}
            >
              {t("login_title")}
            </Typography>
            <Box
              sx={{
                backgroundColor: role === "CLIENT" ? "#e3f2fd" : "#fff3e0",
                color: role === "CLIENT" ? "#1565c0" : "#ef6c00",
                px: 2,
                py: 0.5,
                borderRadius: 2,
                fontWeight: 600,
                fontSize: "0.9rem",
                mb: 3,
              }}
            >
              {role === "CLIENT"
                ? "Acceso de Clientes"
                : "Acceso de Bidders"}
            </Box>

            {redirectMessage && (
              <Alert severity="info" sx={{mb: 2}}>
                {redirectMessage}
              </Alert>
            )}
            {/* Campos del formulario */}
            <Box sx={{width: "100%", maxWidth: 400}}>
              <TextField
                fullWidth
                label={t("login_email")}
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                variant="outlined"
                margin="normal"
                required
                autoComplete="email"
                sx={{mb: 2}}
              />

              <TextField
                fullWidth
                label={t("login_password")}
                name="password"
                type={showPassword ? "text" : "password"}
                value={formData.password}
                onChange={handleChange}
                variant="outlined"
                margin="normal"
                required
                autoComplete="current-password"
                sx={{mb: 2}}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                        sx={{
                          color: "text.secondary",
                          "&:hover": {
                            bgcolor: "rgba(0,0,0,0.04)",
                          },
                        }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleChange}
                      color="primary"
                    />
                  }
                  label={t("login_remember")}
                />
                <Link
                  component="button"
                  type="button"
                  onClick={() => setForgotPasswordOpen(true)}
                  sx={{color: "primary.main"}}
                >
                  {t("login_forgot")}
                </Link>
              </Box>

              <Button
                fullWidth
                type="submit"
                variant="contained"
                sx={{
                  bgcolor: "secondary.main",
                  color: "white",
                  py: 1.5,
                  fontSize: "1.1rem",
                  "&:hover": {
                    bgcolor: "secondary.dark",
                  },
                  mb: 2,
                }}
              >
                {t("login_button")}
              </Button>
              {authError && (
                <Typography
                  variant="body2"
                  color="error"
                  backgroundColor="rgba(255, 0, 0, 0.1)"
                  sx={{mb: 1, textAlign: "center"}}
                >
                  {authError}
                </Typography>
              )}

              <Box sx={{textAlign: "center", mt: 2}}>
                <Typography variant="body2" sx={{color: "text.secondary"}}>
                  {t("login_noAccount")}{" "}
                  <Link
                    href={`/register/${role}?redirect=services`}
                    sx={{
                      color: "primary.main",
                      textDecoration: "none",
                      "&:hover": {
                        textDecoration: "underline",
                        color: "primary.dark",
                      },
                    }}
                  >
                    {t("login_registerHere")}
                  </Link>
                </Typography>
              </Box>
            </Box>

            {/* Copyright */}
            <Typography
              variant="body2"
              sx={{color: "text.secondary", mt: 4, textAlign: "center"}}
            >
              {t("login_copy", {year: new Date().getFullYear()})}
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
      {/* Modal de recuperación de contraseña */}
      <ForgotPassword
        open={forgotPasswordOpen}
        handleClose={() => setForgotPasswordOpen(false)}
        role={role}
      />
      <Snackbar
        open={openSnackbar}
        onClose={() => setOpenSnackbar(false)}
        autoHideDuration={3000}
        anchorOrigin={{vertical: "bottom", horizontal: "right"}}
        TransitionComponent={SlideTransition}
      >
        <MuiAlert
          onClose={() => setOpenSnackbar(false)}
          severity="success"
          variant="filled"
          sx={{
            width: "100%",
            borderRadius: 2,
            boxShadow: "0 6px 12px rgba(0,0,0,0.15)",
          }}
        >
          {t("login_success") || "Se ha iniciado sesión correctamente"}
        </MuiAlert>
      </Snackbar>
    </>
  );
};

export default Login;
