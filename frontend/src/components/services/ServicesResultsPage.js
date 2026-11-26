import React, {useEffect, useState, useContext} from "react";
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Typography,
  Stack,
  Chip,
  Rating,
  Divider,
  Button,
  IconButton,
  Container,
  Alert,
  Paper,
} from "@mui/material";
import {FilterList as FilterIcon, Sort as SortIcon} from "@mui/icons-material";
import FilterDialog from "../dialogs/FilterDialog";
import SortDialog from "../dialogs/SortDialog";
import CircularProgress from "@mui/material/CircularProgress";
import InfoIcon from "@mui/icons-material/Info";
//import ConfirmBidderDialog from "../dialogs/ConfirmBidderDialog";
import ConfirmSelectDialog from "../dialogs/ConfirmBidderDialog";
import {useLocation, useNavigate} from "react-router-dom";
import Footer from "../Footer";
import HideOnScroll from "../Toolbar";
import {fetchProfessionalsPost} from "./Data";
import {API_URL} from "../../config";
import {AuthContext} from "../../context/AuthContext";
import {useMemo} from "react";
import {SESSION_KEYS} from "../../constants/ServiceConstants";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import {useTranslation} from "react-i18next";
const ServicesResultsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedForms = location.state?.selectedForms || [];
  const {auth} = useContext(AuthContext);
  const [bidders, setBidders] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bidderToSelect, setBidderToSelect] = useState(null);
  const [loadingSelect, setLoadingSelect] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(0);
  const [openFilter, setOpenFilter] = useState(false);
  const [openSort, setOpenSort] = useState(false);
  const [sortBy, setSortBy] = useState("average_ranking");
  const [minRating, setMinRating] = useState(0);
  const filtrosActivos = minRating > 0;
  const {t} = useTranslation();

  const limpiarFiltros = () => {
    setMinRating(0);
    setSortBy("rating");
  };

  const handleApplyFilters = () => {
    setPage(0); // reinicia la paginación
  };

  const bidderId = bidderToSelect?.id;
  const price = bidderToSelect?.price;

  useEffect(() => {
    const fetchBidders = async () => {
      setIsLoading(true);
      try {
        const city = selectedForms[0]?.city || "Sevilla";
        const serviceIds = selectedForms.map((s) => s.id);

        const {bidders, totalPages} = await fetchProfessionalsPost(
          page,
          sortBy,
          selectedForms,
          minRating
        );

        const enriched = await Promise.all(
          bidders.map(async (b) => {
            let blobUrl = null;
            try {
              const listRes = await fetch(`${API_URL}/images/${b.id}`);
              if (listRes.ok) {
                const imgs = await listRes.json();
                const prof = imgs.find((i) => i.type === "PROFILE");
                if (prof) {
                  const rawRes = await fetch(
                    `${API_URL}/images/${prof.id}/public-raw`
                  );
                  if (rawRes.ok) {
                    const blob = await rawRes.blob();
                    blobUrl = URL.createObjectURL(blob);
                  }
                }
              }
            } catch (err) {
              console.error("Error fetching profile image:", err);
            }
            return {...b, profileImageUrl: blobUrl || b.profileImageUrl};
          })
        );

        setBidders(enriched);
        setTotalPages(totalPages);
      } catch (err) {
        console.error("❌ Error al cargar profesionales:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBidders();
  }, [page, sortBy, selectedForms, minRating]);

  const handleBack = () => {
    navigate("/services");
  };
  const safeToFixed = (value, number) => {
    if (typeof value === "number") return value.toFixed(number);
    return "0.00";
  };

  const handleSeleccionarBidder = async () => {
    const projectId = sessionStorage.getItem(SESSION_KEYS.projectId); // 👈 Esto debe ir arriba
    const token = auth?.token;
    const bidderId = bidderToSelect?.id;
    const price = bidderToSelect?.price;

    console.log("✅ handleSeleccionarBidder triggered");
    console.log("🧪 Datos que se enviarán:", {
      projectId,
      token,
      bidderId,
      price,
    });

    if (!projectId || !token || !bidderToSelect?.id) return;
    setLoadingSelect(true);
    try {
      const res = await fetch(
        `${API_URL}/projects/${projectId}/select-bidder`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            bidderId: bidderToSelect.id,
            price: bidderToSelect.price,
          }),
        }
      );
      if (res.ok) {
        setDialogOpen(false);
        navigate(`/project/summary/${projectId}`);
      }
    } catch (err) {
      console.error("❌ Error en la petición:", err);
    } finally {
      setLoadingSelect(false);
    }
  };

  return (
    <Box sx={{minHeight: "100vh", bgcolor: "#fff"}}>
      <HideOnScroll hasBanner={false} onMenuClick={() => {}} />

      <Container sx={{pt: "109px"}} maxWidth="xl">
        <Button
          onClick={handleBack}
          variant="contained"
          size="small"
          sx={{
            mb: 2,
            borderRadius: 2,
            textTransform: "none",
            fontWeight: "bold",
            backgroundColor: "#003366",
            color: "#fff",
            px: 2,
            py: 0.5,
            fontSize: "0.85rem",
            "&:hover": {
              backgroundColor: "#004488",
            },
          }}
        >
          {t("servicesResults.backToForm")}
        </Button>
        <Box
          sx={{
            display: "flex",
            flexDirection: {xs: "column", md: "row"}, // Responsive
            gap: 3,
            mt: 4,
          }}
        >
          {/* Columna izquierda - Servicios seleccionados */}
          <Box
            sx={{
              width: {xs: "100%", md: 280},
              display: "block",
              position: {xs: "static", md: "sticky"},
              top: 120,
              alignSelf: "flex-start",
              height: "fit-content",
              mb: {xs: 2, md: 0}, // margen en móvil para separar de las cards
            }}
          >
            <Box
              sx={{
                px: 2,
                py: 1,
                borderLeft: "4px solid #FF6600",
                bgcolor: "#f9f9f9",
                borderRadius: 1,
              }}
            >
              <Typography
                variant="subtitle1"
                fontWeight="bold"
                gutterBottom
                sx={{color: "#003366", mb: 3}}
              >
                {t("servicesResults.selectedServices")}
              </Typography>
              <Stack divider={<Divider />} spacing={1.5} sx={{mb: 2}}>
                {selectedForms.map((service) => (
                  <Typography key={service.id} variant="body2">
                    {service.name} – {service.config.cantidad}{" "}
                    {service.measurement_unit}
                  </Typography>
                ))}
              </Stack>
            </Box>
          </Box>

          {/* Columna derecha - Cards de resultados */}
          <Box sx={{flex: 1}}>
            {/* FILTROS Y ORDEN */}
            <Paper
              sx={{
                p: 2,
                mb: 3,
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
                <Button
                  onClick={() => setOpenFilter(true)}
                  variant="text"
                  startIcon={<FilterIcon />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 500,
                    fontSize: "0.95rem",
                    borderRadius: 2,
                    px: 1.5,
                    color: filtrosActivos ? "#FF6600" : "#003366",
                  }}
                >
                  {t("servicesPage_filter")}
                </Button>
                <Button
                  onClick={() => setOpenSort(true)}
                  variant="text"
                  startIcon={<SortIcon />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 500,
                    fontSize: "0.95rem",
                    borderRadius: 2,
                    px: 1.5,
                    color: sortBy !== "rating" ? "#FF6600" : "#003366",
                  }}
                >
                  {t("servicesPage_sort")}
                </Button>
                <FilterDialog
                  open={openFilter}
                  onClose={() => setOpenFilter(false)}
                  minRating={minRating}
                  setMinRating={setMinRating}
                  onApply={handleApplyFilters}
                />

                <SortDialog
                  open={openSort}
                  onClose={() => setOpenSort(false)}
                  sortBy={sortBy}
                  handleSortChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(0);
                  }}
                />

                {minRating > 0 && (
                  <Chip
                    label={t("servicesPage_chip_rating", {minRating})}
                    onDelete={() => setMinRating(0)}
                    color="warning"
                    variant="outlined"
                    size="small"
                  />
                )}
                {filtrosActivos && (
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
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: "#003366",
                mb: 2,
                fontSize: {xs: "1rem", md: "1.2rem"}, // Más pequeño en xs
                letterSpacing: "0.3px",
              }}
            >
              {t("servicesResults.title")}
            </Typography>
            {isLoading ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  minHeight: 200,
                }}
              >
                <CircularProgress size={48} />
              </Box>
            ) : bidders.length === 0 ? (
              <Box sx={{mt: 2}}>
                <Typography variant="body1" color="text.secondary" sx={{mb: 2}}>
                  {t("servicesResults.noProfessionals")}
                </Typography>
                <Alert
                  severity="info"
                  icon={<InfoIcon fontSize="inherit" />}
                  sx={{
                    bgcolor: "#e8f4fd",
                    color: "#003366",
                    borderLeft: "4px solid #2196f3",
                  }}
                >
                  {t("servicesResults.suggestion")}
                </Alert>
              </Box>
            ) : (
              bidders.map((bidder) => {
                // IDs de servicios seleccionados por el usuario
                const selectedServiceIds = selectedForms.map((s) => s.id);

                // Filtrar otros servicios del bidder
                const otherServices = (bidder?.services || []).filter(
                  (s) => !selectedServiceIds.includes(s.id)
                );

                return (
                  <>
                    <Card
                      key={bidder.bidderId}
                      sx={{
                        width: "100%",
                        display: {xs: "none", md: "flex"}, // SOLO escritorio
                        flexDirection: "row",
                        mb: 2,
                        p: 2,
                        boxShadow: 2,
                        borderRadius: 2,
                      }}
                    >
                      <CardMedia
                        component="img"
                        sx={{
                          width: {xs: 100, sm: 120, md: 140}, // Tamaño fijo para xs y sm
                          height: {xs: 100, sm: 120, md: 140},
                          objectFit: "cover",
                          objectPosition: "center",
                          borderRadius: 1,
                          alignSelf: "center", // centra verticalmente en layout horizontal
                          flexShrink: 0, // evita que se achique al encoger
                        }}
                        image={bidder.profileImageUrl || "/placeholder.jpg"}
                        alt={bidder?.name}
                      />

                      <Box
                        sx={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          p: 2,
                        }}
                      >
                        <CardContent sx={{p: 3}}>
                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                          >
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
                              }}
                            >
                              {bidder?.companyName
                                ? bidder.companyName
                                : `${bidder.name} ${bidder.surname || ""}`}
                            </Typography>

                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{
                                mt: 1,
                                display: {xs: "none", md: "flex"}, // visible solo en md y superior
                              }}
                            >
                              <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => navigate(`/bidder/${bidder.id}`)}
                                size="small"
                                sx={{
                                  borderColor: "#003366",
                                  color: "#003366",
                                  fontWeight: "bold",
                                  fontSize: "0.8rem",
                                  textTransform: "none",
                                  borderRadius: 2,
                                  px: 2,
                                  py: 0.5,
                                  "&:hover": {
                                    backgroundColor: "#fff",
                                    color: "#FF6600",
                                    borderColor: "#FF6600",
                                  },
                                }}
                              >
                                {t("servicesResults.profileButton")}
                              </Button>
                              <Button
                                fullWidth
                                variant="contained"
                                onClick={() => {
                                  setBidderToSelect({
                                    id: bidder.id,
                                    name: bidder.companyName
                                      ? bidder.companyName
                                      : `${bidder.name} ${
                                          bidder.surname || ""
                                        }`.trim(),
                                    price: bidder.price,
                                  });

                                  setDialogOpen(true);
                                }}
                                size="small"
                                sx={{
                                  backgroundColor: "#003366",
                                  fontWeight: "bold",
                                  fontSize: "0.8rem",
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
                              >
                                {t("servicesResults.selectButton")}
                              </Button>
                            </Stack>
                          </Stack>
                          <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            sx={{my: 1}}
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
                              {safeToFixed(bidder?.averageRating, 1)}
                            </Box>

                            <Rating
                              value={bidder?.averageRating || 0}
                              readOnly
                              size="small"
                            />
                            <Typography variant="body2" color="text.secondary">
                              ({bidder?.reviewCount || 0} opiniones)
                            </Typography>
                          </Stack>
                          {Array.isArray(bidder.parentServices) &&
                            bidder.parentServices.length > 0 &&
                            (() => {
                              const otherServices =
                                bidder.parentServices.filter(
                                  (parentName) =>
                                    !selectedForms.some(
                                      (sel) =>
                                        sel.parentName?.toLowerCase() ===
                                        parentName.toLowerCase()
                                    )
                                );

                              return otherServices.length > 0 ? (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{mb: 1}}
                                >
                                  También ofrece servicios de:{" "}
                                  {otherServices
                                    .slice(0, 4)
                                    .map((name) =>
                                      name
                                        .toLowerCase()
                                        .split(" ")
                                        .map(
                                          (word) =>
                                            word.charAt(0).toUpperCase() +
                                            word.slice(1)
                                        )
                                        .join(" ")
                                    )
                                    .join(", ")}
                                  {otherServices.length > 4 ? "..." : ""}
                                </Typography>
                              ) : null;
                            })()}

                          <Stack
                            direction={{xs: "column", sm: "row"}}
                            spacing={1}
                            alignItems={{xs: "flex-start", sm: "center"}}
                            justifyContent="space-between"
                            flexWrap="wrap"
                            sx={{mb: 2}}
                          >
                            {/* Chips de información */}
                            <Stack direction="row" spacing={1} flexWrap="wrap">
                              <Chip
                                label={`${t("servicesResults.projects")}: ${
                                  bidder?.completedProjects
                                }`}
                                size="small"
                              />
                            </Stack>

                            {/* Precio Total */}
                            <Typography
                              variant="h5"
                              sx={{
                                color: "#FF6600",
                                fontWeight: "bold",
                                mt: {xs: 2, sm: 1, md: 0}, // más espacio arriba en xs
                                textAlign: {xs: "left", sm: "right"}, // alineado a la izquierda en xs
                              }}
                            >
                              {safeToFixed(bidder.price, 2)}{" "}
                              {t("servicesResults.priceSuffix")}
                            </Typography>
                          </Stack>
                        </CardContent>
                      </Box>
                    </Card>

                    <Card
                      key={`mobile-${bidder.bidderId}`}
                      sx={{
                        width: "100%",
                        display: {xs: "flex", md: "none"}, // SOLO móvil
                        flexDirection: "column",
                        mb: 2,
                        p: 2,
                        boxShadow: 2,
                        borderRadius: 2,
                      }}
                    >
                      {/* Fila Foto + Nombre */}
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 2,
                          mb: 2,
                        }}
                      >
                        <CardMedia
                          component="img"
                          sx={{
                            width: 80,
                            height: 80,
                            borderRadius: 1,
                            objectFit: "cover",
                            objectPosition: "center",
                          }}
                          image={bidder?.profileImageUrl || "/placeholder.jpg"}
                          alt={bidder?.name}
                        />
                        <Typography
                          variant="h6"
                          sx={{color: "#5f6471", fontWeight: "bold"}}
                        >
                          {bidder?.companyName
                            ? `${bidder.companyName} - ${bidder.name} ${
                                bidder.surname || ""
                              }`
                            : `${bidder.name} ${bidder.surname || ""}`}
                        </Typography>
                      </Box>

                      {/* Rating */}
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
                          {safeToFixed(bidder?.averageRating, 1)}
                        </Box>
                        <Rating
                          value={bidder?.averageRating || 0}
                          readOnly
                          size="small"
                        />
                        <Typography variant="body2" color="text.secondary">
                          ({bidder?.reviewCount || 0} opiniones)
                        </Typography>
                      </Stack>
                      {Array.isArray(bidder.parentServices) &&
                        bidder.parentServices.length > 0 && (
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{mb: 1}}
                          >
                            {t("servicesResults.alsoOffers")}:{" "}
                            {bidder.parentServices
                              .filter(
                                (parentName) =>
                                  !selectedForms.some(
                                    (sel) =>
                                      sel.parentName?.toLowerCase() ===
                                      parentName.toLowerCase()
                                  )
                              )
                              .slice(0, 4)
                              .map((name) =>
                                name
                                  .toLowerCase()
                                  .split(" ")
                                  .map(
                                    (word) =>
                                      word.charAt(0).toUpperCase() +
                                      word.slice(1)
                                  )
                                  .join(" ")
                              )
                              .join(", ")}
                            {bidder.parentServices.length > 4 ? "..." : ""}
                          </Typography>
                        )}
                      {/* Proyectos */}
                      <Stack
                        direction="row"
                        spacing={1}
                        flexWrap="wrap"
                        sx={{mb: 1}}
                      >
                        <Chip
                          label={`Proyectos: ${bidder?.completedProjects}`}
                          size="small"
                        />
                      </Stack>

                      {/* Precio */}
                      <Typography
                        variant="h6"
                        sx={{color: "#FF6600", fontWeight: "bold", mb: 2}}
                      >
                        {safeToFixed(bidder?.price, 2)} €
                      </Typography>

                      {/* Botones en columna */}
                      <Stack
                        direction="column"
                        spacing={1}
                        sx={{width: "100%"}}
                      >
                        <Button
                          variant="outlined"
                          onClick={() => navigate(`/bidder/${bidder.id}`)}
                          size="small"
                          sx={{
                            borderColor: "#003366",
                            color: "#003366",
                            fontWeight: "bold",
                            fontSize: "0.7rem",
                            textTransform: "none",
                            borderRadius: 2,
                            "&:hover": {
                              backgroundColor: "#fff",
                              color: "#FF6600",
                              borderColor: "#FF6600",
                            },
                          }}
                        >
                          {t("servicesResults.profileButton")}
                        </Button>
                        <Button
                          variant="contained"
                          onClick={() => {
                            setBidderToSelect({
                              id: bidder.bidderId,
                              name: bidder.name,
                              price: bidder.price,
                            });
                            setDialogOpen(true);
                          }}
                          size="small"
                          sx={{
                            backgroundColor: "#003366",
                            fontWeight: "bold",
                            fontSize: "0.7rem",
                            textTransform: "none",
                            borderRadius: 2,
                            color: "#FF6600",
                            "&:hover": {
                              backgroundColor: "#FF6600",
                              color: "#003366",
                            },
                          }}
                        >
                          {t("servicesResults.selectButton")}
                        </Button>
                      </Stack>
                    </Card>
                  </>
                );
              })
            )}
            <Box
              sx={{
                mt: 4,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Pagination
                count={totalPages}
                page={page + 1}
                onChange={(_, value) => setPage(value - 1)}
                variant="outlined"
                shape="rounded"
                size="small"
                sx={{
                  "& .MuiPaginationItem-root": {
                    minWidth: "28px",
                    height: "28px",
                    fontSize: "0.75rem",
                    borderColor: "#ddd",
                    color: "#666",
                  },
                  "& .MuiPaginationItem-root:hover": {
                    borderColor: "#999",
                    backgroundColor: "#f5f5f5",
                  },
                }}
                renderItem={(item) => (
                  <PaginationItem
                    {...item}
                    sx={{
                      borderRadius: "6px",
                      backgroundColor: item.selected
                        ? "#003366"
                        : "transparent",
                      color: item.selected ? "#fff" : "#003366",
                      borderColor: item.selected ? "#003366" : "#ddd",
                      "&:hover": {
                        backgroundColor: item.selected ? "#003366" : "#f5f5f5",
                        opacity: item.selected ? 0.9 : 1,
                      },
                    }}
                  />
                )}
              />
            </Box>
          </Box>
        </Box>
        <ConfirmSelectDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onConfirm={handleSeleccionarBidder}
          bidderName={bidderToSelect?.name}
        />
      </Container>
      <Footer />
    </Box>
  );
};

export default ServicesResultsPage;
