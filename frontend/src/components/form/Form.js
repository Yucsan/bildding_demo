import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../../config";
import {
  Box,
  Container,
  Paper,
  Typography,
  RadioGroup,
  Radio,
  FormControlLabel,
  TextField,
  Button,
  Stack,
  FormLabel,
  Divider,
  Modal,
  IconButton,
  InputAdornment,
} from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import HideOnScroll from "../Toolbar";
import {
  isValidEmail,
  isValidPassword,
  isValidPhone,
} from "../../utils/validators";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import { AuthContext } from "../../context/AuthContext";
import { useTranslation } from "react-i18next";
import { validateDocumento } from "./../../utils/validators";

const Form = ({ role }) => {
  const { t } = useTranslation();
  const [tipoPersona, setTipoPersona] = useState("autonomo");
  const [submitted, setSubmitted] = useState(false);
  const { loginAuth } = useContext(AuthContext);
  const redirectParam = new URLSearchParams(window.location.search).get(
    "redirect"
  )
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    nif: "",
    email: "",
    password: "",
    phoneNumber: "",
    address: "",
    postalCode: "",
    city: "",
    country: "",
    location: "",
    companyName: "",
  });

  const [errors, setErrors] = useState({
    name: "",
    surname: "",
    companyName: "",
    email: "",
    phoneNumber: "",
    nif: "",
    password: "",
    address: "",
    postalCode: "",
    city: "",
    country: "",
    location: "",
  });

  const validateField = (name, value, tipo = tipoPersona) => {
    let error = "";
    if (name === "email" && !isValidEmail(value)) {
      error = t("form_error_email");
    }
    if (name === "phoneNumber" && !isValidPhone(value.replace(/\s+/g, ""))) {
      error = t("form_error_phone");
    }
    if (name === 'nif') {
      // Solo CLIENT + empresa permite DNI/CIF mixto
      const allowMixed = role === 'CLIENT' && tipoPersona === 'empresa';
      return validateDocumento(value, tipoPersona, allowMixed);
    }
    if (name === "password" && !isValidPassword(value)) {
      error = t("form_error_password");
    }
    return error;
  };

  const validateForm = () => {
    const requiredFields = [
      "name",
      "surname",
      "nif",
      "email",
      "password",
      "phoneNumber",
      "address",
      "postalCode",
      "city",
      "country",
      "location",
    ];
    for (let field of requiredFields) {
      if (!formData[field] || formData[field].trim() === "") {
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);

    if (
      !validateForm() ||
      validateField("name", formData.name) ||
      validateField("email", formData.email) ||
      validateField("phoneNumber", formData.phoneNumber) ||
      validateField("nif", formData.nif) ||
      validateField("password", formData.password)
    ) {
      return;
    }

    const cleanPhone = formData.phoneNumber.replace(/\D/g, "");

    const userToSend = {
      username: formData.email,
      name: formData.name,
      surname: formData.surname,
      nif: formData.nif,
      tipoPersona: tipoPersona,
      companyName: tipoPersona === "empresa" ? formData.companyName : null,
      email: formData.email,
      password: formData.password,
      phoneNumber: cleanPhone,
      address: formData.address,
      postalCode: formData.postalCode,
      location: formData.location,
      city: formData.city,
      country: formData.country,
      description: "",
      role,
      verified: false,
    };

    console.log("Enviando a backend:", JSON.stringify(userToSend, null, 2));

    try {
      const response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userToSend),
      });

      if (response.ok) {
        const data = await response.json();
        console.log("Usuario creado:", data);

        //loginAuth(data.token, data.user); Se queda logueado cuando se registra

        setOpenSuccess(true);
      } else if (response.status === 400) {
        const data = await response.json();
        const errList = Array.isArray(data.errors)
          ? data.errors
          : data.message
            ? data.message.split(";").map((s) => s.trim())
            : ["Error desconocido"];

        setErrors(prev => {
          const clean = { ...prev, email: "", nif: "" };
          const tipo = tipoPersona;

          errList.forEach(err => {
            const lower = err.toLowerCase();
            if (lower.includes("email")) {
              clean.email = err;
            }
            if (lower.includes("nif") || lower.includes("dni")) {
              if (lower.includes("exists") || lower.includes("ya existe")) {
                clean.nif = "El DNI/CIF ya existe";
              } else {
                clean.nif = validateField("nif", formData.nif, tipo)
                  || (tipo === "particular"
                    ? t("form_error_dni")
                    : t("form_error_cif"));
              }
            }
          });

          return clean;
        });
      }

    } catch (error) {
      console.error("Error al conectar con la API", error);
    }
  };

  const handleSuccessClose = () => {
    setOpenSuccess(false);

    setOpenSuccess(false);
    navigate("/?login=true"); // Redirige al home con un query param

    /*if (redirectParam === "services") {
      navigate("/services");
    } else {
      navigate("/account");
    }*/
  };

  const handleTipoPersonaChange = e => {
    const newTipo = e.target.value;
    setTipoPersona(newTipo);

    // Revalidar solo el campo 'nif' con el nuevo tipo
    const nifError = validateField('nif', formData.nif, newTipo);
    setErrors(prev => ({ ...prev, nif: nifError }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({
      ...prev,
      [name]: validateField(name, value),
    }));
  };
  const [openSuccess, setOpenSuccess] = useState(false);
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const handleTogglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <>
      <HideOnScroll hasBanner={false} />
      <Box
        sx={{
          background: "linear-gradient(to right, #f0f0f0, #fdfdfd)",
          minHeight: "100vh",
          py: 10,
          backgroundImage: `url(${process.env.PUBLIC_URL + "/fondoformu4.jpg"
            })`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Container sx={{ maxWidth: "900px !important" }}>
          <Paper
            elevation={4}
            sx={{
              p: 4,
              borderRadius: 4,
              backgroundColor: "rgba(255, 255, 255, 0.8)",
              border: "1px solid #e0e0e0",
              boxShadow: "0 8px 24px rgba(0,0,0,0.05)",
              backdropFilter: "blur(6px)",
            }}
          >
            {/* Icono o encabezado visual */}
            <Typography variant="h4" color="primary" gutterBottom>
              {role === "CLIENT"
                ? t("form_createAccount_client")
                : role === "BIDDER"
                  ? t("form_createAccount_bidder")
                  : t("form_createAccount_default")}
            </Typography>

            <form onSubmit={handleSubmit}>
              <Stack spacing={3} mt={3}>
                {/* Tipo de persona */}
                <Box>
                  <FormLabel component="legend" sx={{ mb: 1 }}>
                    {role === "CLIENT" ? t("form_personType_client_label") : t("form_personType_label")}
                  </FormLabel>
                  <RadioGroup
                    row
                    value={tipoPersona}
                    onChange={handleTipoPersonaChange}
                  >
                    <FormControlLabel
                      value="autonomo"
                      control={<Radio color="primary" />}
                      label={role === "CLIENT"
                        ? t("form_personType_client_particular")
                        : t("form_personType_autonomo")}
                    />
                    <FormControlLabel
                      value="empresa"
                      control={<Radio color="primary" />}
                      label={role === "CLIENT"
                        ? t("form_personType_client_prof")
                        : t("form_personType_empresa")}
                    />
                  </RadioGroup>
                </Box>

                {/* Empresa */}
                {tipoPersona === "empresa" && (
                  <TextField
                    fullWidth
                    label={t("form_label_companyName")}
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.companyName.trim() ||
                        Boolean(
                          validateField("companyName", formData.companyName)
                        ))
                    }
                    helperText={
                      submitted &&
                      (!formData.companyName.trim()
                        ? t("form_error_required")
                        : validateField("companyName", formData.companyName))
                    }
                  />
                )}

                <Divider />

                {/* Nombre y Apellido */}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    label={t("form_label_name")}
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.name.trim() ||
                        Boolean(validateField("name", formData.name)))
                    }
                    helperText={
                      submitted &&
                      (!formData.name.trim()
                        ? "Campo obligatorio"
                        : validateField("name", formData.name))
                    }
                  />
                  <TextField
                    fullWidth
                    label={t("form_label_surname")}
                    name="surname"
                    value={formData.surname}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.surname.trim() ||
                        Boolean(validateField("surname", formData.surname)))
                    }
                    helperText={
                      submitted &&
                      (!formData.surname.trim()
                        ? "Campo obligatorio"
                        : validateField("surname", formData.surname))
                    }
                  />
                </Stack>

                {/* NIF y contraseña */}
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    placeholder={
                      role === "CLIENT" && tipoPersona === "empresa"
                        ? t("form_placeholder_dni_cif")
                        : tipoPersona === "autonomo"
                          ? t("form_placeholder_dni")
                          : t("form_placeholder_cif")
                    }
                    label={
                      role === "CLIENT" && tipoPersona === "empresa"
                        ? t("form_label_dni_cif")
                        : tipoPersona === "autonomo"
                          ? t("form_label_dni")
                          : t("form_label_cif")
                    }
                    name="nif"
                    value={formData.nif}
                    onChange={handleChange}
                    error={
                      Boolean(errors.nif) || (submitted && !formData.nif.trim())
                    }
                    helperText={
                      errors.nif
                        ? errors.nif
                        : submitted && !formData.nif.trim()
                          ? "Campo obligatorio"
                          : ""
                    }
                  />
                  <TextField
                    fullWidth
                    label={t("form_label_password")}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    error={
                      Boolean(errors.password) ||
                      (submitted && !formData.password.trim())
                    }
                    helperText={
                      errors.password
                        ? errors.password
                        : submitted && !formData.password.trim()
                          ? "Campo obligatorio"
                          : ""
                    }
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={handleTogglePasswordVisibility}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Stack>

                <Divider />

                {/* Contacto */}
                <TextField
                  fullWidth
                  label={t("form_label_email")}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  error={
                    Boolean(errors.email) ||
                    (submitted && !formData.email.trim())
                  }
                  helperText={
                    errors.email
                      ? errors.email
                      : submitted && !formData.email.trim()
                        ? "Campo obligatorio"
                        : ""
                  }
                />
                <TextField
                  fullWidth
                  label={t("form_label_phone")}
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  error={
                    Boolean(errors.phoneNumber) ||
                    (submitted && !formData.phoneNumber.trim())
                  }
                  helperText={
                    errors.phoneNumber
                      ? errors.phoneNumber
                      : submitted && !formData.phoneNumber.trim()
                        ? "Campo obligatorio"
                        : ""
                  }
                />
                <TextField
                  fullWidth
                  label={t("form_label_address")}
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  error={
                    submitted &&
                    (!formData.address.trim() ||
                      Boolean(validateField("address", formData.address)))
                  }
                  helperText={
                    submitted &&
                    (!formData.address.trim()
                      ? "Campo obligatorio"
                      : validateField("address", formData.address))
                  }
                />
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    label={t("form_label_postalCode")}
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.postalCode.trim() ||
                        Boolean(
                          validateField("postalCode", formData.postalCode)
                        ))
                    }
                    helperText={
                      submitted &&
                      (!formData.postalCode.trim()
                        ? "Campo obligatorio"
                        : validateField("postalCode", formData.postalCode))
                    }
                  />
                  <TextField
                    fullWidth
                    label={t("form_label_city")}
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.city.trim() ||
                        Boolean(validateField("city", formData.city)))
                    }
                    helperText={
                      submitted &&
                      (!formData.city.trim()
                        ? "Campo obligatorio"
                        : validateField("city", formData.city))
                    }
                  />
                </Stack>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    fullWidth
                    label={t("form_label_location")}
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.location.trim() ||
                        Boolean(validateField("location", formData.location)))
                    }
                    helperText={
                      submitted &&
                      (!formData.location.trim()
                        ? "Campo obligatorio"
                        : validateField("name", formData.location))
                    }
                  />
                  <TextField
                    fullWidth
                    label={t("form_label_country")}
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    error={
                      submitted &&
                      (!formData.country.trim() ||
                        Boolean(validateField("country", formData.country)))
                    }
                    helperText={
                      submitted &&
                      (!formData.country.trim()
                        ? "Campo obligatorio"
                        : validateField("country", formData.country))
                    }
                  />
                </Stack>

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  sx={{
                    mt: 2,
                    py: 1.5,
                    fontSize: "1rem",
                    fontWeight: 600,
                    textTransform: "none",
                    borderRadius: 2,
                  }}
                >
                  {t("form_button_create")}
                </Button>
              </Stack>
            </form>
          </Paper>
        </Container>
      </Box>
      {/* Modal de registro exitoso */}
      <Modal open={openSuccess} onClose={handleSuccessClose}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "white",
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
            width: { xs: "90%", sm: "400px" },
            textAlign: "center",
          }}
        >
          <Stack spacing={2} alignItems="center">
            <CheckCircleOutlineIcon
              sx={{ fontSize: 60, color: "primary.main" }}
            />
            <Typography variant="h5" fontWeight="bold" color="#003366">
              {t("form_success_title")}
            </Typography>
            <Typography variant="body1" sx={{ color: "text.secondary" }}>
              {t("form_success_message")}
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              onClick={handleSuccessClose}
              sx={{ mt: 2 }}
            >
              {t("form_success_button")}
            </Button>
          </Stack>
        </Box>
      </Modal>
    </>
  );
};

export default Form;
