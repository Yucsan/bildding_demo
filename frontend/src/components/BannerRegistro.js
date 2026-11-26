import React, { useState, useContext } from 'react';
import {
  Box,
  Typography,
  Link,
  IconButton,
  Container,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';

const BannerRegistro = () => {
  // Estado para controlar la visibilidad del banner
  const [isVisible, setIsVisible] = useState(true);
  const { auth } = useContext(AuthContext);
  const { t } = useTranslation();
  
  // Función para manejar el cierre del banner
  const handleClose = () => {
    setIsVisible(false);
    // Emitir un evento personalizado cuando el banner se cierra
    window.dispatchEvent(new CustomEvent('bannerClosed'));
  };

  // Si el banner no es visible, no renderizamos nada
  if (!isVisible) return null;

  // Si hay usuario logueado, no mostrar el banner
  //if (auth.user) return null;

  return (
    // Contenedor principal del banner
    <Box
      sx={{
        width: '100%',
        bgcolor: '#E3ECF3', // Fondo azul claro
        height: isVisible ? '45px' : '0px', // Altura dinámica
        overflow: 'hidden', // Oculta el contenido cuando se colapsa
        py: { xs: 0 }, // Eliminar padding vertical y usar altura fija
        display: 'flex',
        alignItems: 'center', // Centrar contenido verticalmente
        position: 'fixed', // Hace que el banner sea fijo
        top: 0, // Se posiciona en la parte superior
        left: 0, // Se asegura de que esté alineado a la izquierda
        zIndex: 1500, // Se asegura de que esté sobre otros elementos
        boxShadow: isVisible ? '0px 4px 10px rgba(0,0,0,0.1)' : 'none', // Sombra para destacar
        transition: 'all 0.3s ease', // Animación suave para altura y sombra
        opacity: isVisible ? 1 : 0, // Fade out
      }}
    >
      {/* Container para mantener el contenido centrado y con máximo ancho */}
      <Container maxWidth="lg">
        {/* Contenedor flex para alinear elementos */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            flexDirection: { xs: 'column', md: 'row' }, // En móviles se apila, en escritorio horizontal
            textAlign: 'center',
            py: { xs: 1.5, md: 0 }, // Espaciado vertical para móviles
          }}
        >
          {/* Contenedor del texto y enlace */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexWrap: 'wrap', // Permite que el contenido se ajuste en móviles
              justifyContent: 'center',
            }}
          >
            {/* Texto principal */}
            <Typography
              variant="body1"
              sx={{
                color: '#000000',
                fontSize: { xs: '0.9rem', md: '1rem' }, // Tamaño de fuente responsivo
                textAlign: 'center',
              }}
            >
              {t('bannerRegistro_text')}
            </Typography>

            {/* Enlace de registro */}
            <Link
              href="/register/bidder"
              underline="hover"
              sx={{
                color: 'secondary.main', // Color azul corporativo
                fontWeight: 700,
                fontSize: { xs: '0.9rem', md: '1rem' },
                cursor: 'pointer',
                '&:hover': {
                  color: 'secondary.dark', // Oscurece el color al hacer hover
                },
              }}
            >
              {t('bannerRegistro_cta')}
            </Link>
          </Box>
          {/* Botón de cerrar */}
          <IconButton
            onClick={handleClose}
            size="small"
            sx={{
              position: 'absolute',
              right: 25,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'grey.600',
              '&:hover': {
                bgcolor: 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      </Container>
    </Box>
  );
};

export default BannerRegistro; 