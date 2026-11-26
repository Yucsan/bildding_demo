import React, { useEffect, useState, useCallback, useContext } from "react";
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  Button,
  Stack,
  CircularProgress,
  Snackbar,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import MuiAlert from '@mui/material/Alert';
import Slide from "@mui/material/Slide";
import HideOnScroll from "../Toolbar";
import Footer from "../Footer";
import ServicesAccordion from "../services/ServicesAccordion";
import FormBidderCost from "./FormBidderCost";
import {
  serviceOptions as fetchServiceOptions,
  Services as fetchCatalog,
} from "../services/Data";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config";
import { useTranslation } from "react-i18next";

const mapBackendService = (s) => ({
  bidderServiceId: s.bidderServiceId,
  id: s.serviceId,
  bidderName: s.bidderName,
  subservice: s.name,
  name: s.name,
  parentName: s.parentName,
  measurement_unit: s.priceUnit,
  config: {
    cantidad: s.price?.toString() ?? "",
    respuestas: (s.options || []).map((o) => ({
      optionId: o.optionId,
      incremento: o.price.toString(),
      bidderServiceOptionId: o.id,
    })),
  },
});

function SlideTransition(props) {
  return <Slide {...props} direction="left" />;
}

export default function BidderCost() {
  const [loading, setLoading] = useState(true);
  const [myServices, setMyServices] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [serviceOptionsData, setServiceOptionsData] = useState([]);

  const { auth } = useContext(AuthContext);
  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));
  const { t } = useTranslation();
  const [originalServices, setOriginalServices] = useState([]);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState('error');

  // helpers
  const isNew = (s) => !originalServices.some((o) => o.id === s.id);
  const isRemoved = (o) => !myServices.some((s) => s.id === o.id);
  const isChanged = (s) => {
    const orig = originalServices.find((o) => o.id === s.id);
    if (!orig) return false;
    return (
      orig.config.cantidad !== s.config.cantidad ||
      JSON.stringify(orig.config.respuestas) !==
      JSON.stringify(s.config.respuestas)
    );
  };

  useEffect(() => {
    if (!auth.token) return;

    (async () => {
      try {
        const servicesData = await fetchCatalog();
        const res = await fetch(
          `${API_URL}/bidder-services/bidder/sub-services`,
          {
            headers: { Authorization: `Bearer ${auth.token}` },
          }
        );

        let mapped = [];
        if (res.ok) {
          const data = await res.json();
          mapped = data.map(mapBackendService);

          setMyServices(mapped);
          setOriginalServices(
            mapped.map((s) => ({
              ...s,
              config: {
                ...s.config,
                respuestas: [...s.config.respuestas],
              },
            }))
          );

          const updatedCatalog = syncCatalogWithMyServices(
            servicesData,
            mapped
          );
          setCatalog(updatedCatalog);
        }

        const optionsByService = {};
        await Promise.all(
          mapped.map(async (s) => {
            const optRes = await fetch(
              `${API_URL}/services/options/by-service/${s.id}`,
              { headers: { Authorization: `Bearer ${auth.token}` } }
            );
            if (optRes.ok) {
              const opts = await optRes.json();

              optionsByService[s.id] = opts.filter((o) => o.increment === true);
            }
          })
        );
        setServiceOptionsData(optionsByService);
        console.log("📘 optionsByService tabiques:", optionsByService);

        const optsRes = await fetch(
          `${API_URL}/bidder-service-options/by-bidder`,
          { headers: { Authorization: `Bearer ${auth.token}` } }
        );
        const optsList = await optsRes.json();

        const optsByBsId = {};
        optsList.forEach((o) => {
          if (!optsByBsId[o.bidderServiceId])
            optsByBsId[o.bidderServiceId] = [];
          optsByBsId[o.bidderServiceId].push({
            bidderServiceOptionId: o.id,
            optionId: o.optionId,
            incremento: o.price.toString(),

            textoIncremento: o.textoIncremento,
          });
        });

        const withAnswers = mapped.map((s) => ({
          ...s,
          config: {
            ...s.config,
            respuestas: optsByBsId[s.bidderServiceId] ?? [],
          },
        }));

        setOriginalServices(JSON.parse(JSON.stringify(withAnswers)));
        setMyServices(withAnswers);
      } catch (err) {
        console.error(err);
        setOpenSnackbar({ open: true, msg: t("bidderCost_error_loading"), severity: "error" });
      } finally {
        setLoading(false);
      }
    })();
  }, [auth.token, t]);

  const syncCatalog = (nextServices) =>
    setCatalog((prev) =>
      prev.map((cat) => ({
        ...cat,
        subServices: cat.subServices.map((ss) => ({
          ...ss,
          selected: nextServices.some((svc) => svc.id === ss.id),
        })),
      }))
    );

  const syncCatalogWithMyServices = (catalogData, myServicesData) => {
    return catalogData.map((cat) => ({
      ...cat,
      subServices: cat.subServices.map((sub) => ({
        ...sub,
        selected: myServicesData.some((s) => s.id === sub.id),
      })),
    }));
  };

  const handleServiceToggle = async (parentId, subId) => {
    const parent = catalog.find((c) => c.id === parentId);
    const sub = parent?.subServices.find((s) => s.id === subId);
    if (!sub) return;

    setMyServices((prev) => {
      const exists = prev.some((s) => s.id === subId);
      const next = exists
        ? prev.filter((s) => s.id !== subId)
        : [
          ...prev,
          {
            id: sub.id,
            parentId,
            name: sub.name,
            parentName: parent.name,
            measurement_unit: sub.measurement_unit,
            config: { cantidad: "", respuestas: [] },
          },
        ];

      syncCatalog(next);
      return next;
    });

    const alreadyLoaded = !!serviceOptionsData[subId];
    if (!alreadyLoaded) {
      try {
        const res = await fetch(
          `${API_URL}/services/options/by-service/${subId}`,
          {
            headers: { Authorization: `Bearer ${auth.token}` },
          }
        );

        if (res.ok) {
          const options = await res.json();
          setServiceOptionsData((prev) => ({
            ...prev,
            [subId]: options,
          }));
        }
      } catch (e) {
        console.error("❌ Error cargando opciones para el nuevo servicio", e);
      }
    }
  };

  const handleFormChange = useCallback(
    (id, newCfg) =>
      setMyServices((prev) =>
        prev.map((s) => (s.id === id ? { ...s, config: newCfg } : s))
      ),
    []
  );

  const handleDelete = (id) => {
    setMyServices((prev) => {
      const next = prev.filter((s) => s.id !== id);
      syncCatalog(next);
      return next;
    });
  };

  const handleSave = async () => {
    try {
      /* NUEVOS  -------------------------------------------------------- */
      const nuevos = myServices.filter(isNew);

      for (const s of nuevos) {
        const res = await fetch(`${API_URL}/bidder-services/service`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify({
            serviceId: s.id,
            price: parseFloat(s.config.cantidad || 0),
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message);
        }

        const list = await res.json();
        const created = list.find((c) => c.serviceId === s.id);

        if (created) {
          s.bidderServiceId = created.bidderServiceId;
          s.isNew = false;
        }
      }

      /* MODIFICADOS  --------------------------------------------------- */
      const modificados = myServices.filter(isChanged);

      if (modificados.length) {
        const putBody = modificados.map((s) => ({
          bidderServiceId: s.bidderServiceId,
          price: parseFloat(s.config.cantidad || 0),
        }));

        const res = await fetch(`${API_URL}/bidder-services/update`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify(putBody),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message);
        }
      }

      /* OPCIONES -------------------------------------------------- */
      const payloadOptions = myServices.flatMap((s) =>
        (s.config.respuestas || []).map((r) => ({
          id: r.bidderServiceOptionId,
          bidderServiceId: s.bidderServiceId,
          optionId: r.optionId,
          price: parseFloat(r.incremento || "0"),
        }))
      );

      if (payloadOptions.length) {
        const res = await fetch(`${API_URL}/bidder-service-options/upsert`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${auth.token}`,
          },
          body: JSON.stringify(payloadOptions),
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message);
        }
      }

      /* ELIMINADOS  ---------------------------------------------------- */
      const eliminados = originalServices.filter(isRemoved);
      if (eliminados.length) {
        await Promise.all(
          eliminados.map((e) =>
            fetch(`${API_URL}/bidder-services/${e.bidderServiceId}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${auth.token}` },
            })
          )
        );
      }

      /* Éxito*/
      setOriginalServices(
        myServices.map((s) => ({
          ...s,
          config: {
            ...s.config,
            respuestas: [...s.config.respuestas],
          },
        }))
      );
      console.log("📘 myServices:", originalServices);

      setSnackbarMsg(t("bidderCost_save_success"));
      setSnackbarSeverity("success");
      setOpenSnackbar(true);
    } catch (err) {
      console.error("❌ Error al guardar tarifas:", err);
      const msg = err?.message || t('bidderCost_save_error');
      setSnackbarMsg(msg);
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  };

  //Circulo de carga
  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }
  console.log("📘 serviceOptionsData:", serviceOptionsData);
  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#fff",
      }}
    >
      <HideOnScroll hasBanner={false} />
      <Box sx={{ pt: "109px", pb: 4, flex: 1 }}>
        <Container maxWidth="xl">
          <Grid container spacing={3}>
            {!isSmallScreen && (
              <Grid item xs={12} md={3}>
                <ServicesAccordion
                  services={catalog}
                  onServiceToggle={handleServiceToggle}
                />
              </Grid>
            )}

            <Grid item xs={12} md={isSmallScreen ? 12 : 9}>
              {isSmallScreen && (
                <Box sx={{ mb: 3 }}>
                  <ServicesAccordion
                    services={catalog}
                    onServiceToggle={handleServiceToggle}
                  />
                </Box>
              )}

              <Paper
                sx={{
                  p: 2,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography variant="h5" fontWeight="bold">
                  {t("bidderCost_title")}
                </Typography>

                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={myServices.length === 0}
                  >
                    {t("bidderCost_button_save")}
                  </Button>
                </Stack>
              </Paper>

              {myServices.length === 0 ? (
                <Paper
                  sx={{ p: 4, textAlign: "center", color: "text.secondary" }}
                >
                  <Typography>{t("bidderCost_no_services")}</Typography>
                </Paper>
              ) : (
                <Box sx={{ maxHeight: 800, overflowY: "auto", pr: 1 }}>
                  {myServices.map((s) => (
                    <FormBidderCost
                      key={s.id}
                      servicio={s}
                      options={serviceOptionsData}
                      onDelete={() => handleDelete(s.id)}
                      onChange={(id, newCfg) => handleFormChange(id, newCfg)}
                    />
                  ))}
                </Box>
              )}
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Footer />

      <Snackbar
        open={openSnackbar}
        onClose={() => setOpenSnackbar(false)}
        autoHideDuration={3000}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        TransitionComponent={SlideTransition}
      >
        <MuiAlert
          onClose={() => setOpenSnackbar(false)}
          severity={snackbarSeverity}
          variant="filled"
          sx={{
            width: "100%",
            borderRadius: 2,
            boxShadow: "0 6px 12px rgba(0,0,0,0.15)",
          }}
        >
          {snackbarMsg}
        </MuiAlert>
      </Snackbar>
    </Box>
  );
}
