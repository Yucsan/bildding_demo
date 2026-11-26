import React, { useState, useEffect, useContext } from 'react';
import {
    Box,
    Button,
    Card,
    CardContent,
    LinearProgress,
    Stack,
    TextField,
    Tooltip,
    Typography,
    useTheme,
    Grid,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';

import { useTranslation } from 'react-i18next';
import ConfirmDeleteProjectDialog from '../../dialogs/ConfirmDeleteProjectDialog';
import { API_URL } from '../../../config';
import DeleteIcon from '@mui/icons-material/Delete';
import BidderSimpleResponse from './BidderSimpleResponse';
import BidderFullResponse from './BidderFullResponse';
import ProjectConversation from '../bidderDetailComponents/ProjectConversation';
import { AuthContext } from '../../../context/AuthContext';
import ProjectServices from './ProjectServices'; // Ajusta la ruta si está en otra carpeta
import ProjectActionForm from './projectActionForm';

const ProjectSummaryCard = ({
    project,
    quote,
    isDraft,
    isPendingBidder,
    isPendingPayment,
    onTitleUpdated,
    onDelete,
    optionTexts = [],
    priceNotification,
    clientComment,
    setClientComment,
    bioError,
    handleBioChange,
    onSendClientComment,
    setSnackbarMessage, // 👈 Asegúrate de incluir esto
    setSnackbarSeverity, // 👈 Y esto
    setOpenSnackbar, // 👈 Y esto
}) => {
    const navigate = useNavigate();

    const { auth } = useContext(AuthContext); // 👈 necesario para saber quién es el cliente
    const { t } = useTranslation();
    const theme = useTheme();
    const [hasBidderResponded, setHasBidderResponded] = useState(false);
    const [editTitle, setEditTitle] = useState(project.title);
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [conversation, setConversation] = useState([]);
	
	const clientResponses = conversation.filter(
	  msg => msg.notificationType === 'MOREINFO_TEXT_RESPONSE_CLIENT'
	).length;

	const bidderResponses = conversation.filter(
	  msg => msg.notificationType === 'MOREINFO_TEXT_RESPONSE_BIDDER'
	).length;

	const hasClientResponded = clientResponses >= bidderResponses;

    //const hasClientResponded = conversation.some(msg => msg.notificationType === 'MOREINFO_TEXT_RESPONSE_CLIENT');
    const [loadingResponse, setLoadingResponse] = useState(false);

    const getProgressData = status => {
        switch (status) {
            case 'DRAFT':
                return {
                    value: 10,
                    color: 'warning',
                    label: t('project_detail_status_draft'),
                };
            case 'PENDING_BIDDER':
                return {
                    value: 30,
                    color: 'warning',
                    label: t('project_detail_status_pending_bidder'),
                };
            case 'PENDING_CLIENT':
                return {
                    value: 30,
                    color: 'warning',
                    label: t('project_detail_status_pending_client'),
                };
            case 'PENDING_PAYMENT':
                return {
                    value: 50,
                    color: 'warning',
                    label: t('project_detail_status_pending_payment'),
                };
            case 'ORDERED':
            return {
                value: 70,
                color: 'warning',
                label: t('project_detail_status_ordered'),
            };
            case 'IN_PROGRESS':
                return {
                    value: 90,
                    color: 'info',
                    label: t('project_detail_status_in_progress'),
                };
            case 'COMPLETED':
                return {
                    value: 100,
                    color: 'success',
                    label: t('project_detail_status_completed'),
                };
            case 'CANCELLED':
                return {
                    value: 0,
                    color: 'error',
                    label: t('project_detail_status_canceled'),
                };
            default:
                return {
                    value: 100,
                    color: 'secondary',
                    label: t('project_detail_status_unknown'),
                };
        }
    };

    const progress = getProgressData(project.status);

    //FUNCION DE GUARDADO DEL TITULO
    const handleTitleSave = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/projects/${project.id}/title`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ title: editTitle }),
            });

            if (!response.ok) throw new Error('Error al guardar el título');

            const updated = await response.json();
            onTitleUpdated(updated.title);
            setIsEditingTitle(false);
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/projects/${project.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) throw new Error('No se pudo eliminar el proyecto');

            if (typeof onDelete === 'function') {
                onDelete();
            }
        } catch (error) {
            console.error('Error al eliminar el proyecto:', error);
        } finally {
            setDeleting(false);
            setDeleteDialogOpen(false);
        }
    };

    console.log('QUOTE DATA:', quote);
    const safeQuote = quote || {};

    useEffect(() => {
        const fetchHasBidderResponded = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`http://localhost:8080/bildding/projects/${project.id}/has-bidder-response`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!res.ok) throw new Error('Error al verificar respuesta del bidder');
                const responded = await res.json();
                setHasBidderResponded(responded);
            } catch (err) {
                console.error('Error al consultar has-bidder-response:', err);
            }
        };

        fetchHasBidderResponded();
    }, [project.id]);

    // Cargar conversación del proyecto
    useEffect(() => {
        const fetchConversation = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_URL}/projects/project/${project.id}/conversation`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (!res.ok) throw new Error('Error al obtener la conversación');

                const data = await res.json();
                setConversation(data); // Lista ordenada por fecha
            } catch (err) {
                console.error('Error cargando conversación:', err);
            }
        };

        if (project?.id) {
            fetchConversation();
        }
    }, [project?.id]);

    const handleClientResponse = async () => {
        if (!project?.id || !clientComment.trim()) return;

        setLoadingResponse(true); // 🔄 Inicia loader

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/projects/${project.id}/client-response-info`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ message: clientComment.trim() }),
            });

            if (!response.ok) throw new Error('Error al enviar respuesta');

            // Limpiar campo y recargar conversación
            setClientComment('');
            const updatedConversation = await fetch(`${API_URL}/projects/project/${project.id}/conversation`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await updatedConversation.json();
            setConversation(data);

            // Mostrar feedback
            setSnackbarMessage('Respuesta enviada correctamente');
            setSnackbarSeverity('success');
            setOpenSnackbar(true);
        } catch (err) {
            console.error('Error enviando respuesta del cliente:', err);
            setSnackbarMessage('Ocurrió un error al enviar la respuesta');
            setSnackbarSeverity('error');
            setOpenSnackbar(true);
        } finally {
            setLoadingResponse(false); // 🔄 Detiene loader
        }
    };

    return (
        <Card sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <CardContent>
                <Typography
                    fontWeight="regular"
                    color="secondary.main"
                    sx={{
                        mt: 1,
                        width: 'fit-content',
                        fontSize: '1rem',
                    }}
                >
                    Estado:{' '}
                    <Box component="span" sx={{ /*textTransform: 'uppercase',*/ fontWeight: 'bold' }}>
                        {progress.label}
                    </Box>
                </Typography>

                <LinearProgress
                    variant="determinate"
                    value={progress.value}
                    sx={{
                        height: 8,
                        borderRadius: 5,
                        mt: 1,
                        mb: 2,
                        backgroundColor: 'grey.200', // fondo gris claro
                        '& .MuiLinearProgress-bar': {
                            backgroundColor: theme.palette[progress.color].main, // color dinámico según estado
                        },
                    }}
                />

                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Nombre de Proyecto:
                </Typography>

                {isDraft ? (
                    isEditingTitle ? (
                        <Stack direction="row" spacing={2} alignItems="center">
                            <TextField
                                variant="outlined"
                                size="small"
                                value={editTitle}
                                onChange={e => setEditTitle(e.target.value)}
                            />
                            <Button
                                variant="contained"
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
                                    color: '#FF6600', // texto naranja
                                    '&:hover': {
                                        backgroundColor: '#FF6600', // fondo naranja
                                        color: '#003366', // texto azul
                                    },
                                }}
                                onClick={handleTitleSave}
                            >
                                Guardar título
                            </Button>

                            <Button
                                variant="outlined"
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
                                }}
                                onClick={() => {
                                    setIsEditingTitle(false);
                                    setEditTitle(project.title);
                                }}
                            >
                                Cancelar
                            </Button>
                        </Stack>
                    ) : (
                        <Stack direction="row" spacing={2} alignItems="center">
                            <Typography variant="h5">{project.title}</Typography>
                            <Button
                                variant="outlined"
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
                                }}
                                onClick={() => setIsEditingTitle(true)}
                            >
                                Editar título
                            </Button>
                        </Stack>
                    )
                ) : (
                    <Typography variant="body1" fontWeight="medium">
                        {project.title}
                    </Typography>
                )}

                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 3 }}>
                    {t('project_detail_estimated_price')}
                </Typography>

                <Typography variant="h5" color="primary" gutterBottom>
                    {project.status === 'DRAFT'
                        ? '---'
                        : project.totalPrice
                        ? `${project.totalPrice.toFixed(2)} €`
                        : t('project_detail_price_pending')}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    {t('project_detail_created_at', {
                        date: new Date(project.createdAt).toLocaleDateString('sv-SE'),
                    })}
                </Typography>

                {['PENDING_CLIENT', 'PENDING_BIDDER'].includes(project?.status) && conversation.length > 0 && (
                    <Box mt={3}>
                        <Typography variant="h6" gutterBottom>
                            Conversación
                        </Typography>
                        {conversation.map((msg, index) => (
                            <Box
                                key={index}
                                sx={{
                                    bgcolor:
                                        msg.notificationType === 'MOREINFO_TEXT_RESPONSE_BIDDER'
                                            ? '#fff3e0'
                                            : '#e3f2fd',
                                    p: 2,
                                    borderRadius: 2,
                                    mb: 2,
                                    border: '1px solid',
                                    borderColor:
                                        msg.notificationType === 'MOREINFO_TEXT_RESPONSE_BIDDER'
                                            ? '#ffa726'
                                            : '#64b5f6',
                                }}
                            >
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                    {msg.notificationType === 'MOREINFO_TEXT_RESPONSE_BIDDER'
                                        ? 'Bidder preguntó:'
                                        : 'Tú respondiste:'}
                                </Typography>
                                <Typography variant="body1">{msg.message}</Typography>
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                                    {new Date(msg.createdAt).toLocaleString()}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                )}

                {project?.status === 'PENDING_CLIENT' && (
                    <Box mt={3}>
                        {!hasClientResponded ? (
                            <ProjectActionForm
                                isReadOnly={false}
                                needsInfo={false}
                                bidderComment={clientComment}
                                setBidderComment={setClientComment}
                                bioError={bioError}
                                handleBioChange={handleBioChange}
                                onRequestInfo={handleClientResponse}
                                t={t}
                                loading={loadingResponse}
                            />
                        ) : (
                            <Typography variant="body2" sx={{ mt: 2 }}>
                                Ya has respondido a las dudas del profesional.
                            </Typography>
                        )}
                    </Box>
                )}

                {hasBidderResponded && project.status === 'PENDING_PAYMENT' && (
                    <BidderFullResponse
                        quote={safeQuote}
                        priceNotification={priceNotification || {}}
                        project={project}
                    />
                )}
            </CardContent>
            <ConfirmDeleteProjectDialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                onConfirm={handleDelete}
                loading={deleting}
            />
        </Card>
    );
};

export default ProjectSummaryCard;
