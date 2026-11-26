import React from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  Grid,
  Button,
} from '@mui/material';

const ReviewOrder = ({ onBack, project, quote, client, commissionPercent }) => {
  const IVA_PERCENT = 21;

  const services = project?.services?.map(service => {
    const breakdown = quote?.serviceBreakdown?.find(b => b.serviceId === service.serviceId);
    const base = service.measurement * (breakdown?.unitPrice ?? 0);
    const conComision = base + (base * (commissionPercent / 100));
    return {
      name: service.subName,
      qty: service.measurement,
      price: breakdown?.unitPrice ?? 0,
      total: conComision
    };
  }) || [];

  const subtotal = services.reduce((acc, item) => acc + item.total, 0);
  const iva = subtotal * (IVA_PERCENT / 100);
  const totalFinal = subtotal + iva;

  const address = {
    nombre: client?.name ?? '---',
    direccion: `${client?.address ?? '---'}, ${client?.city ?? ''}, ${client?.postalCode ?? ''}, ${client?.country ?? ''}`
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ mb: 2, color: '#003366', fontWeight: 'bold' }}>
        Resumen del proyecto
      </Typography>

      <List disablePadding>
        {services.map((item, index) => (
          <Box
            key={index}
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              py: 1,
              borderBottom: '1px solid #003366',
            }}
          >
            <Box>
              <Typography fontWeight="bold" color="#003366">
                {item.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Cantidad: {item.qty} m² </Typography>
            </Box>
            <Typography fontWeight="regular" sx={{ color: 'grey.800' }}>
              {item.total.toFixed(2)} €
            </Typography>
          </Box>
        ))}

        {/* IVA separado, pero dentro de la misma lista */}
<Box
  display="flex"
  justifyContent="space-between"
  sx={{
    mt: 2,
    mb: 2,
    pb: 2,
    pt: 1,
    borderBottom: '1px solid #ccc'
  }}
>
  <Typography sx={{ color: 'grey.500' }}>
    IVA {IVA_PERCENT} %
  </Typography>
  <Typography sx={{ color: 'grey.500' }}>
    {iva.toFixed(2)} €
  </Typography>
</Box>


        <ListItem sx={{ py: 1, px: 0 }}>
          <ListItemText
            primary="Total"
            primaryTypographyProps={{
              fontWeight: 'bold',
              color: '#FF6600',
            }}
          />
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{
              mb: 1,
              color: '#FF6600',
              fontWeight: 'bold',
              fontSize: '1rem'
            }}
          >
            {totalFinal.toFixed(2)} €
          </Typography>
        </ListItem>
      </List>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        <Grid item xs={12} sm={6}>
          <Typography variant="h6" gutterBottom>
            Datos del cliente
          </Typography>
          <Typography gutterBottom>{address.nombre}</Typography>
          <Typography gutterBottom>{address.direccion}</Typography>
        </Grid>
      </Grid>

      <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 4 }}>
        <Button
          variant="outlined"
          onClick={onBack}
          sx={{
            whiteSpace: 'nowrap',
            outline: '1.5px solid',
            textTransform: 'none',
            fontSize: '0.875rem',
            height: 36,
            px: 5,
            py: 2,
            borderRadius: 2,
            color: '#FF6600',
            borderColor: '#FF6600',
            fontWeight: 'bold',
            '&:hover': {
              color: '#003366',
              borderColor: '#003366',
              backgroundColor: 'transparent',
            },
          }}
        >
          Atrás
        </Button>
      </Box>
    </Box>
  );
};

export default ReviewOrder;

