import React, {useEffect, useState, useContext} from "react";
import {useParams, useNavigate} from "react-router-dom";
import {Swiper, SwiperSlide} from "swiper/react";
import {Navigation, Pagination, A11y} from "swiper/modules";

import {DatePicker} from "@mui/x-date-pickers/DatePicker";
import {LocalizationProvider} from "@mui/x-date-pickers/LocalizationProvider";
import {AdapterDateFns} from "@mui/x-date-pickers/AdapterDateFns";
import esLocale from "date-fns/locale/es";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import {emailBioRegex} from "../../utils/validators";
import {useTranslation} from "react-i18next";
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Collapse,
  Divider,
  Card,
  CardMedia,
  CardContent,
  Stepper,
  Step,
  StepLabel,
  Tooltip,
  Container,
  IconButton,
  Alert,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  RadioGroup,
  Radio,
  FormControlLabel,
  CircularProgress,
  FormControl,
  FormLabel,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import UploadIcon from "@mui/icons-material/Upload";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

import {API_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import Footer from "../Footer";
import HideOnScroll from "../Toolbar";

import {validatePostalCodeMatchesCity} from "../../utils/validateFormEntries";
const CompleteProjectPage = () => {
  const {t} = useTranslation();
  const {projectId} = useParams();
  const [project, setProject] = useState(null);
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [address, setAddress] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [location, setLocation] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);
  const [imageUploaded, setImageUploaded] = useState(false);
  const [localityOptions, setLocalityOptions] = useState([]);
  const [showServices, setShowServices] = useState(false);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [ivaRates, setIvaRates] = useState([]);
  const [selectedTax, setSelectedTax] = useState(null);
  const [totalWithTax, setTotalWithTax] = useState(null);
  const [taxInfo, setTaxInfo] = useState(null);
  const [taxClient, setTaxClient] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const [addressOptions, setAddressOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [galleryIds, setGalleryIds] = useState([]);
  const [galleryUrls, setGalleryUrls] = useState({});
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [specOptions, setSpecOptions] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedSpecs, setSelectedSpecs] = useState({});

  const {auth} = useContext(AuthContext);
  const navigate = useNavigate();
  const fetchLocalities = async (cityName, countryCode) => {
    if (!cityName || !countryCode) return;

    try {
      const res = await fetch(
        `https://secure.geonames.org/searchJSON?q=${encodeURIComponent(
          cityName
        )}&featureClass=P&country=${countryCode}&maxRows=10&username=bildding.es`
      );
      const data = await res.json();
      const localities = Array.isArray(data.geonames)
        ? data.geonames.map((item) => item.name)
        : [];
      setLocalityOptions(localities);
    } catch (err) {
      console.error("Error fetching localities:", err);
      setLocalityOptions([]);
    }
  };

  useEffect(() => {
    if (specOptions.length === 0) return;

    const initialSelected = {};
    for (const opt of specOptions) {
      if (
        opt.optionGroup !== undefined &&
        opt.idOption !== undefined &&
        !(opt.optionGroup in initialSelected)
      ) {
        initialSelected[opt.optionGroup] = opt.idOption;
      }
    }

    // Solo actualiza si hay diferencias
    setSelectedSpecs((prev) => {
      const merged = {...initialSelected, ...prev};
      return merged;
    });
  }, [specOptions]);

  useEffect(() => {
    // Cuando cambia el municipio (location), limpiar el error y validar si procede
    if (postalCode.length === 5 && country) {
      validatePostalCodeMatchesCity(postalCode, location, country).then(
        (isValid) => {
          setErrors((prev) => {
            const newErrors = {...prev};
            if (!isValid) {
              newErrors.postalCode = t(
                "completeProject.errors.postalCodeMismatch"
              );
            } else {
              delete newErrors.postalCode;
            }
            return newErrors;
          });
        }
      );
    } else {
      // Si aún no hay 5 dígitos, solo limpiar el error
      setErrors((prev) => {
        const newErrors = {...prev};
        delete newErrors.postalCode;
        return newErrors;
      });
    }
  }, [location]);

  const renderedSpecGroups = Object.entries(
    specOptions.reduce((acc, opt) => {
      const groupId = opt.optionGroup;
      if (!acc[groupId]) {
        acc[groupId] = {
          label: opt.groupLabel,
          options: [],
        };
      }
      acc[groupId].options.push(opt);
      return acc;
    }, {})
  ).map(([groupId, group]) => {
    const currentValue = selectedSpecs[groupId] ?? group.options[0].idOption;

    return (
      <FormControl key={groupId} component="fieldset" sx={{mt: 3}}>
        <FormLabel component="legend">{group.label}</FormLabel>
        <RadioGroup
          value={currentValue}
          onChange={(e) =>
            setSelectedSpecs((prev) => ({
              ...prev,
              [groupId]: Number(e.target.value),
            }))
          }
        >
          {group.options.map((option) => (
            <FormControlLabel
              key={option.idOption}
              value={option.idOption}
              control={
                <Radio
                  sx={{
                    color: "#003366",
                    "&.Mui-checked": {color: "#FF6600"},
                  }}
                />
              }
              label={option.text}
            />
          ))}
        </RadioGroup>
      </FormControl>
    );
  });

  useEffect(() => {
    if (country === "España") {
      fetch(`${API_URL}/iva-taxes/ES`)
        .then((res) => res.json())
        .then((data) => {
          console.log("IVA rates recibidos:", data);
          setIvaRates(data);
          const defaultRate = data.find((r) => r.taxes === 0.21);
          if (defaultRate) {
            setSelectedTax(defaultRate.taxes);
            if (project?.totalPrice) {
              const total = (
                project.totalPrice *
                (1 + defaultRate.taxes)
              ).toFixed(2);
              setTotalWithTax(total);
            }
          }
        })
        .catch((err) => console.error("Error loading IVA rates", err));
    }
  }, [country]);

  useEffect(() => {
    fetch(`${API_URL}/project-specs-options`, {
      headers: {Authorization: `Bearer ${auth.token}`},
    })
      .then((res) => res.json())
      .then((data) => {
        const sorted = data.sort((a, b) =>
          a.option_group === b.option_group
            ? a.display_order - b.display_order
            : a.option_group - b.option_group
        );
        setSpecOptions(sorted);

        const initialSelected = {};
        for (const opt of sorted) {
          if (!(opt.option_group in initialSelected)) {
            initialSelected[opt.option_group] = opt.id_option;
          }
        }
        setSelectedSpecs(initialSelected);
      });
  }, []);

  useEffect(() => {
    if (city && country) {
      const countryCodeMap = {
        España: "ES",
        France: "FR",
        Germany: "DE",
        Italy: "IT",
      };
      const countryCode = countryCodeMap[country] || "ES";

      fetchLocalities(city, countryCode);
    }
  }, [city, country]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [projRes, imgRes] = await Promise.all([
          fetch(`${API_URL}/projects/${projectId}`, {
            headers: {Authorization: `Bearer ${auth.token}`},
          }),
          fetch(`${API_URL}/projects-images/${projectId}`, {
            headers: {Authorization: `Bearer ${auth.token}`},
          }),
        ]);
        if (!projRes.ok || !imgRes.ok) throw new Error("Fetch error");

        const projectData = await projRes.json();
        const imagesData = await imgRes.json();

        setProject(projectData);
        setDescription(projectData.description || "");
        setStartDate(
          projectData.startDate ? new Date(projectData.startDate) : null
        );
        setAddress(projectData.address || "");
        setPostalCode(projectData.postalCode || "");
        setLocation(projectData.location || "");
        setCity(projectData.city || "");
        setCountry(projectData.country || "");

        // Solo los WORK:
        const workIds = imagesData
          .filter((i) => i.type === "WORK")
          .map((i) => i.id);
        setGalleryIds(workIds);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [projectId]);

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

  const handleBlur = (field, value) => {
    setTouched((prev) => ({...prev, [field]: true}));

    if (!value || value.trim() === "") {
      setErrors((prev) => ({
        ...prev,
        [field]: "Es obligatorio rellenar este campo",
      }));
    } else {
      setErrors((prev) => {
        const newErrors = {...prev};
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const saveSelectedSpecs = async () => {
    const token = auth?.token;
    if (!token) return;

    for (const groupId in selectedSpecs) {
      const id_option = selectedSpecs[groupId];
      if (!id_option) continue; // ✅ Evita enviar undefined

      try {
        await fetch(`${API_URL}/project-specs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            projectId: Number(projectId),
            option: {idOption: id_option},
          }),
        });
      } catch (err) {
        console.error(`Error guardando opción del grupo ${groupId}`, err);
      }
    }
  };

  const handleWorkUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true); // ⬅ empieza a mostrar spinner

    if (file.size > MAX_FILE_SIZE) {
      setError(t("imageTooLarge"));
      setUploading(false); // ⬅ termina si hay error
      return;
    }

    try {
      const form = new FormData();
      form.append("file", file);
      form.append("type", "WORK");
      const resp = await fetch(`${API_URL}/projects-images/${projectId}`, {
        method: "POST",
        headers: {Authorization: `Bearer ${auth.token}`},
        body: form,
      });
      if (!resp.ok) throw new Error("Upload failed");
      const dto = await resp.json();
      setGalleryIds((prev) => [...prev, dto.id]);
      setGalleryUrls((prev) => ({...prev, [dto.id]: dto.imageUrl}));
    } catch (err) {
      console.error("Error subiendo WORK image", err);
    } finally {
      setUploading(false); // ⬅ termina la carga
    }
  };

  const handleWorkDelete = async (imageId) => {
    try {
      const resp = await fetch(
        `${API_URL}/projects-images/${projectId}/${imageId}`,
        {
          method: "DELETE",
          headers: {authorization: `Bearer ${auth.token}`},
        }
      );
      if (!resp.ok) throw new Error("Delete failed");

      setGalleryIds((prev) => prev.filter((id) => id !== imageId));
      setGalleryUrls((prev) => {
        const copy = {...prev};
        delete copy[imageId];
        return copy;
      });
    } catch (err) {
      console.error("Error borrando WORK image", err);
      alert(t("completeProject.deleteImageError"));
    }
  };

  const handleConfirmReservation = async () => {
    const token = auth?.token;
    if (!token) return;

    const newErrors = {};
    if (!startDate) newErrors.startDate = t("completeProject.errors.startDate");
    if (!address.trim())
      newErrors.address = t("completeProject.errors.address");

    if (description.trim() && emailBioRegex.test(description)) {
      newErrors.description = t(
        "completeProject.errors.descriptionContainsEmail"
      );
    }

    if (galleryIds.length === 0) {
      newErrors.images = t("completeProject.errors.images");
    }

    if (!postalCode.trim()) {
      newErrors.postalCode = t("completeProject.errors.postalCode");
    } else if (!/^\d{5}$/.test(postalCode)) {
      newErrors.postalCode = t("completeProject.errors.postalCodeFormat");
    } else {
      const matchesCity = await validatePostalCodeMatchesCity(
        postalCode,
        location,
        country
      );
      if (!matchesCity) {
        newErrors.postalCode = t("completeProject.errors.postalCodeMismatch");
      }
    }

    if (!location.trim())
      newErrors.location = t("completeProject.errors.location");
    if (!city.trim()) newErrors.city = t("completeProject.errors.city");
    if (!country.trim())
      newErrors.country = t("completeProject.errors.country");

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const payload = {
      address,
      postalCode,
      location,
      city,
      country,
      description,
      startDate: startDate.toLocaleDateString("sv-SE"),
      taxClient: selectedTax,
    };

    try {
      setSubmitting(true);

      await saveSelectedSpecs();

      await fetch(`${API_URL}/projects/apply-tax`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          projectId: Number(projectId),
          ivaTaxes: selectedTax,
        }),
      });

      const res = await fetch(
        `${API_URL}/projects/${projectId}/confirm-reservation`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const error = await res.json();
        if (error.message === "invalid_start_date") {
          setErrors((prev) => ({
            ...prev,
            startDate: t("completeProject.errors.invalidStartDate"),
          }));
          return;
        }
        throw new Error(error.message || "Error al confirmar la reserva");
      }

      const updated = await res.json();
      console.log("✅ Reserva confirmada", updated);
      navigate(`/project/reservation/${projectId}`);
    } catch (err) {
      console.error(err);
      setErrors((prev) => ({
        ...prev,
        startDate: err.message, // Muestra el mensaje como error en el campo fecha
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const isFormValid = [
    startDate,
    address,
    postalCode,
    location,
    city,
    country,
  ].every(Boolean);

  if (loading)
    return <Typography sx={{p: 3}}>{t("completeProject.loading")}</Typography>;
  if (!project)
    return (
      <Typography sx={{p: 3}}>
        {t("completeProject.projectNotFound")}
      </Typography>
    );
  const groupedOptions = specOptions.reduce((acc, option) => {
    const groupId = option.option_group;
    if (!acc[groupId]) {
      acc[groupId] = {
        label: option.group_label,
        options: [],
      };
    }
    acc[groupId].options.push(option);
    return acc;
  }, {});

  console.log("specOptions:", specOptions);
  console.log("selectedSpecs:", selectedSpecs);

  return (
    <Box sx={{minHeight: "100vh", bgcolor: "#f5f5f5"}}>
      <HideOnScroll hasBanner={false} onMenuClick={() => {}} />
      <Box sx={{pt: "50px", pb: 4}}>
        <Container maxWidth="lg" sx={{py: 4}}>
          <Card sx={{borderRadius: 4, boxShadow: 3}}>
            <Box sx={{p: 3}}>
              <Stepper activeStep={1} alternativeLabel sx={{mb: 2}}>
                {t("completeProject.stepper", {
                  returnObjects: true,
                }).map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>

              <Alert severity="info" sx={{mb: 3}}>
                {t("completeProject.infoAlert")}
              </Alert>

              <Box
                sx={{
                  display: "flex",
                  flexDirection: {xs: "column", md: "row"},
                  alignItems: "flex-start",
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
                    <Card
                      component="label"
                      sx={{
                        width: "100%",
                        height: 220,
                        position: "relative",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px dashed #ccc",
                        borderRadius: 2,
                        cursor: uploading ? "not-allowed" : "pointer",
                        mb: 1,
                        opacity: uploading ? 0.5 : 1,
                      }}
                    >
                      <input
                        hidden
                        accept="image/*"
                        type="file"
                        onChange={handleWorkUpload}
                        disabled={uploading}
                      />
                      {uploading ? (
                        <CircularProgress size={36} />
                      ) : (
                        <UploadIcon
                          sx={{
                            fontSize: 48,
                            color: "#777",
                          }}
                        />
                      )}
                    </Card>
                  ) : (
                    <Box
                      sx={{
                        height: 220,
                        position: "relative",
                        overflow: "hidden",
                        mb: 1,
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
                              <IconButton
                                onClick={() => handleWorkDelete(id)}
                                sx={{
                                  position: "absolute",
                                  top: 8,
                                  right: 8,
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
                              <IconButton
                                component="label"
                                sx={{
                                  position: "absolute",
                                  bottom: 8,
                                  right: 8,
                                  bgcolor: "rgba(255,255,255,0.8)",
                                  "&:hover": {
                                    bgcolor: "rgba(0,123,255,0.2)",
                                  },
                                }}
                              >
                                <input
                                  hidden
                                  accept="image/*"
                                  type="file"
                                  onChange={handleWorkUpload}
                                />
                                <UploadIcon
                                  fontSize="small"
                                  sx={{
                                    color: "#007bff",
                                  }}
                                />
                              </IconButton>
                            </Card>
                          </SwiperSlide>
                        ))}
                      </Swiper>
                    </Box>
                  )}

                  {/* Mostrar error si no hay imágenes */}
                  {errors.images && (
                    <Alert severity="error" sx={{mb: 1}}>
                      {errors.images}
                    </Alert>
                  )}

                  {/* Mostrar error del tamaño de imagen subida */}
                  {error && (
                    <Typography
                      variant="body2"
                      color="error"
                      backgroundColor="rgba(255, 0, 0, 0.1)"
                      sx={{mb: 1, textAlign: "center"}}
                    >
                      {error}
                    </Typography>
                  )}
                </Box>

                <CardContent sx={{flex: 2, pt: 0}}>
                  <Box
                    sx={{
                      backgroundColor: "#003366",
                      color: "white",
                      p: 2,
                      borderRadius: 1,
                      mb: 2,
                    }}
                  >
                    <Typography variant="h5" fontWeight={600}>
                      {t("completeProject.title")}
                    </Typography>
                  </Box>

                  <Typography variant="subtitle1">
                    <strong>{t("completeProject.label.title")}:</strong>{" "}
                    {project.title}
                  </Typography>
                  <Typography variant="subtitle1">
                    <strong>{t("completeProject.label.professional")}:</strong>{" "}
                    {project.companyName
                      ? project.companyName
                      : `${project.selectedBidderName} ${
                          project.selectedBidderSurname || ""
                        }`}
                  </Typography>
                  <Typography variant="subtitle1" color="primary">
                    <strong>{t("completeProject.label.budget")}:</strong>{" "}
                    {project.totalPrice?.toFixed(2)} €
                  </Typography>

                  {/*{selectedTax !== null && (
                    <Typography variant="subtitle1" color="primary">
                      <strong>
                        {t("completeProject.label.budgetWithTax")}
                      </strong>
                      : {totalWithTax} €
                    </Typography>
                  )}*/}

                  <Box sx={{mt: 2}}>
                    <Box
                      display="flex"
                      alignItems="center"
                      sx={{cursor: "pointer"}}
                      onClick={() => setShowServices(!showServices)}
                    >
                      {showServices ? (
                        <KeyboardArrowUpIcon />
                      ) : (
                        <KeyboardArrowDownIcon />
                      )}
                      <Typography variant="body1" sx={{ml: 1}}>
                        {t("completeProject.label.selectedServices")}
                      </Typography>
                    </Box>
                    <Collapse in={showServices} timeout="auto" unmountOnExit>
                      <Box display="flex" gap={2} mt={1} flexWrap="wrap">
                        {project.services?.map((s, idx) => (
                          <Box
                            key={idx}
                            px={2}
                            py={0.5}
                            border="1px solid #ddd"
                            borderRadius={1}
                            fontSize={14}
                            bgcolor="#fafafa"
                          >
                            {s.description}
                          </Box>
                        ))}
                      </Box>
                    </Collapse>
                  </Box>

                  <Divider sx={{my: 3}} />

                  <Grid container spacing={2}>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label={t("completeProject.label.description")}
                        multiline
                        rows={3}
                        value={description}
                        onChange={(e) => {
                          const value = e.target.value;
                          setDescription(value);

                          // Solo validar si hay contenido
                          if (value.trim() && emailBioRegex.test(value)) {
                            setErrors((prev) => ({
                              ...prev,
                              description: t(
                                "completeProject.errors.descriptionContainsEmail"
                              ),
                            }));
                          } else {
                            setErrors((prev) => {
                              const copy = {
                                ...prev,
                              };
                              delete copy.description;
                              return copy;
                            });
                          }
                        }}
                        error={Boolean(errors.description)}
                        helperText={errors.description}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                      <Tooltip
                        title={t("completeProject.mandatoryField")}
                        placement="top"
                        arrow
                      >
                        <LocalizationProvider
                          dateAdapter={AdapterDateFns}
                          locale={esLocale}
                        >
                          <DatePicker
                            label={
                              <span>
                                {t("completeProject.label.startDate")}{" "}
                                <span style={{color: "red"}}>*</span>
                              </span>
                            }
                            value={startDate}
                            onChange={(newValue) => setStartDate(newValue)}
                            minDate={new Date()}
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                fullWidth
                                error={Boolean(errors.startDate)}
                                helperText={errors.startDate}
                              />
                            )}
                          />
                        </LocalizationProvider>
                      </Tooltip>
                    </Grid>

                    {[
                      {
                        key: "location",
                        value: location,
                        setter: setLocation,
                        editable: true,
                        required: true,
                      },
                      {
                        key: "postalCode",
                        value: postalCode,
                        setter: setPostalCode,
                        editable: true,
                        required: true,
                      },
                      {
                        key: "address",
                        value: address,
                        setter: setAddress,
                        editable: true,
                        required: true,
                      },
                      {
                        key: "city",
                        value: city,
                        setter: setCity,
                        editable: false,
                        required: false,
                      },
                      {
                        key: "country",
                        value: country,
                        setter: setCountry,
                        editable: false,
                        required: false,
                      },
                    ].map((field, i) => (
                      <Grid item xs={12} sm={6} key={i}>
                        {field.key === "postalCode" ? (
                          <Tooltip
                            title={t("completeProject.mandatoryField")}
                            placement="top"
                            arrow
                          >
                            <TextField
                              fullWidth
                              error={Boolean(errors.postalCode)}
                              helperText={errors.postalCode}
                              label={
                                <span>
                                  {t("completeProject.label.postalCode")}{" "}
                                  <span
                                    style={{
                                      color: "red",
                                    }}
                                  >
                                    *
                                  </span>
                                </span>
                              }
                              value={postalCode}
                              onChange={async (e) => {
                                const value = e.target.value;

                                // Solo permitir hasta 5 cifras numéricas
                                if (!/^\d{0,5}$/.test(value)) return;

                                setPostalCode(value);

                                // Validar solo si hay 5 dígitos, ciudad y país
                                if (value.length === 5 && city && country) {
                                  const isValid =
                                    await validatePostalCodeMatchesCity(
                                      value,
                                      location,
                                      country
                                    );

                                  if (!isValid) {
                                    setErrors((prev) => ({
                                      ...prev,
                                      postalCode: t(
                                        "completeProject.errors.postalCodeMismatch"
                                      ),
                                    }));
                                  } else {
                                    setErrors((prev) => {
                                      const copy = {
                                        ...prev,
                                      };
                                      delete copy.postalCode;
                                      return copy;
                                    });
                                  }
                                } else if (value.length < 5) {
                                  setErrors((prev) => ({
                                    ...prev,
                                    postalCode: t(
                                      "completeProject.errors.postalCodeFormat"
                                    ),
                                  }));
                                }
                              }}
                            />
                          </Tooltip>
                        ) : field.key === "location" ? (
                          <Autocomplete
                            freeSolo
                            options={localityOptions}
                            value={field.value}
                            onInputChange={(event, newValue) =>
                              field.setter(newValue)
                            }
                            renderInput={(params) => (
                              <TextField
                                {...params}
                                fullWidth
                                error={Boolean(errors[field.key])}
                                helperText={errors[field.key]}
                                label={
                                  <span>
                                    {t(`completeProject.label.${field.key}`)}{" "}
                                    {field.required && (
                                      <span
                                        style={{
                                          color: "red",
                                        }}
                                      >
                                        *
                                      </span>
                                    )}
                                  </span>
                                }
                              />
                            )}
                          />
                        ) : field.editable ? (
                          <Tooltip
                            title={t("completeProject.mandatoryField")}
                            placement="top"
                            arrow
                          >
                            <TextField
                              fullWidth
                              error={Boolean(errors[field.key])}
                              helperText={errors[field.key]}
                              label={
                                <span>
                                  {t(`completeProject.label.${field.key}`)}{" "}
                                  {field.required && (
                                    <span
                                      style={{
                                        color: "red",
                                      }}
                                    >
                                      *
                                    </span>
                                  )}
                                </span>
                              }
                              value={field.value}
                              onChange={(e) => field.setter(e.target.value)}
                            />
                          </Tooltip>
                        ) : (
                          <TextField
                            fullWidth
                            error={Boolean(errors[field.key])}
                            helperText={errors[field.key]}
                            label={t(`completeProject.label.${field.key}`)}
                            value={field.value}
                            InputProps={{
                              disabled: true,
                            }}
                          />
                        )}
                      </Grid>
                    ))}
                  </Grid>
                  {renderedSpecGroups}

                  <Box sx={{mt: 3}}>
                    <Typography variant="subtitle1" sx={{mb: 1}}>
                      {t("completeProject.label.selectTax")}
                    </Typography>
                    <RadioGroup
                      value={selectedTax}
                      onChange={(e) => {
                        const selected = parseFloat(e.target.value);
                        setSelectedTax(selected);

                        if (project?.totalPrice) {
                          const total = (
                            project.totalPrice *
                            (1 + selected)
                          ).toFixed(2);
                          setTotalWithTax(total);
                        }
                      }}
                    >
                      {ivaRates.map((rate, index) => (
                        <Box key={index} display="flex" alignItems="center">
                          <FormControlLabel
                            value={rate.taxes}
                            control={<Radio />}
                            label={`${(rate.taxes * 100).toFixed(0)}%`}
                          />

                          {(rate.info || rate.link) && (
                            <IconButton
                              size="small"
                              onClick={() => {
                                setTaxInfo({
                                  info: rate.info || "",
                                  link: rate.link || "",
                                });
                                setInfoOpen(true);
                              }}
                            >
                              <InfoOutlinedIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      ))}
                    </RadioGroup>
                  </Box>

                  <Box display="flex" justifyContent="flex-end" mt={4}>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={handleConfirmReservation}
                      size="medium"
                      sx={{
                        backgroundColor: "#003366",
                        fontWeight: "bold",
                        fontSize: "1rem",
                        textTransform: "none",
                        borderRadius: 2,
                        color: "#FF6600",
                        px: 2,
                        py: 0.5,
                        "&:hover": {
                          backgroundColor: "#FF6600",
                          color: "#003366",
                        },
                      }}
                      disabled={!isFormValid || submitting}
                    >
                      {t("completeProject.continue")}
                    </Button>
                  </Box>
                </CardContent>
              </Box>
            </Box>
          </Card>
        </Container>
        <Dialog open={infoOpen} onClose={() => setInfoOpen(false)}>
          <DialogTitle>{t("completeProject.taxInfoTitle")}</DialogTitle>
          <DialogContent>
            {taxInfo && (taxInfo.info || taxInfo.link) ? (
              <Typography variant="body1" gutterBottom>
                {taxInfo.info || ""}
                {taxInfo.link && (
                  <>
                    {" "}
                    <a
                      href={taxInfo.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "#1976d2",
                        textDecoration: "underline",
                        marginLeft: 4,
                      }}
                    >
                      {t("completeProject.taxInfoLinkText") || "Ver reglamento"}
                    </a>
                  </>
                )}
              </Typography>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {t("completeProject.noTaxInfo") ||
                  "No hay información adicional disponible."}
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setInfoOpen(false)}>{t("close")}</Button>
          </DialogActions>
        </Dialog>
      </Box>
      <Footer />
    </Box>
  );
};

export default CompleteProjectPage;
