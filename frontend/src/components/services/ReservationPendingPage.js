import React, {useEffect, useState, useContext} from "react";
import {useParams, useNavigate} from "react-router-dom";
import {
  Box,
  Typography,
  Card,
  CardMedia,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Container,
  Divider,
  Stack,
  Chip,
  Alert,
  Button,
} from "@mui/material";
import {Swiper, SwiperSlide} from "swiper/react";
import {Navigation, Pagination, A11y} from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import {API_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import HideOnScroll from "../Toolbar";
import Footer from "../Footer";
import {SESSION_KEYS} from "../../constants/ServiceConstants";
import {useTranslation} from "react-i18next";

const ReservationPendingPage = () => {
  const {projectId} = useParams();
  const [project, setProject] = useState(null);
  const [galleryIds, setGalleryIds] = useState([]);
  const [galleryUrls, setGalleryUrls] = useState({});
  const [optionTexts, setOptionTexts] = useState([]);
  const {auth} = useContext(AuthContext);
  const navigate = useNavigate();
  const {t} = useTranslation();

  useEffect(() => {
    // ✅ Eliminar datos de sessionStorage relacionados con el proyecto
    sessionStorage.removeItem(SESSION_KEYS.projectId);
    sessionStorage.removeItem(SESSION_KEYS.projectName);
    sessionStorage.removeItem(SESSION_KEYS.selectedForms);
    sessionStorage.removeItem(SESSION_KEYS.selectedSubServices);

    console.log("✅ Limpiado el sessionStorage del proyecto temporal");
  }, []);

  useEffect(() => {
    const fetchProject = async () => {
      const token = auth?.token;
      if (!token) return;

      try {
        const res = await fetch(`${API_URL}/projects/${projectId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Fallo al cargar el proyecto");

        const data = await res.json();
        setProject(data);
      } catch (err) {
        console.error("Error al cargar el proyecto:", err);
      }
    };

    fetchProject();
  }, [projectId, auth]);

  useEffect(() => {
    if (!project?.id) return;

    const fetchProjectOptions = async () => {
      try {
        const res = await fetch(
          `${API_URL}/project-specs/${project.id}/options`,
          {
            headers: {Authorization: `Bearer ${auth?.token}`},
          }
        );
        if (!res.ok)
          throw new Error(
            "No se pudieron obtener las especificaciones del proyecto"
          );
        const data = await res.json(); // Se espera un array de strings
        setOptionTexts(data);
      } catch (error) {
        console.error("Error obteniendo especificaciones:", error);
      }
    };

    fetchProjectOptions();
  }, [project]);

  useEffect(() => {
    const fetchImages = async () => {
      if (!auth.token) return;
      try {
        const res = await fetch(`${API_URL}/projects-images/${projectId}`, {
          headers: {Authorization: `Bearer ${auth.token}`},
        });
        if (!res.ok) throw new Error("Fallo al cargar imágenes");
        const imagesData = await res.json();
        const workImages = imagesData.filter((i) => i.type === "WORK");
        const ids = workImages.map((i) => i.id);
        const urls = workImages.reduce((acc, i) => {
          acc[i.id] = i.imageUrl;
          return acc;
        }, {});
        setGalleryIds(ids);
        setGalleryUrls(urls);
      } catch (err) {
        console.error("Error al cargar imágenes:", err);
      }
    };
    fetchImages();
  }, [projectId, auth.token]);

  useEffect(() => {
    if (!auth.token || galleryIds.length === 0) return;
    setGalleryUrls({});

    galleryIds.forEach((id) => {
      fetch(`${API_URL}/projects-images/${projectId}/${id}/raw`, {
        headers: {Authorization: `Bearer ${auth.token}`},
      })
        .then((r) => {
          if (!r.ok) throw r;
          return r.blob();
        })
        .then((blob) => {
          setGalleryUrls((prev) => ({
            ...prev,
            [id]: URL.createObjectURL(blob),
          }));
        })
        .catch((err) => console.error("Error descargando WORK image", err));
    });
  }, [auth.token, galleryIds, projectId]);

  if (!project) return <Typography sx={{p: 3}}>Cargando...</Typography>;

  return (
    <Box sx={{minHeight: "100vh", bgcolor: "#f5f5f5"}}>
      <HideOnScroll hasBanner={false} onMenuClick={() => {}} />
      <Box sx={{pt: "50px", pb: 4}}>
        <Container maxWidth="lg" sx={{py: 4}}>
          <Card sx={{borderRadius: 4, boxShadow: 3}}>
            <Box sx={{p: 3}}>
              <Stepper activeStep={2} alternativeLabel sx={{mb: 2}}>
                {[
                  t("completeProject.stepper.0"),
                  t("completeProject.stepper.1"),
                  t("completeProject.stepper.2"),
                ].map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Alert severity="info" sx={{mb: 3}}>
                {t("reservationPending.waitingConfirmation")}
              </Alert>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: {xs: "column", md: "row"},
                  gap: 4,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    width: 342,
                    flexShrink: 0,
                  }}
                >
                  {galleryIds.length === 0 ? (
                    /* ───── Placeholder cuando NO hay imágenes ───── */
                    <Card
                      component="label"
                      sx={{
                        width: "100%",
                        height: 220,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px #ccc",
                        borderRadius: 2,
                        mb: 1,
                      }}
                    >
                      <Typography color="text.secondary">
                        {t("reservationPending.noImages")}
                      </Typography>
                    </Card>
                  ) : (
                    <Box
                      sx={{
                        height: 220,
                        position: "relative",
                        overflow: "hidden",
                      }}
                    >
                      <Swiper
                        modules={[Navigation, Pagination, A11y]}
                        navigation
                        pagination={{clickable: true}}
                        spaceBetween={16}
                        slidesPerView={1}
                        loop
                        centeredSlides={false}
                        style={{
                          width: "100%",
                          height: "100%",
                        }}
                      >
                        {galleryIds.map((id) => (
                          <SwiperSlide key={id}>
                            <Card
                              sx={{
                                width: 335,
                                height: 200,
                                position: "relative",
                                borderRadius: 2,
                                boxShadow: 1,
                              }}
                            >
                              <CardMedia
                                component="img"
                                image={galleryUrls[id]}
                                sx={{
                                  width: "100%",
                                  height: "100%",
                                  objectFit: "cover",
                                }}
                              />
                            </Card>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </Box>
                  )}
                </Box>

                <CardContent sx={{flex: 1}}>
                  <Typography variant="h5" sx={{color: "#003366", mb: 2}}>
                    {t("reservationPending.summary")}
                  </Typography>

                  <Stack spacing={1} sx={{mb: 2}}>
                    <Typography>
                      <strong>{t("reservationPending.label.title")}:</strong>{" "}
                      {project.title}
                    </Typography>
                    <Typography>
                      <strong>
                        {t("reservationPending.label.professional")}:
                      </strong>{" "}
                      {project.companyName ||
                        `${project.selectedBidderName} ${project.selectedBidderSurname}`}
                    </Typography>

                    <Typography>
                      <strong>{t("reservationPending.label.budget")}:</strong>{" "}
                      {project.totalPriceWithTaxes?.toFixed(2)} €
                    </Typography>
                    <Typography>
                      <strong>{t("reservationPending.label.address")}:</strong>{" "}
                      {project.address}
                      {project.postalCode ? `, ${project.postalCode}` : ""}
                      {project.city ? `, ${project.city}` : ""}
                    </Typography>

                    <Typography>
                      <strong>
                        {t("reservationPending.label.startDate")}:
                      </strong>{" "}
                      {project.status === "PENDING_BIDDER"
                        ? "Pendiente de concretar según disponibilidad del bidder"
                        : project.startDate
                        ? new Date(project.startDate).toLocaleDateString()
                        : "Sin fecha definida"}
                    </Typography>
                    {project.taxClient != null && (
                      <Typography>
                        <strong>
                          {t("reservationPending.label.taxClient")}
                        </strong>{" "}
                        <Box component="span" sx={{color: "#FF6600"}}>
                          {(project.taxClient * 100).toFixed(0)}%
                        </Box>
                      </Typography>
                    )}

                    {optionTexts.length > 0 && (
                      <>
                        <Divider sx={{my: 2}} />
                        <Typography variant="subtitle1">
                          {t("reservationPending.label.specifications")}
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1}
                          flexWrap="wrap"
                          sx={{mt: 1}}
                        >
                          {optionTexts.map((text, idx) => (
                            <Chip key={idx} label={text} variant="outlined" />
                          ))}
                        </Stack>
                      </>
                    )}
                  </Stack>

                  <Divider sx={{my: 2}} />

                  <Typography variant="subtitle1" sx={{mb: 1}}>
                    {t("reservationPending.label.services")}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {project.services?.map((s, idx) => (
                      <Chip
                        key={idx}
                        label={s.description}
                        variant="outlined"
                      />
                    ))}
                  </Stack>

                  {project.description && (
                    <>
                      <Divider sx={{my: 2}} />
                      <Typography variant="subtitle1">
                        {" "}
                        {t("reservationPending.label.description")}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {project.description}
                      </Typography>
                    </>
                  )}

                  <Box display="flex" justifyContent="flex-end" mt={4}>
                    <Button
                      variant="contained"
                      sx={{
                        backgroundColor: "#003366",
                        fontWeight: "bold",
                        textTransform: "none",
                        borderRadius: 2,
                        color: "#FF6600",
                        px: 3,
                        py: 1,
                        "&:hover": {
                          backgroundColor: "#FF6600",
                          color: "#003366",
                        },
                      }}
                      onClick={() => navigate("/account")}
                    >
                      {t("reservationPending.buttonProjects")}
                    </Button>
                  </Box>
                </CardContent>
              </Box>
            </Box>
          </Card>
        </Container>
      </Box>
      <Footer />
    </Box>
  );
};

export default ReservationPendingPage;
