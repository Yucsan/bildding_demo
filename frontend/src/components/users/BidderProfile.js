import React, {
  useState,
  useEffect,
  useContext,
  useCallback,
  useRef,
} from "react";
import {
  Box,
  Typography,
  Avatar,
  Grid,
  Card,
  CardMedia,
  Stack,
  Button,
  Modal,
  TextField,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete,
  useTheme,
  Rating,
  Snackbar,
  Container,
} from "@mui/material";
import useMediaQuery from "@mui/material/useMediaQuery";
import MuiAlert from "@mui/material/Alert";
import Slide from "@mui/material/Slide";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import provincias from "../../constants/provincias";
import AddLocationIcon from "@mui/icons-material/AddLocation";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import HideOnScroll from "../Toolbar";
import DeleteIcon from "@mui/icons-material/Delete";
import Footer from "../Footer";
import BuildCircleIcon from "@mui/icons-material/BuildCircle";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { emailBioRegex } from "../../utils/validators";

function SlideTransition(props) {
  return <Slide {...props} direction="left" />;
}

const BidderProfile = () => {
  const { t } = useTranslation();
  const theme = useTheme();
  const [editedDescrip, setEditedDescrip] = useState("");
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioError, setBioError] = useState("");
  const [openEditExp, setOpenEditExp] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [bidderServices, setBidderServices] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editedExperienceYears, setEditedExperienceYears] = useState(
    profile?.experienceYears || 0
  );
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const { id: bidderId } = useParams();
  console.log("bidderId:", bidderId);
  const isClient =
    currentUser?.id === profile?.id && currentUser?.role === "BIDDER";
  const { auth } = useContext(AuthContext);
  const HDR = React.useMemo(
    () => ({ Authorization: `Bearer ${auth.token}` }),
    [auth.token]
  );
  const navigate = useNavigate();

  const [workplaces, setWorkplaces] = useState([]);
  const [openAddProvinceModal, setOpenAddProvinceModal] = useState(false);
  const [selectedProvincias, setSelectedProvincias] = useState([]);

  const [avatarId, setAvatarId] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);
  const fileInputRefProfile = useRef(null);
  const [galleryIds, setGalleryIds] = useState([]);
  const [galleryUrls, setGalleryUrls] = useState({});
  const fileInputRefWork = useRef(null);

  const validate = (val) => {
    if (/\d/.test(val)) {
      return t("bidderProfile_error_no_numbers_bio");
    }

    if (val.includes("@")) {
      return t("bidderProfile_error_no_email_bio");
    }

    if (emailBioRegex.test(val)) {
      return t("bidderProfile_error_no_email_bio");
    }

    return "";
  };

  const handleBioChange = (e) => {
    const val = e.target.value.slice(0, 199);
    const err = validate(val);
    setEditedDescrip(val);
    setBioError(err);
  };

  const fetchCurrentUser = useCallback(async () => {
    if (!auth.token) return;
    const res = await fetch(`${API_URL}/users/me`, { headers: HDR });
    if (!res.ok) return;
    setCurrentUser(await res.json());
  }, [HDR]);

  const fetchProfile = useCallback(async () => {
    const isLogged = !!auth.token;
    const url = isLogged
      ? bidderId
        ? `${API_URL}/users/${bidderId}`
        : `${API_URL}/users/me`
      : `${API_URL}/users/public/bidders/${bidderId}`;

    const headers = isLogged ? { Authorization: `Bearer ${auth.token}` } : {};

    try {
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error("No se pudo cargar el perfil");

      const u = await res.json();
      console.log("Perfil recibido:", u);
      setProfile({
        id: u.id,
        name: `${u.name} ${u.surname}`,
        role: u.role,
        city: u.city,
        experienceYears: u.experienceYears || 0,
        averageRating: u.averageRating,
        reviewCount: u.reviewCount,
        jobsDone: u.workplaces?.length || 0,
        descrip: u.description || "",
        joinedYear: new Date(u.createdAt).getFullYear(),
      });
      setEditedDescrip(u.description || "");
      setEditedExperienceYears(u.experienceYears);
    } catch (err) {
      console.error("Error cargando perfil:", err);
      setProfile(null); // para evitar bucles infinitos
    }
  }, [auth.token, bidderId]);


  const fetchUserImages = useCallback(async () => {
    const isPublic = !!bidderId;
    const url = isPublic
      ? `${API_URL}/images/${bidderId}`
      : `${API_URL}/images/me`;

    const headers = isPublic ? {} : HDR;

    const res = await fetch(url, { headers });
    if (!res.ok) return;
    const imgs = (await res.json()) || [];

    const prof = imgs.find((i) => i.type === "PROFILE");
    setAvatarId(prof ? prof.id : null);

    const workIds = imgs.filter((i) => i.type === "WORK").map((i) => i.id);
    setGalleryIds(workIds);
  }, [bidderId, HDR]);


  const fetchBidderServices = useCallback(async () => {
    const isPublic = !!bidderId;
    const url = isPublic
      ? `${API_URL}/bidder-services/bidder/${bidderId}/services`
      : `${API_URL}/bidder-services/bidder/services`;

    const headers = isPublic ? {} : HDR;

    const res = await fetch(url, { headers });
    if (res.ok) {
      const services = await res.json();
      setBidderServices(services);
    }
  }, [bidderId, HDR]);


  const fetchWorkplaces = useCallback(async () => {
    try {
      const isPublic = !!bidderId;
      const url = isPublic
        ? `${API_URL}/userWorkplaces/${bidderId}`
        : `${API_URL}/userWorkplaces/all`;

      const headers = isPublic ? {} : HDR;

      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error("No pudo cargar workplaces");

      const data = await res.json();
      setWorkplaces(data);
    } catch (err) {
      console.error(err);
    }
  }, [bidderId, HDR]);


  useEffect(() => {
    fetchProfile();
    fetchUserImages();
    fetchBidderServices();
    fetchWorkplaces();

    if (auth.token) {
      fetchCurrentUser();
    }
  }, [auth.token, fetchProfile, fetchUserImages, fetchBidderServices, fetchWorkplaces, fetchCurrentUser]);



  const handleEditDescrip = async () => {
    try {
      if (bioError) return;
      const response = await fetch(`${API_URL}/users/me/edit/bidder`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          description: editedDescrip,
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setProfile((prev) => ({
          ...prev,
          descrip: updatedUser.description,
        }));
        setIsEditingBio(false);
      } else {
        console.error("Error al actualizar la descripción");
      }
    } catch (err) {
      console.error("Error de red al actualizar la descripción", err);
    }
  };

  const handleEditExperience = async () => {
    try {
      const response = await fetch(`${API_URL}/users/me/edit/bidder`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          experienceYears: editedExperienceYears,
        }),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setProfile((prev) => ({
          ...prev,
          experienceYears: updatedUser.experienceYears,
        }));
        setOpenEditExp(false);
      } else {
        console.error("Error al actualizar la experiencia");
      }
    } catch (err) {
      console.error("Error de red al actualizar la experiencia", err);
    }
  };

  const handleProfileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (fileInputRefProfile.current) fileInputRefProfile.current.value = "";

    if (file.size > MAX_FILE_SIZE) {
      setOpenSnackbar(true);
      return;
    }

    const form = new FormData();
    form.append("file", file);
    if (!avatarId) {
      form.append("type", "PROFILE");
    }

    const isUpdate = Boolean(avatarId);
    const url = isUpdate ? `${API_URL}/images/PROFILE` : `${API_URL}/images`;
    const method = isUpdate ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: HDR,
        body: form,
      });
      if (!res.ok) {
        console.error("Error uploading image", res.status, await res.text());
        return;
      }
      const rawRes = await fetch(`${API_URL}/images/${avatarId}/raw`, {
        headers: HDR,
      });
      if (rawRes.ok) {
        const blob = await rawRes.blob();
        const url = URL.createObjectURL(blob);
        setAvatarUrl(url);
      }
      await fetchUserImages();
    } catch (err) {
      console.error("Error uploading image", err);
    }
  };

  const handleWorkUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (fileInputRefProfile.current) fileInputRefProfile.current.value = "";

    if (file.size > MAX_FILE_SIZE) {
      setOpenSnackbar(true);
      return;
    }

    const form = new FormData();
    form.append("file", file);
    form.append("type", "WORK");

    const res = await fetch(`${API_URL}/images`, {
      method: "POST",
      headers: HDR,
      body: form,
    });
    if (res.ok) {
      await fetchUserImages();
    } else {
      console.error("Error uploading work", await res.text());
    }
  };

  const handleWorkDelete = async (id) => {
    const res = await fetch(`${API_URL}/images/${id}`, {
      method: "DELETE",
      headers: HDR,
    });
    if (res.ok) {
      setGalleryIds((ids) => ids.filter((x) => x !== id));
      setGalleryUrls((urls) => {
        const copy = { ...urls };
        delete copy[id];
        return copy;
      });
    } else {
      console.error("Error deleting work", await res.text());
    }
  };

  const createWorkplace = async (dto) => {
    const res = await fetch(`${API_URL}/userWorkplaces/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${auth.token}`,
      },
      body: JSON.stringify(dto),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Error al crear: ${text}`);
    }
    const wp = await res.json();
    setWorkplaces((wps) => [...wps, wp]);
  };

  const deleteWorkplace = async (id) => {
    const res = await fetch(`${API_URL}/userWorkplaces/delete/${id}`, {
      method: "DELETE",
      headers: HDR,
    });
    if (!res.ok) throw new Error("Error al eliminar");
    setWorkplaces((wps) => wps.filter((w) => w.id !== id));
  };

  const handleConfirmAdd = async () => {
    if (selectedProvincias.length === 0) return;

    try {
      await Promise.all(
        selectedProvincias.map((prov) =>
          createWorkplace({
            city: prov,
            country: "España",
            description: "",
          })
        )
      );
      setSelectedProvincias([]);
      setOpenAddProvinceModal(false);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!HDR || avatarId == null) {
      setAvatarUrl(null);
      return;
    }
    (async () => {
      try {
        const options = {
          headers: bidderId ? {} : HDR,
        };
        const urlRes = bidderId
          ? `${API_URL}/images/${avatarId}/public-raw`
          : `${API_URL}/images/${avatarId}/raw`;
        const res = await fetch(urlRes, options);
        if (!res.ok) throw new Error(await res.text());
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        setAvatarUrl(url);
      } catch (err) {
        console.error("Error al descargar imagen de perfil", err);
      }
    })();
  }, [HDR, avatarId]);

  useEffect(() => {
    if (!HDR) return;
    const options = {
      headers: bidderId ? {} : HDR,
    };
    setGalleryUrls({});
    galleryIds.forEach((id) => {
      const urlRes = bidderId
        ? `${API_URL}/images/${id}/public-raw`
        : `${API_URL}/images/${id}/raw`;
      fetch(urlRes, options)
        .then((r) => (r.ok ? r.blob() : Promise.reject()))
        .then((blob) => {
          setGalleryUrls((prev) => ({
            ...prev,
            [id]: URL.createObjectURL(blob),
          }));
        })
        .catch(() => {
          console.error("Error al descargar imagenes");
        });
    });
  }, [HDR, galleryIds]);

  const handleImageClick = (url) => setSelectedImage(url);
  const handleCloseImageModal = () => setSelectedImage(null);

  if (!profile) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Typography variant="h6">Cargando perfil...</Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ bgcolor: "#e5e0df", minHeight: "100vh" }}>
      <HideOnScroll hasBanner={false} />
      <Box
        sx={{
          position: "relative",
          height: 400,
          backgroundImage: "url(/cabeceraAzul.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <Avatar
          src={avatarUrl}
          onClick={() => handleImageClick(avatarUrl)}
          sx={{
            position: "absolute",
            bottom: -60,
            left: isSmallScreen ? "5vw" : 230,
            width: 120,
            height: 120,
            border: "4px solid white",
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
            cursor: "pointer",
          }}
        />

        {isClient && (
          <IconButton
            onClick={() => fileInputRefProfile.current.click()}
            sx={{
              position: "absolute",
              bottom: -50,
              left: isSmallScreen ? "calc(5vw + 90px)" : 320,
              bgcolor: "primary.main",
              color: "white",
              "&:hover": { bgcolor: "primary.dark" },
              boxShadow: 2,
              width: 20,
              height: 20,
            }}
          >
            <EditIcon fontSize="small" sx={{ width: 15, height: 15 }} />
          </IconButton>
        )}
        <input
          type="file"
          accept="image/*"
          ref={fileInputRefProfile}
          style={{ display: "none" }}
          onChange={handleProfileChange}
        />
      </Box>

      <Container maxWidth="xl" sx={{ mt: 8, mb: 4 }}>
        <Grid container spacing={4}>
          {/* Columna izquierda: Información del perfil */}
          <Grid item xs={12} md={6}>
            <Typography variant="h4" fontWeight="bold">
              {profile.name}
            </Typography>
            {(!currentUser || currentUser.role === "CLIENT") && currentUser?.id !== profile.id && (
              <Button
                variant="contained"
                color="primary"
                size="small"
                sx={{
                  mt: 1,
                  mb: 2,
                  borderRadius: 2,
                  fontWeight: 500,
                  fontSize: "0.95rem",
                  px: 2,
                  py: 0.5,
                  backgroundColor: '#003366',
                  color: '#FF6600',
                  boxShadow: 1,
                  minWidth: 0,
                  '&:hover': {
                    backgroundColor: '#002244',
                  },
                }}
                onClick={() => navigate(`/services`)}
              >
                {t("bidderProfile_get_quote")}
              </Button>
            )}
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Typography variant="subtitle1" color="text.secondary">
                {profile.role} -
              </Typography>
              {workplaces.map((wp) => (
                <Typography
                  key={wp.id}
                  variant="subtitle1"
                  color="text.secondary"
                >
                  {wp.city}
                </Typography>
              ))}
              {isClient && (
                <IconButton
                  size="medium"
                  color="primary"
                  onClick={() => setOpenAddProvinceModal(true)}
                >
                  <AddLocationIcon sx={{ fontSize: 24 }} />
                </IconButton>
              )}
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 2 }}
            >
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                color="#003366"
                sx={{ mb: 2 }}
              >
                {profile.experienceYears} años de experiencia
              </Typography>
              {isClient && (
                <IconButton
                  size="medium"
                  color="primary"
                  onClick={() => setOpenEditExp(true)}
                >
                  <WorkHistoryIcon sx={{ fontSize: 24 }} />
                </IconButton>
              )}
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              sx={{ mb: 2 }}
            >
              <Typography variant="body1" fontWeight="medium">
                {profile.averageRating?.toFixed(1) || "0.0"}{" "}
                <Rating
                  value={profile?.averageRating || 0}
                  readOnly
                  size="small"
                />
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ({profile.reviewCount || 0} opiniones)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                · {profile.jobsDone} servicios completados
              </Typography>
            </Stack>
            <Typography
              variant="body1"
              sx={{
                textAlign: "justify",
                color: "text.secondary",
                maxWidth: "600px",
                mb: 2,
              }}
            >
              {profile.descrip?.length > 199
                ? `${profile.descrip.slice(0, 199)}...`
                : profile.descrip}
            </Typography>
            {isClient && (
              <Typography
                variant="body2"
                sx={{
                  mb: 2,
                  color: "primary.main",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
                onClick={() => setIsEditingBio(true)}
              >
                Editar descripción
              </Typography>
            )}
          </Grid>

          {/* Columna derecha: Servicios ofrecidos */}
          <Grid item xs={12} md={6}>
            <Box
              sx={{
                border: "1px solid #e0e0e0",
                borderRadius: 2,
                p: 2,
                backgroundColor: "#fafafa",
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{ mb: 2 }}
              >
                <BuildCircleIcon
                  sx={{
                    color: "primary.main",
                    fontSize: 24,
                  }}
                />
                <Typography variant="subtitle1" fontWeight="bold">
                  {t("bidderProfile_services_offered")}
                </Typography>
                <Box sx={{ flexGrow: 1 }} />
                {isClient && (
                  <Typography
                    variant="body2"
                    sx={{
                      ml: "auto",
                      color: "primary.main",
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                    onClick={() => navigate("/bidder/cost")}
                  >
                    {t("bidderProfile_add_services")}
                  </Typography>
                )}
              </Stack>

              <Stack direction="row" flexWrap="wrap" gap={1.5} sx={{ mb: 2 }}>
                {bidderServices.length > 0 ? (
                  bidderServices.map((service, index) => (
                    <Chip
                      key={index}
                      label={service}
                      size="small"
                      variant="outlined"
                      color="secondary"
                      sx={{ fontWeight: 500 }}
                    />
                  ))
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    {t("bidderProfile_no_services")}
                  </Typography>
                )}
              </Stack>
            </Box>

            {/* Galería de trabajos realizados */}
            <Box
              sx={{
                mt: 3,
                borderTop: "1px solid #e0e0e0",
                pt: 2,
              }}
            >
              <Stack
                direction="row"
                spacing={2}
                sx={{
                  overflowX: "auto",
                  pb: 1,
                  "&::-webkit-scrollbar": { height: 6 },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "#ccc",
                    borderRadius: 2,
                  },
                }}
              >
                {galleryIds.map((id) => (
                  <Card
                    key={id}
                    sx={{
                      width: 150,
                      height: 150,
                      position: "relative",
                      flexShrink: 0,
                      borderRadius: 2,
                      boxShadow: 1,
                      cursor: "pointer",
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
                      onClick={() => handleImageClick(galleryUrls[id])}
                    />
                    {isClient && (
                      <IconButton
                        onClick={() => handleWorkDelete(id)}
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          bgcolor: "rgba(255,255,255,0.8)",
                          "&:hover": {
                            bgcolor: "rgba(255,0,0,0.2)",
                          },
                        }}
                      >
                        <DeleteIcon
                          fontSize="small"
                          sx={{
                            color: "#FF6600",
                          }}
                        />
                      </IconButton>
                    )}
                  </Card>
                ))}

                {/* Card para agregar imagen */}
                {isClient && (
                  <Card
                    onClick={() => fileInputRefWork.current.click()}
                    sx={{
                      width: 150,
                      height: 150,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "2px dashed #ccc",
                      flexShrink: 0,
                      cursor: "pointer",
                      borderRadius: 2,
                      "&:hover": {
                        backgroundColor: "#f1f1f1",
                      },
                    }}
                  >
                    <Stack alignItems="center" spacing={1}>
                      <AddPhotoAlternateIcon color="action" />
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontSize={12}
                      >
                        Agregar
                      </Typography>
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRefWork}
                        style={{ display: "none" }}
                        onChange={handleWorkUpload}
                      />
                    </Stack>
                  </Card>
                )}
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Container>
      <Snackbar
        open={openSnackbar}
        onClose={() => setOpenSnackbar(false)}
        autoHideDuration={3000}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <MuiAlert
          onClose={() => setOpenSnackbar(false)}
          severity="error"
          variant="filled"
          sx={{
            width: "100%",
            borderRadius: 2,
            boxShadow: "0 6px 12px rgba(0,0,0,0.15)",
          }}
        >
          {t("imageTooLarge")}
        </MuiAlert>
      </Snackbar>
      {/* Modales */}
      <Modal open={!!selectedImage} onClose={handleCloseImageModal}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "white",
            p: 2,
            borderRadius: 2,
            boxShadow: 24,
            maxWidth: "90vw",
            maxHeight: "90vh",
            display: "inline-block",
            overflow: "hidden",
          }}
        >
          <Box
            component="img"
            src={selectedImage}
            alt="Vista previa"
            sx={{
              display: "block",
              maxWidth: "100%",
              maxHeight: "80vh",
              objectFit: "contain",
              borderRadius: 1,
              margin: "0 auto",
            }}
          />
        </Box>
      </Modal>
      <Modal open={isEditingBio} onClose={() => setIsEditingBio(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "white",
            p: 4,
            borderRadius: 2,
            boxShadow: 24,
            width: "50%",
            maxWidth: "600px",
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            {t("bidderProfile_edit_bio")}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={6}
            value={editedDescrip}
            onChange={handleBioChange}
            error={!!bioError}
            helperText={bioError}
            inputProps={{ maxLength: 199 }}
            sx={{ mb: 2 }}
          />
          <Typography variant="caption" sx={{ mb: 2, display: "block" }}>
            {199 - editedDescrip.length}{" "}
            {t("bidderProfile_character_remaining")}
          </Typography>
          <Button
            variant="outlined"
            size="small"
            sx={{
              fontSize: "1rem",
              px: 2,
              py: 0.5,
            }}
            onClick={handleEditDescrip}
            disabled={!!bioError}
          >
            {t("bidderProfile_save")}
          </Button>
        </Box>
      </Modal>
      <Dialog
        open={openAddProvinceModal}
        onClose={() => setOpenAddProvinceModal(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ m: 0, p: 2 }}>
          Añadir provincias
          <IconButton
            aria-label="cerrar"
            onClick={() => setOpenAddProvinceModal(false)}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {/* 1) Muestra las provincias ya añadidas */}
          {workplaces.length > 0 && (
            <Stack direction="row" flexWrap="wrap" spacing={1} sx={{ mb: 2 }}>
              {workplaces.map((wp) => (
                <Chip
                  key={wp.id}
                  label={wp.city}
                  onDelete={() => deleteWorkplace(wp.id)}
                  color="primary"
                  deleteIcon={<DeleteIcon />}
                />
              ))}
            </Stack>
          )}

          {/* 2) Autocomplete filtrado */}
          <Autocomplete
            multiple
            options={provincias.filter(
              (p) => !workplaces.some((wp) => wp.city === p)
            )}
            getOptionLabel={(opt) => opt}
            value={selectedProvincias}
            onChange={(e, newVals) => setSelectedProvincias(newVals)}
            renderTags={(vals, getTagProps) =>
              vals.map((prov, i) => (
                <Chip
                  {...getTagProps({ index: i })}
                  key={prov}
                  label={prov}
                  size="small"
                />
              ))
            }
            renderInput={(params) => (
              <TextField
                {...params}
                label="Provincias"
                placeholder="Escribe o elige…"
                size="small"
              />
            )}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenAddProvinceModal(false)} size="small">
            Cancelar
          </Button>
          <Button
            variant="contained"
            disabled={selectedProvincias.length === 0}
            onClick={handleConfirmAdd}
          >
            Añadir{" "}
            {selectedProvincias.length > 1 ? "provincias" : "provincia"}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        open={openEditExp}
        onClose={() => setOpenEditExp(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>
          Editar años de experiencia
          <IconButton
            aria-label="cerrar"
            onClick={() => setOpenEditExp(false)}
            sx={{ position: "absolute", right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <TextField
            label="Años de experiencia"
            type="number"
            fullWidth
            inputProps={{ min: 0 }}
            value={editedExperienceYears}
            onChange={(e) => setEditedExperienceYears(Number(e.target.value))}
            sx={{ mt: 1 }}
          />
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpenEditExp(false)} size="small">
            Cancelar
          </Button>
          <Button
            variant="contained"
            size="small"
            disabled={editedExperienceYears < 0}
            onClick={handleEditExperience}
          >
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
      <Footer />
    </Box>
  );
}

export default BidderProfile;
