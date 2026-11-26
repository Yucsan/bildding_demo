// BidderSummaryCard.js
import React from 'react';
import {
    Card, CardContent, Typography, LinearProgress, Box, Button
} from '@mui/material';
import { useTranslation } from 'react-i18next';

const BidderSummaryCard = ({ project }) => {
    const { t } = useTranslation();

    const statusMap = {
        PENDING_BIDDER: { label: t('project_detail_status_pending_bidder'), value: 30, color: 'warning' },
        IN_PROGRESS: { label: t('project_detail_status_in_progress'), value: 90, color: 'info' },
        COMPLETED: { label: t('project_detail_status_completed'), value: 100, color: 'success' },
    };

    const progress = statusMap[project.status] || { label: '-', value: 0, color: 'secondary' };

    return (
        <Card>
            <CardContent>
                <Typography color="secondary" sx={{ mb: 1 }}>
                    Estado: <strong>{progress.label}</strong>
                </Typography>

                <LinearProgress variant="determinate" value={progress.value} sx={{ mb: 2 }} />

                <Typography variant="h6" gutterBottom>
                    Nombre: {project.title}
                </Typography>

                <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                    <Button variant="contained"
                        sx={{
                            whiteSpace: 'nowrap',
                            textTransform: 'none',
                            fontSize: '0.875rem',
                            fontWeight: 'bold',
                            height: 36,
                            px: 2,
                            py: 1,
                            borderRadius: 2,
                            backgroundColor: '#003366', // azul oscuro
                            color: '#FF6600',           // texto naranja
                            '&:hover': {
                                backgroundColor: '#FF6600', // fondo naranja
                                color: '#003366',           // texto azul oscuro
                            },
                        }}>
                        {t('bidderWaitingResponse_accept_project')}
                    </Button>
                    <Button variant="outlined"
                        sx={{
                            whiteSpace: 'nowrap',
                            textTransform: 'none',
                            fontSize: '0.875rem',
                            height: 36,
                            px: 2,
                            py: 1,
                            borderRadius: 2,
                            color: '#003366',
                            borderColor: '#003366',
                            fontWeight: 'bold',
                            '&:hover': {
                                color: '#FF6600',
                                borderColor: '#FF6600',
                                backgroundColor: 'transparent',
                            },
                        }}>
                        {t('bidderWaitingResponse_texting')}
                    </Button>
                </Box>
            </CardContent>
        </Card>
    );
};

export default BidderSummaryCard;
