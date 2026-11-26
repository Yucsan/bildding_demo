import React from 'react';
import {
  Box, Stack, Typography, TextField, IconButton, InputAdornment, useMediaQuery, useTheme
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from "react-i18next";

export default function FormBidderCost({ servicio, options, onDelete, onChange }) {
  const { t } = useTranslation();
  const { id, parentName, name, measurement_unit, config } = servicio;
  const respuestas = config.respuestas || [];
  const serviceOptions = options[String(id)] || [];

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleCantidadChange = (e) => {
    onChange(id, {
      ...config,
      cantidad: e.target.value
    });
  };

  const incOpts = serviceOptions.filter(o => o.increment);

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
          sx={{ fontWeight: 600, color: "#003366", fontSize: "1rem" }}
        >
          {name}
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
            – {parentName}
          </Typography>
        </Typography>

        <Box
          display="flex"
          alignItems="center"
          sx={{ cursor: "pointer", color: "#888" }}
          onClick={onDelete}
        >
          <DeleteIcon fontSize="small" sx={{ mr: 0.5, color: "#FF6600" }} />
          <Typography variant="body2">{t('formBidderCost_delete')}</Typography>
        </Box>
      </Box>

      <Box
        display="flex"
        flexDirection={isMobile ? "column" : "row"}
        alignItems={isMobile ? "stretch" : "flex-start"}
        gap={isMobile ? 2 : 6}
        ml={2}
      >
        {/* Precio base */}
        <Box>
          <Typography
            variant="body2"
            sx={{ fontWeight: 500, color: "#333", mb: 0.5 }}
          >
            {t('formBidderCost_price_per_unit', { unit: measurement_unit })}
          </Typography>
          <TextField
            placeholder={t('formBidderCost_placeholder_price')}
            type="number"
            value={config.cantidad}
            onChange={handleCantidadChange}
            size="small"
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
                <InputAdornment position="end" sx={{ color: '#555' }}>€</InputAdornment>
              ),
              onWheel: e => e.target.blur()
            }}
          />
        </Box>

        {/* Opciones dinámicas */}
        <Box flex={1}>
          {incOpts.map(opt => {
            const incremento = respuestas.find(r => r.optionId === opt.id)?.incremento || '';

            const handleChange = value => {
              const updated = respuestas.filter(r => r.optionId !== opt.id);
              updated.push({ optionId: opt.id, incremento: value });
              onChange(id, { ...config, respuestas: updated });
            };

            return (
              <Box key={opt.id} sx={{ mb: 2 }}>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, color: "#333", mb: 0.5 }}
                >
                  {opt.textoIncremento}
                </Typography>
                <TextField
                  type="number"
                  size="small"
                  value={incremento}
                  onChange={e => handleChange(e.target.value)}
                  placeholder={t('formBidderCost_placeholder_increment')}
                  sx={{
                    width: 140,
                    "& input": {
                      textAlign: "right",
                      fontWeight: 500,
                      fontSize: "0.9rem",
                    },
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end" sx={{ color: '#555' }}>€</InputAdornment>
                    ),
                    onWheel: e => e.target.blur()
                  }}
                />
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}
