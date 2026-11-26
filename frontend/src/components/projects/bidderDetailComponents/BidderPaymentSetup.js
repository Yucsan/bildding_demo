import React, {useEffect, useState} from "react";
import {
  Box,
  Grid,
  Typography,
  CircularProgress,
  Card,
  CardContent,
  TextField,
  Select,
  MenuItem,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Button,
  LinearProgress,
} from "@mui/material";
import {AdapterDateFns} from "@mui/x-date-pickers/AdapterDateFns";
import {DatePicker, LocalizationProvider} from "@mui/x-date-pickers";
import esLocale from "date-fns/locale/es";
import {useContext} from "react";
import {AuthContext} from "../../../context/AuthContext";
import {useTranslation} from "react-i18next";
import {useTheme} from "@mui/material/styles";
import {useNavigate} from "react-router-dom";

import {API_URL} from "../../../config";
import BidderServices from "../bidderDetailComponents/BidderServices";
function formatToLocalDateTime(date) {
  const pad = (n) => (n < 10 ? "0" + n : n);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(
    date.getSeconds()
  )}`;
}

const BidderPaymentSetup = ({project, quote}) => {
  const [loading, setLoading] = useState(true);
  const [nPagos, setNPagos] = useState("");
  const [distancia, setDistancia] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [paymentPlan, setPaymentPlan] = useState([]);
  const [total, setTotal] = useState(0);
  const [projectDuration, setProjectDuration] = useState("");
  const theme = useTheme();
  const {t} = useTranslation();
  const navigate = useNavigate();

  const {auth} = useContext(AuthContext);
  const headers = {
    Authorization: `Bearer ${auth.token}`,
    "Content-Type": "application/json",
  };

  const statusMap = {
    PENDING_BIDDER: {
      label: t("project_detail_status_pending_bidder"),
      value: 30,
      color: "warning",
    },
    IN_PROGRESS: {
      label: t("project_detail_status_in_progress"),
      value: 90,
      color: "info",
    },
    ORDERED: {
      label: t("project_detail_status_ordered"),
      value: 70,
      color: "info",
    },
    COMPLETED: {
      label: t("project_detail_status_completed"),
      value: 100,
      color: "success",
    },
    PENDING_CLIENT: {
      label: t("project_detail_status_pending_client"),
      value: 30,
      color: "info",
    },
    PENDING_PAYMENT: {
      label: t("project_detail_status_pending_payment"),
      value: 50,
      color: "info",
    },
  };
  const progress = statusMap[project.status] || {
    label: "-",
    value: 0,
    color: "grey",
  };

  const saveProjectPayments = async (
    projectId,
    startDate,
    intervalDays,
    numPayments
  ) => {
    console.log("📦 Enviando a /payments/setup", {
      projectId,
      startDate: formatToLocalDateTime(startDate),
      intervalDays,
      numberOfPayments: numPayments,
    });

    const response = await fetch(`${API_URL}/payments/setup`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        projectId,
        startDate: formatToLocalDateTime(startDate), // 👈 ahora sí en formato LocalDateTime
        daysBetweenPayment: intervalDays,
        numberOfPayments: numPayments,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error("Error guardando pagos: " + errorText);
    }

    return await response.json();
  };
  const updateSinglePayment = async (p) => {
    try {
      const payload = {
        id: p.id,
        status: p.status, // "PENDING" o "COMPLETED"
        payDateProposal: formatToLocalDateTime(p.date), // ✅ NOMBRE EXACTO en camelCase
      };

      console.log("Enviando pago al backend:", payload);

      const response = await fetch(`${API_URL}/payments/${p.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const msg = await response.text();
        throw new Error("Error al guardar pago: " + msg);
      }
    } catch (err) {
      console.error("❌ Error al guardar pago", err);
      alert(`Error al guardar el pago con ID ${p.id}`);
    }
  };

  const getPaymentsByProjectId = async (projectId) => {
    const res = await fetch(`${API_URL}/payments/project/${projectId}`, {
      headers,
    });

    if (!res.ok) {
      throw new Error("Error al cargar pagos");
    }
    return await res.json();
  };

  const loadPayments = async () => {
    if (!project?.id) return;
    try {
      const data = await getPaymentsByProjectId(project.id);
      console.log("📄 Pagos obtenidos:", data);

      const pagos = data.map((p) => ({
        id: p.id,
        amount: p.amount,
        percentage: (p.percentage * 100).toFixed(2),
        status: p.status === "COMPLETED" ? "COMPLETED" : "PENDING",
        date: new Date(p.pay_date_proposal),
        locked: p.status === "COMPLETED",
      }));

      setPaymentPlan(pagos);
    } catch (err) {
      console.error("Error cargando pagos:", err);
    }
  };

  useEffect(() => {
    loadPayments().then(() => console.log("✔ Pagos cargados"));
  }, [project]);

  const updateProjectDuration = async (projectId, duration) => {
    try {
      const response = await fetch(`${API_URL}/projects/${projectId}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          id: projectId,
          workDuration: parseInt(duration, 10),
          services: project.services || [], // obligatorio para que no falle el mapeo en backend
          title: project.title,
          address: project.address,
          postalCode: project.postalCode,
          location: project.location,
          city: project.city,
          country: project.country,
          description: project.description,
          selectedBidderId: project.selectedBidder?.id || null,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error("Error actualizando proyecto: " + errorText);
      }

      const updated = await response.json();
      console.log("Proyecto actualizado correctamente:", updated);
    } catch (err) {
      console.error(err);
      alert("No se pudo actualizar el proyecto.");
    }
  };

  useEffect(() => {
    loadPayments();
  }, [project]);

  useEffect(() => {
    if (project && project.services && quote && quote.serviceBreakdown) {
      setLoading(false);
    }
  }, [project, quote]);

  if (loading || !project || !project.services || !quote) {
    return (
      <Box p={4} textAlign="center">
        <CircularProgress />
      </Box>
    );
  }
  const totalAmount = paymentPlan.reduce((sum, p) => sum + p.amount, 0);
  const totalPercentage = paymentPlan.reduce(
    (sum, p) => sum + parseFloat(p.percentage),
    0
  );

  return (
    <Box sx={{pt: 10}}>
      <Grid container spacing={4} direction="column">
        <Typography color="secondary" sx={{mb: 1}}>
          Estado: <strong>{progress.label}</strong>
        </Typography>

        <LinearProgress
          variant="determinate"
          value={progress.value}
          sx={{
            height: 8,
            borderRadius: 5,
            mt: 1,
            mb: 2,
            backgroundColor: "grey.200", // fondo gris claro
            "& .MuiLinearProgress-bar": {
              backgroundColor: theme.palette[progress.color].main, // color dinámico según estado
            },
          }}
        />
        <Grid item xs={12}>
          <BidderServices
            project={project}
            quote={quote}
            onEditServices={() =>
              navigate(
                `/bidder/editServices/${project.id}/${project.selectedBidderId}`
              )
            }
          />
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Configuración de Pagos
              </Typography>

              <Grid container spacing={2} mb={2}>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Número de pagos"
                    type="number"
                    inputProps={{min: 1}}
                    value={nPagos}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^[1-9][0-9]*$/.test(val) || val === "") {
                        setNPagos(val);
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    fullWidth
                    label="Días entre pagos"
                    type="number"
                    inputProps={{min: 1}}
                    value={distancia}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^[1-9][0-9]*$/.test(val) || val === "") {
                        setDistancia(val);
                      }
                    }}
                  />
                </Grid>
                {project?.status === "ORDERED" && (
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Duración del proyecto (días)"
                      type="number"
                      inputProps={{min: 1}}
                      value={projectDuration}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^[0-9]*$/.test(val) || val === "") {
                          setProjectDuration(val);
                          if (val && project?.id) {
                            updateProjectDuration(project.id, val);
                          }
                        }
                      }}
                    />
                  </Grid>
                )}
                <Grid item xs={6}>
                  <LocalizationProvider
                    dateAdapter={AdapterDateFns}
                    adapterLocale={esLocale}
                  >
                    <DatePicker
                      label="Fecha de inicio"
                      value={startDate}
                      onChange={(newVal) => {
                        if (newVal instanceof Date && !isNaN(newVal)) {
                          setStartDate(newVal);
                        } else {
                          console.warn("Fecha inválida:", newVal);
                          alert("Selecciona una fecha válida.");
                        }
                      }}
                      renderInput={(params) => (
                        <TextField {...params} fullWidth />
                      )}
                    />
                  </LocalizationProvider>
                </Grid>
              </Grid>

              <Box mt={4} display="flex" justifyContent="flex-end">
                <Button
                  variant="contained"
                  color="primary"
                  disabled={!nPagos || !distancia}
                  onClick={async () => {
                    try {
                      const validStartDate = new Date(startDate);

                      if (
                        !(validStartDate instanceof Date) ||
                        isNaN(validStartDate)
                      ) {
                        alert("La fecha de inicio no es válida.");
                        return;
                      }

                      console.log("📤 Parámetros para saveProjectPayments:", {
                        projectId: project.id,
                        startDate: validStartDate.toISOString(),
                        intervalo: parseInt(distancia, 10),
                        numPagos: parseInt(nPagos, 10),
                      });

                      await saveProjectPayments(
                        project.id,
                        validStartDate, // 👉 pasamos el objeto Date
                        parseInt(distancia, 10),
                        parseInt(nPagos, 10)
                      );

                      await loadPayments();
                    } catch (error) {
                      console.error(
                        "Error al guardar plan de pagos:",
                        error.message
                      );
                      alert(
                        "Error al guardar el plan de pagos: " + error.message
                      );
                    }
                  }}
                >
                  Guardar Plan de Pagos
                </Button>
              </Box>

              {paymentPlan.length > 0 && (
                <>
                  <Typography variant="h6" mt={4}>
                    Plan de Pagos
                  </Typography>
                  <Table sx={{mt: 2}}>
                    <TableHead>
                      <TableRow>
                        <TableCell>Importe (€)</TableCell>
                        <TableCell>% del total</TableCell>
                        <TableCell>Estado</TableCell>
                        <TableCell>Fecha estimada</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {paymentPlan.map((p, i) => (
                        <TableRow
                          key={i}
                          sx={p.locked ? {backgroundColor: "#f3f3f3"} : {}}
                        >
                          <TableCell>{p.amount.toFixed(2)}</TableCell>
                          <TableCell>{p.percentage}%</TableCell>
                          <TableCell>
                            <Select
                              value={p.status}
                              onChange={async (e) => {
                                if (p.locked) return;
                                const updated = [...paymentPlan];
                                const updatedPayment = {
                                  ...updated[i],
                                  status: e.target.value,
                                };
                                updated[i] = updatedPayment;
                                setPaymentPlan(updated);
                                await updateSinglePayment(updatedPayment);
                              }}
                              disabled={p.locked}
                            >
                              <MenuItem value="PENDING">Pendiente</MenuItem>
                              <MenuItem value="COMPLETED">Pagado</MenuItem>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <LocalizationProvider
                              dateAdapter={AdapterDateFns}
                              adapterLocale={esLocale}
                            >
                              <DatePicker
                                value={p.date}
                                onChange={async (newDate) => {
                                  if (p.locked || !newDate) return;
                                  const updated = [...paymentPlan];
                                  const updatedPayment = {
                                    ...updated[i],
                                    date: newDate,
                                  };
                                  updated[i] = updatedPayment;
                                  setPaymentPlan(updated);
                                  await updateSinglePayment(updatedPayment);
                                }}
                                disabled={p.locked}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    size="small"
                                    fullWidth
                                  />
                                )}
                              />
                            </LocalizationProvider>
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell sx={{fontWeight: "bold"}}>
                          {totalAmount.toFixed(2)} €
                        </TableCell>
                        <TableCell sx={{fontWeight: "bold"}}>
                          {Math.round(totalPercentage)}%
                        </TableCell>
                        <TableCell colSpan={2}></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BidderPaymentSetup;
