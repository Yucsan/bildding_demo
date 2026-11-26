import React from "react";
import {Box, Grid, TextField, Typography, Button} from "@mui/material";
import ProjectSummary from "./ProjectPaymentSummary";
import {Checkbox, FormControlLabel, Link, Dialog} from "@mui/material";
import TermsModal from "../../dialogs/TermsModal";
import {useState} from "react";

const AddressForm = ({onNext, project, quote, client, commissionPercent}) => {
  const servicios =
    project?.services?.map((service) => {
      const breakdown = quote?.serviceBreakdown?.find(
        (b) => b.serviceId === service.serviceId
      );
      return {
        nombre: service.subName,
        cantidad: service.measurement,
        precio: breakdown?.unitPrice ?? 0,
      };
    }) || [];

  const cliente = {
    nombre: client?.name ?? "---",
    direccion: `${client?.address ?? "---"}, ${client?.city ?? ""}, ${
      client?.postalCode ?? ""
    }, ${client?.country ?? ""}`,
  };
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [openTermsModal, setOpenTermsModal] = useState(false);

  return (
    <Box display="flex" flexDirection={{xs: "column", md: "row"}} gap={4}>
      {/* Columna izquierda: resumen */}
      <Box flex={1}>
        <ProjectSummary
          servicios={servicios}
          cliente={cliente}
          commissionPercent={commissionPercent}
        />
      </Box>

      {/* Columna derecha: formulario */}
      <Box flex={1}>
        <Typography variant="h6" gutterBottom sx={{mb: 2}}>
          Dirección de contacto
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} sm={6}>
            <TextField required label="Nombre" fullWidth />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField required label="Apellido" fullWidth />
          </Grid>
          <Grid item xs={12}>
            <TextField required label="Dirección" fullWidth />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField required label="Ciudad" fullWidth />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField required label="Código Postal" fullWidth />
          </Grid>
          <Grid item xs={12}>
            <TextField required label="País" fullWidth />
          </Grid>
        </Grid>

        <Box sx={{mt: 4}}>
          <Box sx={{display: "flex", alignItems: "center", mb: 2}}>
            <Checkbox
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              name="acceptedTerms"
              color="primary"
              sx={{mr: 1}}
            />
            <Typography variant="body2">
              He leído y acepto los{" "}
              <Link
                component="button"
                onClick={() => setOpenTermsModal(true)}
                underline="hover"
              >
                términos y condiciones
              </Link>
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            onClick={onNext}
            disabled={!acceptedTerms}
            sx={{
              textTransform: "none",
              fontSize: "0.875rem",
              fontWeight: "bold",
              height: 36,
              px: 5,
              py: 2,
              borderRadius: 2,
              backgroundColor: "#098b12",
              color: "#ffffff",
              "&:hover": {
                backgroundColor: "#0f5f06",
                color: "#ffffff",
              },
            }}
          >
            Siguiente
          </Button>

          <TermsModal
            open={openTermsModal}
            onClose={() => setOpenTermsModal(false)}
            type="client"
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AddressForm;
