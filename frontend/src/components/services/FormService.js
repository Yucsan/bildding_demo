import React from "react";
import {
  Box,
  Typography,
  TextField,
  InputAdornment,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import DynamicServiceForm from "./DynamicServiceForm";
import {useTranslation} from "react-i18next";

const FormService = ({servicio, onDelete, onChange, options, errores = {}}) => {
  const {t} = useTranslation();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleChange = (e) => {
    const {name, value} = e.target;

    let cleanedValue = value.replace(/^0+/, "");

    onChange(servicio.id, {
      ...servicio.config,
      [name]: cleanedValue,
    });
  };

  const handleDynamicChange = (groupNumber, optionId) => {
    const respuestasPrevias = servicio.config.respuestas || [];

    const nuevasRespuestas = [
      ...respuestasPrevias.filter((r) => r.groupNumber !== groupNumber),
      {groupNumber, optionId},
    ];

    onChange(servicio.id, {
      ...servicio.config,
      respuestas: nuevasRespuestas,
      opcionesDinamicas: {
        ...(servicio.config.opcionesDinamicas || {}),
        [groupNumber]: optionId,
      },
    });
  };

  const getShortLabel = (unit) => {
    switch (unit) {
      case "m²":
        return t("formService_label_quantity_m2");
      case "mL":
        return t("formService_label_quantity_ml");
      case "ud":
        return t("formService_label_quantity_ud");
      default:
        return t("formService_label_quantity_default");
    }
  };

  return (
    <Box
      sx={{
        backgroundColor: "#f7f9fc",
        borderRadius: 2,
        boxShadow: "0px 2px 6px rgba(0,0,0,0.05)",
        p: 3,
        mb: 4,
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={1.5}
      >
        <Typography
          variant="subtitle1"
          sx={{fontWeight: 600, color: "#003366", fontSize: "1rem"}}
        >
          {servicio.name}
          <Typography
            component="span"
            variant="subtitle2"
            sx={{
              fontWeight: 600,
              textTransform: "uppercase",
              color: "#888",
              ml: 1,
            }}
          >
            – {servicio.parentName}
          </Typography>
        </Typography>

        <Box
          display="flex"
          alignItems="center"
          sx={{cursor: "pointer", color: "#888"}}
          onClick={() => onDelete(servicio.id)}
        >
          <DeleteIcon fontSize="small" sx={{mr: 0.5, color: "#FF6600"}} />
          <Typography variant="body2">{t("formService_delete")}</Typography>
        </Box>
      </Box>

      <Box
        display="flex"
        flexDirection={isMobile ? "column" : "row"}
        alignItems={isMobile ? "stretch" : "flex-start"}
        gap={isMobile ? 2 : 6}
        mb={2}
        ml={2}
      >
        <Box>
          <Typography
            variant="body2"
            sx={{fontWeight: 500, color: "#333", mb: 0.5}}
          >
            {getShortLabel(servicio.measurement_unit)}
          </Typography>
          <TextField
            placeholder={t("formService_placeholder_quantity")}
            type="number"
            name="cantidad"
            value={servicio.config.cantidad}
            onChange={handleChange}
            size="small"
            inputProps={{min: 1}}
            error={!!errores.cantidad}
            helperText={errores.cantidad ? t("formService_error_quantity") : ""}
            sx={{
              width: 160,
              "& input": {
                textAlign: "right",
                fontWeight: 500,
                fontSize: "0.9rem",
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end" sx={{color: "#555"}}>
                  {servicio.measurement_unit || ""}
                </InputAdornment>
              ),
            }}
          />
        </Box>

        <Box flex={1} ml={isMobile ? 0 : 2}>
          <DynamicServiceForm
            options={options}
            serviceId={servicio.id}
            values={servicio.config.opcionesDinamicas || {}}
            onChange={handleDynamicChange}
            inlineFirstGroup={useMediaQuery(theme.breakpoints.up("md"))}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default FormService;
