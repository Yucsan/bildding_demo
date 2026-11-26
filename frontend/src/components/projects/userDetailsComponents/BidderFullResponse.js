import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';

const BidderFullResponse = ({ quote = {}, priceNotification = {}, project = {} }) => {
    const theme = useTheme();
    const { t } = useTranslation();

    const totalConIncremento = (project.totalPriceWithTaxes || 0) + (project.incrementPrice || 0);

    const formatDate = isoDateStr => {
        if (!isoDateStr) return '';
        const date = new Date(isoDateStr);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    const displayStartDate = project?.bidderStartDate || project?.startDate || quote?.startDate;

    return (
        <Box mt={3} p={2} bgcolor="#ffffff" borderRadius={2} border={`1px solid ${theme.palette.primary.light}`}>
            <Typography variant="h6" color="secondary.main" gutterBottom>
                {t('bidderFullResponse_disponibility')}
            </Typography>

            {/* Mensaje de incremento (backend) */}
            {priceNotification?.message && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong style={{ color: '#888' }}>Detalles del incremento de precio o dudas:</strong>{' '}
                    {priceNotification.message}
                </Typography>
            )}

            {/* Fecha de disponibilidad del bidder */}
            {displayStartDate && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong style={{ color: '#888' }}>Fecha de disponibilidad del bidder:</strong>{' '}
                    {formatDate(displayStartDate)}
                </Typography>
            )}

            {/* Duración estimada */}
            {project?.workDuration && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong style={{ color: '#888' }}>Duración estimada:</strong> {project.workDuration}{' '}
                    {t('projectBidderCardDays')}
                </Typography>
            )}

            {/* Incremento de precio */}
            {project?.incrementPrice && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong style={{ color: '#888' }}>Incremento de precio:</strong>{' '}
                    {project.incrementPrice.toFixed(2)} €
                </Typography>
            )}

            {/* Texto de incremento del quote */}
            {quote?.incrementText && (
                <Typography variant="body1" sx={{ mt: 1 }}>
                    <strong style={{ color: '#888' }}>Detalles del incremento de precio o dudas:</strong>{' '}
                    {quote.incrementText}
                </Typography>
            )}

            {/* Precio total + incremento */}
            {project?.totalPriceWithTaxes && project?.incrementPrice && (
                <Typography variant="h6" sx={{ mt: 2, fontWeight: 'bold', color: 'primary.main' }}>
                    Precio total del proyecto más incremento: {totalConIncremento.toFixed(2)} €
                </Typography>
            )}
        </Box>
    );
};

export default BidderFullResponse;
