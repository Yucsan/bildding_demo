import React from 'react';
import { Box, Typography } from '@mui/material';

const ProjectSummary = ({ servicios, cliente, commissionPercent }) => {
  const IVA_PERCENT = 21;

const serviciosConTotales = servicios.map(s => {
  const base = s.cantidad * s.precio;
  const conComision = base + (base * (commissionPercent / 100));
  return { ...s, totalConComision: conComision };
});

const totalConComision = serviciosConTotales.reduce((acc, s) => acc + s.totalConComision, 0);
const iva = totalConComision * (IVA_PERCENT / 100);
const totalFinal = totalConComision + iva;

  return (
    <Box sx={{ pr: { md: 4 }, mb: { xs: 4, md: 0 } }}>
      <Typography variant="h6" gutterBottom sx={{ mb: 2, color: '#003366', fontWeight: 'bold' }}>
        Resumen del proyecto
      </Typography>

        {serviciosConTotales.map((s, idx) => (
           <Box key={idx} display="flex" justifyContent="space-between" alignItems="center" my={1} sx={{ mb: 2,
              py: 1, borderBottom: '1px solid #003366'
           }}>
              <Typography>{s.nombre} {s.cantidad} m²</Typography>
              <Typography>{s.totalConComision.toFixed(2)} €</Typography>
           </Box>
        ))}

      <Box display="flex" justifyContent="space-between" mt={2} sx={{ mb: 2, pb: 2, borderBottom: '1px solid #ccc', pt: 1 }}>
        <Typography  sx={{ color: 'grey.500' }} >IVA {IVA_PERCENT} %</Typography>
        <Typography sx={{ color: 'grey.500' }} >{iva.toFixed(2)} €</Typography>
      </Box>

      <Box display="flex" justifyContent="space-between" mt={1}>
        <Typography sx={{ fontWeight: "bold", color: "#FF6600" }}>TOTAL</Typography>
        <Typography sx={{ fontWeight: "bold", color: "#FF6600" }}>{totalFinal.toFixed(2)} €</Typography>
      </Box>

      <Box mt={4}>
        <Typography variant="h6" gutterBottom sx={{ mb: 2, color: '#003366', fontWeight: 'bold' }}>
          Datos del cliente
        </Typography>
        <Typography>{cliente.nombre}</Typography>
        <Typography>{cliente.direccion}</Typography>
      </Box>
    </Box>
  );
};

export default ProjectSummary;

