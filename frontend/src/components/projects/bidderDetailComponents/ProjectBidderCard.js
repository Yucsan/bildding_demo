import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Typography, Card, CardContent, Box } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import '../../../language/i18n';
import { useTranslation } from 'react-i18next';

const getProgressFromStatus = status => {
    const progressMap = {
        DRAFT: 10,
        PENDING_BIDDER: 30,
        PENDING_CLIENT: 30,
        ORDERED: 70,
        IN_PROGRESS: 90,
        COMPLETED: 100,
        CANCELLED: 0,
    };

    return progressMap[status] || 0;
};

const ProjectBidderCard = ({ id, title, status, bidderStartDate, lastModified, deliveryDate }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleViewDetails = () => {
        navigate(`/bidder/waiting-response/${id}`);
    };

    return (
        <Card
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderRadius: 3,
            }}
        >
            <CardContent>
                <Typography fontWeight="bold" gutterBottom noWrap title={title} sx={{ fontSize: '1.2rem' }}>
                    {title?.length > 40 ? title.slice(0, 37) + '...' : title}
                </Typography>

                <Typography
                    variant="body2"
                    color={
                        status === 'COMPLETED' ? 'success.main' : status === 'CANCELLED' ? 'error.main' : 'info.main'
                    }
                    fontWeight="medium"
                    sx={{
                        mb: 2,
                        color: 'secondary.main',
                    }}
                >
                    {t(`project_status.${status}`)}
                </Typography>

                <Box sx={{ height: 8, bgcolor: 'grey.200', borderRadius: 4, mb: 2 }}>
                    <Box
                        sx={{
                            height: '100%',
                            width: `${getProgressFromStatus(status)}%`,
                            bgcolor: status === 'COMPLETED' ? 'success.main' : 'primary.main',
                            borderRadius: 4,
                        }}
                    />
                </Box>

                <Button
                    variant="contained"
                    size="small"
                    fullWidth
                    endIcon={<ChevronRightIcon />}
                    onClick={handleViewDetails}
                    sx={{
                        mt: 2,
                        backgroundColor: '#003366',
                        color: '#FF6600',
                        borderRadius: 2,
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        '& .MuiButton-endIcon': {
                            color: '#FF6600',
                        },
                        '&:hover': {
                            backgroundColor: '#FF6600',
                            color: '#003366',
                            '& .MuiButton-endIcon': {
                                color: '#003366',
                            },
                        },
                    }}
                >
                    Ver detalles
                </Button>
                <Typography variant="body2" color="text.primary" sx={{ mt: 3 }}>
                    {t('account_project_start')}: {status === 'IN_PROGRESS' ? bidderStartDate?.split('T')[0] : '---'}
                </Typography>

                <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                    {t('projectBidderCardFinalDate')}: {deliveryDate?.split('T')[0] || '---'}
                </Typography>

                <Box sx={{ display: 'flex', flexDirection: 'column', mt: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">
                        Última Fecha de Modificación:
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                        <Box
                            sx={{
                                width: '4px',
                                height: '100%',
                                backgroundColor: 'text.secondary',
                                mr: 1,
                                borderRadius: '2px',
                            }}
                        />
                        <Typography variant="body2" color="text.secondary">
                            {lastModified
                                ? new Date(lastModified)
                                      .toLocaleString('es-ES', {
                                          day: '2-digit',
                                          month: '2-digit',
                                          year: 'numeric',
                                          hour: '2-digit',
                                          minute: '2-digit',
                                      })
                                      .replace(',', ' -')
                                : '---'}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
};

export default ProjectBidderCard;
