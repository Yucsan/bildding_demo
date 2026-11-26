import React from "react";
import {Box, Typography} from "@mui/material";

const TermsClient = () => (
  <Box p={3}>
    <Typography variant="h4" gutterBottom>
      Términos y Condiciones para Clientes
    </Typography>
    <Typography paragraph>
      Bienvenido a Bildding. Al utilizar nuestros servicios como cliente,
      aceptas los siguientes términos y condiciones. Bildding actúa como
      intermediario entre tú y los profesionales del sector reformas...
    </Typography>
    {/* Agrega más secciones aquí */}
  </Box>
);

export default TermsClient;
