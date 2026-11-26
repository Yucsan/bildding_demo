import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Typography } from '@mui/material';

const NotFound = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timeout = setTimeout(() => {
      navigate('/');
    }, 4000); // Redirige después de 4 segundos

    return () => clearTimeout(timeout); // Limpia el timeout si el componente se desmonta
  }, [navigate]);

  return (
    <Container sx={{ mt: 10 }}>
      <Typography variant="h3" gutterBottom>
        404 - Página no encontrada
      </Typography>
      <Typography variant="body1">
        Serás redirigido al inicio en unos segundos...
      </Typography>
    </Container>
  );
};

export default NotFound;
