import React, {useContext} from "react";

import { Box, Button, Card, CardContent, Stack, Typography, Grid } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {AuthContext} from "../../../context/AuthContext";
import { buildCloneData } from "../../../utils/cloneUtils";
import { SESSION_KEYS } from "../../../constants/ServiceConstants";

const ProjectServices = ({ project, quote, isDraft, isPendingBidder }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {auth} = useContext(AuthContext);
  const userRole = auth?.user?.role;
  console.log("services", project.services);

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t("project_detail_services")}
        </Typography>

        <Stack spacing={2}>
          {project.services?.map((service) => (
            <Card key={service.serviceId} variant="outlined">
              <CardContent>
                <Grid container alignItems="center" spacing={2}>
                  {/* IZQUIERDA ahora ocupa la mitad */}
                  <Grid item xs={6}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {service.subName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {service.parentName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t("project_detail_quantity", {
                        quantity: service.measurement,
                        unit: service.measurementUnit,
                      })}
                    </Typography>
                  </Grid>

                  {/* DERECHA */}
                  <Grid
                    item
                    xs={6}
                    sx={{
                      display: "flex",
                      justifyContent: "flex-start", 
                      alignItems: "flex-start",
                    }}
                  >
                    {service.optionTexts.length > 0 && (
                      <Box
                        component="ul"
                        sx={{
                          m: 0,
                          p: 0,
                          listStyle: "none",
                        }}
                      >
                        {service.optionTexts.map((text, idx) => (
                          <Box
                            component="li"
                            key={idx}
                            sx={{
                              color: "text.secondary",
                              lineHeight: 1.2,
                              fontSize: "0.95rem",
                              "&::before": {
                                content: '"–"',
                                display: "inline-block",
                                width: "1em",
                                mr: 0.25,
                              },
                            }}
                          >
                            {text}
                          </Box>
                        ))}
                      </Box>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Stack>
        {project.status === "DRAFT" && (
          <Button
            variant="contained"
            sx={{
              whiteSpace: "nowrap",
              textTransform: "none",
              fontSize: "0.875rem",
              fontWeight: "bold",
              height: 36,
              px: 2,
              py: 1,
              borderRadius: 2,
              backgroundColor: "#003366", // azul oscuro
              color: "#FF6600", // texto naranja
              "&:hover": {
                backgroundColor: "#FF6600", // fondo naranja
                color: "#003366", // texto azul oscuro
              },
            }}
            onClick={async () => {
              try {
                await buildCloneData(project);
                sessionStorage.setItem(SESSION_KEYS.projectId, project.id); // 🔥 ASEGURAMOS guardar el ID
                navigate("/services");
              } catch (err) {
                console.error(
                  "Error al preparar datos para editar servicios:",
                  err
                );
              }
            }}
          >
            Editar servicios
          </Button>
        )}
      </CardContent>
    </Card>
  );
};

export default ProjectServices;
