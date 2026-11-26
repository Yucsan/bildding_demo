import React from 'react';
import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Stack,
  Chip,
  Rating,
  Box,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

const CustomerCard = ({ client }) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  if (!client) return null;

  return (
    <Card
      sx={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        alignItems: isMobile ? 'stretch' : 'center',
        mb: 2,
      }}
    >
      <CardMedia
        component="img"
        sx={{
          width: isMobile ? '100%' : 140,
          height: isMobile ? 160 : 140,
          objectFit: 'cover',
          borderRadius: 1,
        }}
        image={client.profileImageUrl || '/images/cliente.jpg'} // ✅ aquí está el fallback
        alt={client.name}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
        }}
      >
        <CardContent>
          <Typography variant="h6">{client.name}</Typography>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
            <Rating
              value={client.averageRating || 0}
              precision={0.5}
              readOnly
            />
            <Typography variant="body2" color="text.secondary">
              ({client.reviewCount || 0} {t('opinions')})
            </Typography>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {client.description || t('customerCard_default_description')}
          </Typography>

          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip
              label={t('servicesPage_completed_projects', {
                count: client.completedProjects || 0,
              })}
              size="small"
            />
            <Chip
              label={t('servicesPage_completion_rate', {
                rate: `${client.completionRate || 0}%`,
              })}
              size="small"
              color="success"
            />
          </Stack>
        </CardContent>
      </Box>
    </Card>
  );
};

export default CustomerCard;
