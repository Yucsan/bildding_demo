import React ,{ useState }from 'react';
import { Card, CardContent, Typography, Box, Button, Snackbar } from '@mui/material';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { useNavigate } from 'react-router-dom';
import { API_URL } from '../../../config';
import MuiAlert from '@mui/material/Alert';


const getProgressFromStatus = status => {
    const progressMap = {
        DRAFT: 10,
        PENDING_BIDDER: 28,
        PENDING_CLIENT: 46,
        ORDERED: 64,
        IN_PROGRESS: 82,
        COMPLETED: 100,
        CANCELLED: 0,
    };

    return progressMap[status] || 0;
};

const ProjectClientCard = ({ project, t, authHeader }) => {
    const navigate = useNavigate();

    const [snackbarOpen, setSnackbarOpen] = useState(null);
    const [snackbarSeverity, setSnackbarSeverity] = useState(null);
    const [snackbarMessage, setSnackbarMessage] = useState(null);

    const handleClone = async () => {
        try {
            const response = await fetch(`${API_URL}/projects/${project.id}/clone`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader,
                },
            });

            if (!response.ok) {
                throw new Error(`Error al clonar: ${response.status}`);
            }

            const newProject = await response.json();

            sessionStorage.setItem('clonedProjectId', newProject.id);

            window.location.reload();
        } catch (error) {
            console.error('❌ Fallo al clonar el proyecto:', error);
            alert('No se pudo clonar el proyecto. Intenta de nuevo.');
        }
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
                <Typography variant="h6" fontWeight="bold" gutterBottom noWrap title={project.title}>
                    {project.title?.length > 40 ? project.title.slice(0, 37) + '...' : project.title}
                </Typography>

                <Typography
                    variant="body2"
                    color={
                        project.status === 'COMPLETED'
                            ? 'success.main'
                            : project.status === 'CANCELLED'
                                ? 'error.main'
                                : 'info.main'
                    }
                    fontWeight="medium"
                    sx={{
                        mb: 2,
                        color: 'secondary.main',
                    }}
                >
                    {t(`project_status.${project.status}`)}
                </Typography>

                <Box sx={{ height: 8, bgcolor: 'grey.200', borderRadius: 4, mb: 2 }}>
                    <Box
                        sx={{
                            height: '100%',
                            width: `${getProgressFromStatus(project.status)}%`,
                            bgcolor: project.status === 'COMPLETED' ? 'success.main' : 'primary.main',
                            borderRadius: 4,
                        }}
                    />
                </Box>

                <Button
                    variant="contained"
                    size="small"
                    endIcon={<ChevronRightIcon />}
                    fullWidth
                    onClick={() => navigate(`/projects/${project.id}`)}
                    sx={theme => ({
                        mt: 2,
                        backgroundColor: '#003366', // azul oscuro
                        color: '#FF6600', // texto naranja
                        borderRadius: 2,
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        '& .MuiButton-endIcon': {
                            color: '#FF6600', // ícono naranja
                        },
                        '&:hover': {
                            backgroundColor: '#FF6600', // fondo naranja
                            color: '#003366', // texto azul
                            '& .MuiButton-endIcon': {
                                color: '#003366', // ícono azul
                            },
                        },
                    })}
                >
                    Ver detalles
                </Button>

                <Typography variant="body2" color="text.primary" sx={{ mt: 3 }}>
                    {t('account_project_start')}:{' '}
                    {project.status === 'IN_PROGRESS' ? project.startDate?.split('T')[0] : '---'}
                </Typography>

                <Typography variant="body2" color="text.primary" sx={{ mt: 0.5 }}>
                    {t('account_project_endEstimate')}: {project.endDate?.split('T')[0] || '---'}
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
                            {project.lastDateStatusChange
                                ? new Date(project.lastDateStatusChange)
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

                <Button fullWidth onClick={handleClone} sx={{ mt: 1 }}>
                    Clonar proyecto
                </Button>
            </CardContent>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={400}
                onClose={() => setSnackbarOpen(false)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <MuiAlert
                    onClose={() => setSnackbarOpen(false)}
                    severity={snackbarSeverity}
                    variant="filled"
                    sx={{ borderRadius: 2 }}
                >
                    {snackbarMessage}
                </MuiAlert>
            </Snackbar>
        </Card>

    );
};

export default ProjectClientCard;
