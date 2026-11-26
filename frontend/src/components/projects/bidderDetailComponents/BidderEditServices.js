import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Container,
  Grid,
  Paper,
  Typography,
  CircularProgress,
  Button,
  Snackbar,
  Stack,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import HideOnScroll from "../../Toolbar";
import Footer from "../../Footer";
import ServicesAccordion from "../../services/ServicesAccordion";
import FormService from "../../services/FormService";
import { Services, serviceOptions } from "../../services/Data";
import { API_URL } from "../../../config";
import { AuthContext } from "../../../context/AuthContext";

const BidderEditServices = () => {
  const { projectId, bidderId } = useParams();
  const { auth } = useContext(AuthContext);

  const [services, setServices] = useState([]);
  const [selectedForms, setSelectedForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("error");
  const [serviceOptionsData, setServiceOptionsData] = useState([]);

  // Cargar servicios del bidder y del proyecto
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      // 1. Carga todos los servicios de este bidder
      const allServices = await Services(bidderId);

      // 2. Carga los servicios seleccionados en el proyecto
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const project = await res.json();
      // project.services: [{serviceId, measurement}]
      // Marca los subservicios seleccionados y sus cantidades
      const selected = [];
      const merged = allServices.map((service) => ({
        ...service,
        subServices: service.subServices.map((sub) => {
          const found = project.services?.find((s) => s.serviceId === sub.id);
          if (found) {
            selected.push({
              id: sub.id,
              parentId: service.id,
              name: sub.name,
              parentName: service.name,
              measurement_unit: sub.measurement_unit,
              config: { cantidad: found.measurement.toString(), respuestas: [] },
            });
          }
          return {
            ...sub,
            selected: !!found,
            cantidad: found ? found.measurement.toString() : "",
          };
        }),
      }));
      setServices(merged);
      setSelectedForms(selected);
      setLoading(false);
    };
    if (bidderId && projectId) fetchData();
  }, [bidderId, projectId]);

  // Carga opciones dinámicas para los servicios
  useEffect(() => {
    serviceOptions()
      .then((data) => setServiceOptionsData(data))
      .catch((error) => {
        console.error("Error al cargar opciones dinámicas:", error);
        setServiceOptionsData([]);
      });
  }, []);

  // Sincroniza selección del acordeón con el formulario
  const handleServiceToggle = (subServiceId, checked, parentService) => {
    // Si parentService no viene, lo buscamos
    let parent = parentService;
    if (!parent) {
      parent = services.find(s =>
        s.subServices.some(sub => sub.id === subServiceId)
      );
    }
    if (!parent) return; // Si aún no lo encuentra, salimos

    setServices(prev =>
      prev.map(service =>
        service.id === parent.id
          ? {
              ...service,
              subServices: service.subServices.map(sub =>
                sub.id === subServiceId ? { ...sub, selected: checked } : sub
              ),
            }
          : service
      )
    );

    if (checked) {
      // Añadir al formulario si no existe
      const sub = parent.subServices.find(s => s.id === subServiceId);
      if (!sub) return;
      setSelectedForms(prev =>
        prev.some(f => f.id === subServiceId)
          ? prev
          : [
              ...prev,
              {
                id: sub.id,
                parentId: parent.id,
                name: sub.name,
                parentName: parent.name,
                measurement_unit: sub.measurement_unit,
                config: { cantidad: "", respuestas: [] },
              },
            ]
      );
    } else {
      // Quitar del formulario
      setSelectedForms(prev => prev.filter(f => f.id !== subServiceId));
    }
  };

  // Maneja el cambio de cantidad en el formulario
  const handleFormChange = (id, newConfig) => {
    setSelectedForms((prev) =>
      prev.map((f) => (f.id === id ? { ...f, config: newConfig } : f))
    );
    setServices((prev) =>
      prev.map((service) => ({
        ...service,
        subServices: service.subServices.map((sub) =>
          sub.id === id
            ? { ...sub, cantidad: newConfig.cantidad }
            : sub
        ),
      }))
    );
  };

  // Guarda los cambios
  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      // Actualiza las cantidades de los servicios en el proyecto
      const payload = selectedForms.map((f) => ({
        serviceId: f.id,
        measurement: parseFloat(f.config.cantidad),
      }));
      const res = await fetch(`${API_URL}/projects/${projectId}/update-services`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Error al guardar los servicios");
      setSnackbarMsg("Servicios actualizados correctamente");
      setSnackbarSeverity("success");
      setOpenSnackbar(true);
    } catch (err) {
      setSnackbarMsg("Error al guardar los servicios");
      setSnackbarSeverity("error");
      setOpenSnackbar(true);
    }
  };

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
            {/* Sidebar acordeón de servicios */}
            <Grid item xs={12} md={3}>
              <ServicesAccordion
                services={services}
                onServiceToggle={handleServiceToggle}
              />
            </Grid>
            {/* Formulario de cantidades */}
            <Grid item xs={12} md={9}>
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
                  Servicios seleccionados del proyecto
                </Typography>
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={selectedForms.length === 0}
                  >
                    Guardar
                  </Button>
                </Stack>
              </Paper>
              {selectedForms.length === 0 ? (
                <Paper
                  sx={{ p: 4, textAlign: "center", color: "text.secondary" }}
                >
                  <Typography>No hay servicios seleccionados en este proyecto.</Typography>
                </Paper>
              ) : (
                <Box sx={{ maxHeight: 800, overflowY: "auto", pr: 1 }}>
                  {selectedForms.map((form) => (
                    <FormService
                      key={form.id}
                      servicio={form}
                      options={serviceOptionsData}
                      onDelete={null}
                      onChange={handleFormChange}
                      errores={{}}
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
};

export default BidderEditServices;