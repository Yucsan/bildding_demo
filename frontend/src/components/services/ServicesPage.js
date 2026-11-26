import React, {useState, useEffect} from "react";
import ServiceStack from "./ServiceStack";
import {useNavigate} from "react-router-dom";
import Login from "../login/Login";
import {SESSION_KEYS} from "../../constants/ServiceConstants";
import ProjectNameDialog from "../dialogs/ProjectNameDialog";
import {useTranslation, Trans} from "react-i18next";

import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slider,
  Select,
  MenuItem,
  FormControl,
  Stack,
  Card,
  CardContent,
  CardMedia,
  Rating,
  Chip,
  Drawer,
  IconButton,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  LocationOn as LocationIcon,
} from "@mui/icons-material";
import {Services, serviceOptions, Professionals} from "./Data";
import HideOnScroll from "../Toolbar";
import ServicesAccordion from "./ServicesAccordion";
import Footer from "../Footer";
import FormService from "./FormService";
import {useContext} from "react";
import {AuthContext} from "../../context/AuthContext";
import {API_URL} from "../../config";

const ServicesPage = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [professionals, setProfessionals] = useState([]);
  const [services, setServices] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedForms, setSelectedForms] = useState([]);
  const [serviceOptionsData, setServiceOptionsData] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState("Sevilla");
  const [country, setCountry] = useState("España");
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [showProjectNameDialog, setShowProjectNameDialog] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [loadingProfessionals, setLoadingProfessionals] = useState(true);
  const [limitProfessionals, setLimitProfessionals] = useState(3);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const navigate = useNavigate();
  const {auth} = useContext(AuthContext);
  const {t} = useTranslation();
  const [existingTitles, setExistingTitles] = useState([]);

  useEffect(() => {
    const fetchTitles = async () => {
      if (!auth?.user?.id) return;
      try {
        const res = await fetch(
          `${API_URL}/projects/client/${auth.user.id}/project-titles`,
          {
            headers: {
              Authorization: `Bearer ${auth.token}`,
            },
          }
        );
        const data = await res.json();
        setExistingTitles(data.map((t) => t.trim().toLowerCase()));
      } catch (e) {
        console.error("Error al obtener títulos existentes:", e);
      }
    };

    fetchTitles();
  }, [auth]);

  useEffect(() => {
    const storedName = sessionStorage.getItem(SESSION_KEYS.projectName);

    if (storedName) {
      setProjectName(storedName);
      setShowProjectNameDialog(false);
    }

    const storedForms = sessionStorage.getItem(SESSION_KEYS.selectedForms);
    if (storedForms) {
      try {
        setSelectedForms(JSON.parse(storedForms)); // cargas los formularios
      } catch (e) {
        console.error("Error al recuperar formularios guardados:", e);
      }
    }
  }, []);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await Services(); // 🔁 datos desde la API o mock

        const storedSelected = sessionStorage.getItem(
          SESSION_KEYS.selectedSubServices
        );

        if (storedSelected) {
          const parsed = JSON.parse(storedSelected);
          console.log("🧩 parsed selectedSubServices:", parsed); // ⬅ este log
          const merged = data.map((service) => ({
            ...service,
            subServices: service.subServices?.map((sub) => {
              const match = parsed[service.id]?.find((s) => s.id === sub.id);
              console.log("🧩 subService match:", match); // ⬅ este log
              return match ? {...sub, selected: match.selected} : sub;
            }),
          }));

          setServices(merged);
        } else {
          setServices(data);
        }
      } catch (error) {
        console.error("Error al cargar servicios:", error);
      }
    };

    loadServices();
  }, []);

  useEffect(() => {
    if (selectedForms.length > 0) {
      sessionStorage.setItem(
        SESSION_KEYS.selectedForms,
        JSON.stringify(selectedForms)
      );
    } else {
      sessionStorage.removeItem(SESSION_KEYS.selectedForms);
    }
  }, [selectedForms]);

  useEffect(() => {
    serviceOptions()
      .then((data) => {
        console.log("✅ Opciones dinámicas cargadas:", data);
        setServiceOptionsData(data);
      })
      .catch((error) =>
        console.error("Error al cargar opciones dinámicas:", error)
      );
  }, []);

  useEffect(() => {
    if (!selectedLocation || selectedLocation.trim() === "") {
      setSelectedLocation("Sevilla");
    }
    if (!country || country.trim() === "") {
      setCountry("España");
    }
  }, [selectedLocation, country]);

  useEffect(() => {
    setLoadingProfessionals(true);
    const fetchTopBidders = async () => {
      try {
        // 1) Traemos los bidders
        const res = await fetch(
          `${API_URL}/users/bidders/top?city=${selectedLocation}`,
          {headers: {Authorization: `Bearer ${auth?.token}`}}
        );
        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${res.statusText}`);
        }
        const data = await res.json();
        if (!Array.isArray(data)) {
          console.error("❌ Respuesta inesperada:", data);
          setProfessionals([]);
          return;
        }

        // 2) Pintamos inmediatamente el listado sin imágenes
        setProfessionals(data);

        // 3) Para cada profesional, lanzamos una llamada independiente que
        //    al resolverse meta sólo su URL en el estado.
        data.forEach(async (prof) => {
          try {
            // 3.1) Metadata de imágenes
            const listRes = await fetch(`${API_URL}/images/${prof.id}`, {
              headers: {Authorization: `Bearer ${auth?.token}`},
            });
            if (!listRes.ok) return; // si falla, lo ignoramos
            const imgs = await listRes.json();
            const profileImg = imgs.find((i) => i.type === "PROFILE");
            if (!profileImg) return;

            // 3.2) Descarga el blob
            const rawRes = await fetch(
              `${API_URL}/images/${profileImg.id}/public-raw`
            );
            if (!rawRes.ok) return;
            const blob = await rawRes.blob();
            const blobUrl = URL.createObjectURL(blob);

            // 3.3) Actualizamos sólo ese profesional en el estado
            setProfessionals((prev) =>
              prev.map((p) =>
                p.id === prof.id ? {...p, profileImageUrl: blobUrl} : p
              )
            );
          } catch (err) {
            console.warn(`No pude cargar imagen de ${prof.id}:`, err);
          }
        });
      } catch (error) {
        console.error("Error al cargar los top bidders:", error);
        setProfessionals([]); // fallback vacío en error
      } finally {
        setLoadingProfessionals(false); // termina la carga
      }
    };

    fetchTopBidders();
    // Añadimos auth?.token también, por si cambia el token
  }, [selectedLocation, auth?.token]);

  const LoadingDots = () => {
    const [dots, setDots] = useState("");

    useEffect(() => {
      const interval = setInterval(() => {
        setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
      }, 500);

      return () => clearInterval(interval);
    }, []);

    return <span>{dots}</span>;
  };

  const buildPayload = (projectNameParam, draftId) => {
    console.log("🔍 auth context:", auth);
    if (!auth?.user?.id) {
      console.error(
        "❌ auth.user.id está vacío. Esperando a que se cargue el usuario."
      );
      return;
    }

    const payload = {
      userId: auth.user?.id,
      projectId: draftId ? Number(draftId) : null,
      city: selectedLocation,
      country: country,
      title: projectNameParam,
      services: selectedForms.map((form) => {
        const respuestas = Object.entries(
          form.config.opcionesDinamicas || {}
        ).map(([grp, opt]) => ({
          groupNumber: +grp,
          optionId: typeof opt === "string" ? +opt : opt,
        }));

        return {
          serviceId: form.id,
          parentId: form.parentId,
          cantidad: parseFloat(form.config.cantidad),
          respuestas,
        };
      }),
    };

    console.log("📦 Payload construido:", payload); // 🔍 Aquí ves el userId y demás
    return payload;
  };

  const isUserAuthenticated = async () => {
    const token = auth?.token;
    if (!token) return false;
    try {
      const response = await fetch(`${API_URL}/auth/check`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const result = await response.json();
      return result === true;
    } catch (error) {
      console.error("Error al verificar autenticación:", error);
      return false;
    }
  };

  const handleObtenerPresupuesto = async () => {
    const token = auth?.token;

    // 1. Comprobamos si el usuario está autenticado
    if (!token || !(await isUserAuthenticated())) {
      sessionStorage.setItem("redirectReason", "quote");
      setShowLoginModal(true);
      return;
    }

    // 2. Comprobamos si el nombre del proyecto existe
    const projectStorage = sessionStorage.getItem(SESSION_KEYS.projectName);

    if (!projectStorage || projectStorage.trim() === "") {
      // Si no hay nombre de proyecto, mostramos el diálogo para pedirlo
      setShowProjectNameDialog(true);
      return;
    }
    const draftId = sessionStorage.getItem(SESSION_KEYS.projectId);
    console.error("projectId:", draftId); // 🔍 Aquí ves el projectId
    // 3. Construimos el payload
    const payload = buildPayload(projectStorage.trim(), draftId);
    if (!payload) {
      console.error("❌ No se pudo construir el payload (faltan datos)");
      return;
    }

    try {
      // 4. Enviamos el payload al backend
      const res = await fetch(`${API_URL}/projects/quote-preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        if (errorData.message?.includes("Ya tienes un proyecto")) {
          setTitleError(errorData.message);
          setShowProjectNameDialog(true);
          return;
        }
        console.error("Error servidor:", errorData);
        return;
      }

      const data = await res.json();

      // 5. Guardamos el ID del proyecto si existe
      if (data.projectId) {
        sessionStorage.setItem(SESSION_KEYS.projectId, data.projectId);
      }

      // 6. Actualizamos el estado y navegamos a resultados
      setQuotes(data.quotes);
      navigate("/services/results", {
        state: {
          quotes: data.quotes,
          selectedForms: selectedForms,
        },
      });
    } catch (err) {
      console.error("❌ Error de red o inesperado:", err);
    }
  };

  const isFormValid = (form) => {
    const cantidadValida = parseFloat(form.config.cantidad) > 0;
    return {
      valido: cantidadValida,
      errores: {
        cantidad: !cantidadValida,
      },
    };
  };

  const formsValidation = selectedForms.map(isFormValid);
  const allFormsValid = formsValidation.every((v) => v.valido);

  const filtrosActivos = services.some((service) =>
    service.subServices?.some((sub) => sub.selected)
  );
  const limpiarFiltros = () => {
    // Reset formularios
    setSelectedForms([]);

    // Reset visual de selección de servicios
    setServices((prev) =>
      prev.map((service) => ({
        ...service,
        subServices: service.subServices?.map((sub) => ({
          ...sub,
          selected: false,
        })),
      }))
    );

    sessionStorage.removeItem(SESSION_KEYS.selectedForms);
    sessionStorage.removeItem(SESSION_KEYS.selectedSubServices);
    sessionStorage.removeItem(SESSION_KEYS.projectId);
    sessionStorage.removeItem(SESSION_KEYS.projectName);
  };

  const selectedSubServices = services
    .flatMap((service) =>
      service.subServices
        ?.filter((sub) => sub.selected)
        .map((sub) => ({
          parentId: service.id,
          id: sub.id,
          name: sub.name,
        }))
    )
    .filter(Boolean);

  const handleServiceToggle = (parentId, subId) => {
    const selectedService = services
      .find((s) => s.id === parentId)
      ?.subServices.find((sub) => sub.id === subId);

    if (!selectedService) return;

    setServices((prevServices) =>
      prevServices.map((service) =>
        service.id === parentId
          ? {
              ...service,
              subServices: service.subServices.map((sub) =>
                sub.id === subId ? {...sub, selected: !sub.selected} : sub
              ),
            }
          : service
      )
    );

    setTimeout(() => {
      setServices((updatedServices) => {
        const selectedMap = updatedServices.reduce((acc, service) => {
          acc[service.id] =
            service.subServices
              ?.filter((s) => s.selected)
              .map((s) => ({id: s.id, selected: true})) || [];
          return acc;
        }, {});
        sessionStorage.setItem(
          SESSION_KEYS.selectedSubServices,
          JSON.stringify(selectedMap)
        );
        return updatedServices;
      });
    }, 0);

    // Añadir o quitar del formulario seleccionado + sincronizar sessionStorage
    setSelectedForms((prevForms) => {
      const exists = prevForms.find((f) => f.id === subId);

      if (exists) {
        const updated = prevForms.filter((f) => f.id !== subId);
        sessionStorage.setItem(
          SESSION_KEYS.selectedForms,
          JSON.stringify(updated)
        ); // sincroniza
        return updated;
      } else {
        const parentName = services.find((s) => s.id === parentId)?.name;

        const updated = [
          ...prevForms,
          {
            id: subId,
            parentId,
            name: selectedService.name,
            parentName,
            measurement_unit: selectedService.measurement_unit,
            config: {
              cantidad: "",
              respuestas: [],
            },
          },
        ];
        sessionStorage.setItem(
          SESSION_KEYS.selectedForms,
          JSON.stringify(updated)
        ); // sincroniza
        return updated;
      }
    });
  };

  return (
    <Box sx={{minHeight: "100vh", bgcolor: "#fff"}}>
      <HideOnScroll
        hasBanner={false}
        onMenuClick={() => setDrawerOpen(!drawerOpen)}
      />
      <Box sx={{pt: "109px", pb: 4}}>
        <Container maxWidth="xl">
          <Grid container spacing={3}>
            {/* Sidebar de categorías */}
            <Grid item xs={12} md={3}>
              {isSmallScreen ? (
                <Drawer
                  anchor="left"
                  open={drawerOpen}
                  onClose={() => setDrawerOpen(false)}
                >
                  <Box sx={{width: 300, p: 2}}>
                    <ServicesAccordion
                      services={services}
                      onServiceToggle={handleServiceToggle}
                    />
                  </Box>
                </Drawer>
              ) : (
                <ServicesAccordion
                  services={services}
                  onServiceToggle={handleServiceToggle}
                />
              )}
            </Grid>

            {/* Contenido principal */}
            <Grid item xs={12} md={9}>
              <Paper
                sx={{
                  p: 2,
                  mb: 2,
                  borderRadius: 2,
                  backgroundColor: "#f9f9f9",
                  boxShadow: "none",
                }}
              >
                <Stack
                  direction="row"
                  spacing={1.5}
                  alignItems="center"
                  flexWrap="wrap"
                  useFlexGap
                >
                  {selectedForms.length === 0 && (
                    <>
                      <ServiceStack
                        selectedLocation={selectedLocation}
                        setSelectedLocation={setSelectedLocation}
                        setUserLocation={setUserLocation}
                        setCountry={setCountry}
                      />
                    </>
                  )}

                  {selectedSubServices.map((sub) => (
                    <Chip
                      key={sub.id}
                      label={sub.name}
                      onDelete={() => handleServiceToggle(sub.parentId, sub.id)}
                      variant="outlined"
                      size="small"
                      sx={{borderRadius: "16px"}}
                    />
                  ))}
                  {(filtrosActivos || selectedSubServices.length > 0) && (
                    <Chip
                      label={t("servicesPage_chip_clear")}
                      onDelete={limpiarFiltros}
                      color="default"
                      variant="filled"
                      size="small"
                      sx={{borderRadius: "16px"}}
                    />
                  )}
                </Stack>
              </Paper>

              {/* Mensaje de ubicación */}
              {selectedForms.length === 0 && (
                <Box mt={3} mb={2} display="flex" alignItems="center" gap={1}>
                  <LocationIcon fontSize="small" color="primary" />
                  <Typography variant="body2" color="text.secondary">
                    {t("servicesPage_location_msg", {
                      location: selectedLocation || "Sevilla",
                      country: country || "España",
                    })}
                  </Typography>
                </Box>
              )}

              {/* Formularios activos */}

              {selectedForms.length > 0 ? (
                // 🟦 Sección de formularios activos (NO TOCAMOS NADA)
                <Box
                  sx={{
                    mt: 2,
                    mb: 4,
                    maxHeight: isMobile ? "calc(100vh - 260px)" : 800,
                    overflowY: "auto",
                    pr: 1,
                  }}
                >
                  {[...selectedForms].reverse().map((form, idx) => (
                    <FormService
                      key={form.id}
                      servicio={form}
                      onDelete={(id) => handleServiceToggle(form.parentId, id)}
                      onChange={(id, newConfig) =>
                        setSelectedForms((prev) =>
                          prev.map((f) =>
                            f.id === id ? {...f, config: newConfig} : f
                          )
                        )
                      }
                      options={serviceOptionsData}
                      errores={
                        formsValidation[selectedForms.length - 1 - idx]
                          ?.errores || {}
                      }
                    />
                  ))}
                </Box>
              ) : (
                <Stack spacing={2}>
                  {loadingProfessionals ? (
                    <Typography variant="body1" sx={{p: 2}}>
                      {t("servicesPage_loading_professionals")}
                      <LoadingDots />
                    </Typography>
                  ) : professionals.length === 0 ? (
                    <Typography variant="body1" sx={{p: 2}}>
                      {t("servicesPage_no_professionals", {
                        location: selectedLocation,
                      })}
                    </Typography>
                  ) : (
                    professionals.map((professional, index) => (
                      <Box key={professional.id} sx={{position: "relative"}}>
                        <Card
                          sx={{
                            display: "flex",
                            flexDirection: isMobile ? "column" : "row",
                            mb: 2,
                            p: 2,
                            boxShadow: 2,
                            borderRadius: 2,
                            filter:
                              !auth?.user?.id &&
                              index >= professionals.length - limitProfessionals
                                ? "blur(4px)"
                                : "none",
                            pointerEvents:
                              !auth?.user?.id &&
                              index >= professionals.length - limitProfessionals
                                ? "none"
                                : "auto",
                          }}
                        >
                          <CardMedia
                            component="img"
                            sx={{
                              width: isMobile ? "100%" : 140,
                              height: isMobile ? 160 : 140,
                              objectFit: "cover",
                              objectPosition: "center",
                              borderRadius: 1,
                            }}
                            image={
                              professional.profileImageUrl || "/placeholder.jpg"
                            }
                            alt={professional.name}
                          />

                          <Box
                            sx={{
                              flex: 1,
                              display: "flex",
                              flexDirection: "column",
                              p: 2,
                            }}
                          >
                            <CardContent sx={{p: 0}}>
                              <Typography
                                variant="h6"
                                color="#5f6471"
                                fontWeight="bold"
                                sx={{
                                  fontSize: {
                                    xs: "1rem",
                                    sm: "1.1rem",
                                    md: "1.25rem",
                                  },
                                  mb: 1,
                                }}
                              >
                                {professional.companyName
                                  ? `${professional.companyName} - ${
                                      professional.name
                                    } ${professional.surname || ""}`
                                  : `${professional.name} ${
                                      professional.surname || ""
                                    }`}
                              </Typography>

                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                sx={{mb: 1}}
                              >
                                <Box
                                  sx={{
                                    width: 28,
                                    height: 28,
                                    borderRadius: 1,
                                    bgcolor: "#003366",
                                    color: "#fff",
                                    fontSize: "0.75rem",
                                    fontWeight: "bold",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {professional?.averageRating?.toFixed(1) ??
                                    "0.0"}
                                </Box>
                                <Rating
                                  value={professional?.averageRating || 0}
                                  readOnly
                                  size="small"
                                />
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  ({professional?.reviewCount || 0} opiniones)
                                </Typography>
                              </Stack>

                              <Stack
                                direction="row"
                                spacing={1}
                                flexWrap="wrap"
                              >
                                <Chip
                                  label={`${t("servicesResults.projects")}: ${
                                    professional?.completedProjects
                                  }`}
                                  size="small"
                                />
                              </Stack>
                            </CardContent>
                          </Box>
                        </Card>

                        {/* Overlay en los últimos 2 si no está logueado */}
                        {!auth?.user?.id &&
                          index >=
                            professionals.length - limitProfessionals && (
                            <Box
                              onClick={() => setShowLoginModal(true)}
                              sx={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                width: "100%",
                                height: "100%",
                                bgcolor: "rgba(0,0,0,0.4)",
                                color: "#fff",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: 2,
                                p: 2,
                                textAlign: "center",
                                cursor: "pointer",
                              }}
                            >
                              <Typography
                                variant="body1"
                                sx={{fontWeight: "bold"}}
                              >
                                <Trans
                                  i18nKey="servicesPage_locked_professionals_msg"
                                  components={{
                                    action: (
                                      <Typography
                                        component="span"
                                        sx={{
                                          color: "#003366",
                                          textDecoration: "underline",
                                          "&:hover": {color: "#FF6803"},
                                        }}
                                      />
                                    ),
                                  }}
                                />
                              </Typography>
                            </Box>
                          )}
                      </Box>
                    ))
                  )}
                </Stack>
              )}
              {selectedForms.length > 0 && (
                <Button
                  disabled={!allFormsValid}
                  onClick={() => handleObtenerPresupuesto()}
                  sx={{
                    mt: 3,
                    px: 4,
                    py: 1.5,
                    fontWeight: 600,
                    backgroundColor: !allFormsValid ? "#ccc" : "#003366",
                    color: !allFormsValid ? "#888" : "#FF6600",
                    "&:hover": {
                      backgroundColor: !allFormsValid ? "#ccc" : "#002244",
                    },
                  }}
                >
                  {t("servicesPage_get_quote")}
                </Button>
              )}

              <ProjectNameDialog
                open={showProjectNameDialog}
                onClose={() => {
                  setShowProjectNameDialog(false);
                  setTitleError(""); // limpia error cuando cierras
                }}
                projectName={projectName}
                setProjectName={setProjectName}
                selectedForms={selectedForms}
                errorMessage={titleError}
                onConfirm={(name) => {
                  setProjectName(name);
                  setTitleError(""); // limpia error cuando confirmas
                  setShowProjectNameDialog(false);
                  handleObtenerPresupuesto();
                }}
                existingTitles={existingTitles}
              />
            </Grid>

            <Login
              open={showLoginModal}
              onClose={() => setShowLoginModal(false)}
              role={"CLIENT"}
            />
          </Grid>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
};

export default ServicesPage;
