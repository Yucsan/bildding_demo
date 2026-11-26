// BidderProjectDetail.js
import React, { useEffect, useState, useContext } from 'react';
import {
    Box,
    Container,
    Grid,
    Stack,
    Typography,
    CircularProgress,
    LinearProgress,
    Card,
    CardMedia,
    CardContent,
    useTheme,
    Button,
    TextField,
    InputAdornment,
    Tooltip,
    Backdrop,
    Checkbox,
    FormControlLabel,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../../../config';
import { AuthContext } from '../../../context/AuthContext';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import esLocale from 'date-fns/locale/es';
import { emailBioRegex } from '../../../utils/validators';
import ConfirmAcceptProjectDialog from '../../dialogs/ConfirmAcceptProjectDialog';
import ConfirmRejectProjectDialog from '../../dialogs/ConfirmRejectProjectDialog';
import InfoIcon from '@mui/icons-material/Info';
import { useNavigate } from 'react-router-dom';
import BidderPaymentSetup from './BidderPaymentSetup';
import ProjectSpecs from '../ProjectSpecs';
import BidderRequestInfoForm from './BidderRequestInfoForm';

const parseLocalDate = dateStr => {
    if (!dateStr) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day); // mes comienza en 0
};

const BidderProjectDetail = ({ project }) => {
    console.log(project);
    const { auth } = useContext(AuthContext);
    const HDR = React.useMemo(() => ({ Authorization: `Bearer ${auth.token}` }), [auth.token]);

    const userId = auth?.user?.id;
    const userRole = auth?.user?.role;

    const isBidderCorrect = userRole === 'BIDDER' && userId === project.selectedBidderId;

    const theme = useTheme();
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(true);

    const [client, setClient] = useState(null);
    const photos = ['/images/projectsample1.jpg', '/images/projectsample2.jpg', '/images/projectsample3.jpg'];
    const { t } = useTranslation();
    const [galleryIds, setGalleryIds] = useState([]);
    const [galleryUrls, setGalleryUrls] = useState({});

    const statusMap = {
        PENDING_BIDDER: { label: t('project_detail_status_pending_bidder'), value: 30, color: 'warning' },
        IN_PROGRESS: { label: t('project_detail_status_in_progress'), value: 90, color: 'warning' },
        ORDERED: { label: t('project_detail_status_ordered'), value: 70, color: 'warning' },
        PENDING_CLIENT: { label: t('project_detail_status_pending_client'), value: 30, color: 'warning' },
        PENDING_PAYMENT: { label: t('project_detail_status_pending_payment'), value: 50, color: 'warning' },
        COMPLETED: { label: t('project_detail_status_completed'), value: 100, color: 'success' },
        CANCELLED: { label: t('project_detail_status_cancelled'), value: 0, color: 'error' },
    };
    const progress = statusMap[project.status] || { label: '-', value: 0, color: 'warning' };
    const [bioError, setBioError] = useState('');

    const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
    const [openRejectDialog, setOpenRejectDialog] = useState(false);

    const [acceptLoading, setAcceptLoading] = useState(false);
    const [rejectLoading, setRejectLoading] = useState(false);

    // DEBO REVIZAR ESTO SI SE ESTÁ USANDO************************************************************************************************
    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success'); // 'error' o 'success'

    const [loadingOverlay, setLoadingOverlay] = useState(false);
    const [needsInfo, setNeedsInfo] = useState(false);
    const navigate = useNavigate();
    const [optionTexts, setOptionTexts] = useState([]);

    const [priceAdjustment, setPriceAdjustment] = useState(project.incrementPrice || '');

    const [proposedDate, setProposedDate] = useState(() => {
        return project.status === 'PENDING_PAYMENT' && project.startDate ? parseLocalDate(project.startDate) : null;
    });

    const [estimatedDuration, setEstimatedDuration] = useState(project.workDuration || null);
    const [bidderComment, setBidderComment] = useState(project.incrementText || '');

    const isReadOnly = project.status !== 'PENDING_BIDDER';
    const [priceNotification, setPriceNotification] = useState(null);
    const [conversation, setConversation] = useState([]);

    useEffect(() => {
        if (!project?.id) return;

        const fetchServicesOptiona = async () => {
            try {
                const res = await fetch(`${API_URL}/project-options/${project.id}`, { headers: { ...HDR } })
                if (!res.ok) throw new Error('Error al obtener las opciones del servicio');
                const data = await res.json();
                setConversation(data);
            } catch (err) {
                console.error('Error al cargar conversación:', err);
            }
        };

        

        const fetchConversation = async () => {
            try {
                const res = await fetch(`${API_URL}/projects/project/${project.id}/conversation`, {
                    headers: HDR,
                });
                if (!res.ok) throw new Error('Error al obtener conversación');
                const data = await res.json();
                setConversation(data);
            } catch (err) {
                console.error('Error al cargar conversación:', err);
            }
        };

        fetchConversation();
    }, [project?.id]);

    useEffect(() => {
        if (!priceNotification || project.status === 'PENDING_BIDDER') return;

        if (priceNotification.incrementPrice) setPriceAdjustment(priceNotification.incrementPrice.toString());

        if (priceNotification.message) setBidderComment(priceNotification.message);

        if (project.startDate)
            // ✅ Usa la fecha correcta
            setProposedDate(parseLocalDate(project.startDate));

        if (project.workDuration) setEstimatedDuration(project.workDuration);
    }, [priceNotification]);

    const handleAcceptProject = async () => {
        if (!project?.id) return;

        setAcceptLoading(true);
        setLoadingOverlay(true);

        try {
            const response = await fetch(`${API_URL}/projects/${project.id}/bidder-response`, {
                method: 'PUT',
                headers: {
                    ...HDR,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    status: 'PENDING_PAYMENT',
                    incrementPrice: parseFloat(priceAdjustment),
                    startDate: proposedDate?.toLocaleDateString('sv-SE'),
                    incrementText: bidderComment,
                    workDuration: estimatedDuration ?? null,
                }),
            });

            if (!response.ok) throw new Error('Error al aceptar el proyecto');

            const updatedProject = await response.json();
            console.log('✅ Proyecto actualizado:', updatedProject);

            setSnackbarMessage('Proyecto aceptado con éxito');
            setSnackbarSeverity('success');
            setOpenSnackbar(true);
            setOpenConfirmDialog(false);

            navigate('/account', { state: { accepted: true } });
        } catch (error) {
            console.error('❌ Error al aceptar el proyecto:', error);
            setSnackbarMessage('Hubo un error al aceptar el proyecto. Intenta de nuevo.');
            setSnackbarSeverity('error');
            setOpenSnackbar(true);
            setLoadingOverlay(false);
        } finally {
            setAcceptLoading(false);
        }
    };

    const handleRejectProject = async () => {
        if (!project?.id) return;

        setRejectLoading(true);
        setLoadingOverlay(true);

        try {
            const response = await fetch(`${API_URL}/projects/${project.id}/bidder-response`, {
                method: 'PUT',
                headers: {
                    ...HDR,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    status: 'CANCELLED',
                }),
            });

            if (!response.ok) throw new Error('Error al rechazar el proyecto');

            const updated = await response.json();
            console.log('❌ Proyecto rechazado:', updated);

            setSnackbarMessage('Proyecto rechazado con éxito');
            setSnackbarSeverity('info'); // 🎨 Azul informativo
            setOpenSnackbar(true);

            setTimeout(() => {
                navigate('/account'); // redirige después de éxito
            }, 2000);
        } catch (error) {
            console.error('❌ Error al rechazar el proyecto:', error);
            setSnackbarMessage('Hubo un error al rechazar el proyecto. Intenta de nuevo.');
            setSnackbarSeverity('error');
            setOpenSnackbar(true);
            setLoadingOverlay(false);
        } finally {
            setRejectLoading(false);
        }
    };

    const handleRequestInfo = async () => {
        if (!project?.id) return;
        setLoadingOverlay(true);

        const payload = {
            message: bidderComment, // Solo se envía el texto del comentario
        };

        console.log('📤 Payload que se enviará al nuevo endpoint:', payload);

        try {
            const response = await fetch(`${API_URL}/projects/${project.id}/bidder-request-info`, {
                method: 'PUT',
                headers: {
                    ...HDR,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) throw new Error('Error al solicitar información');

            setSnackbarMessage('Solicitud enviada al cliente');
            setSnackbarSeverity('info');
            setOpenSnackbar(true);
            navigate('/account', { state: { infoSent: true } });
        } catch (error) {
            setSnackbarMessage('Hubo un error al solicitar información');
            setSnackbarSeverity('error');
            setOpenSnackbar(true);
        } finally {
            setLoadingOverlay(false);
        }
    };

    useEffect(() => {
        const fetchProjectImages = async () => {
            try {
                const response = await fetch(`${API_URL}/projects-images/${project.id}`, {
                    headers: HDR,
                });
                if (!response.ok) {
                    throw new Error('Error al obtener las imagenes del proyecto');
                }
                const data = await response.json();
                setGalleryIds(data.map(i => i.id));
            } catch (error) {
                console.error('Error al cargar imagenes del proyecto:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjectImages();
        console.log(galleryIds);
    }, [project]);

    useEffect(() => {
        const fetchQuote = async () => {
            if (!project?.selectedBidderId) return;
            try {
                const response = await fetch(`${API_URL}/projects/${project.id}/selected-bidder-quote`, {
                    headers: HDR,
                });
                if (!response.ok) throw new Error('No se pudo obtener la cotización');
                const data = await response.json();
                setQuote(data);
            } catch (error) {
                console.warn('Cotización no disponible:', error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchQuote();
    }, [project]);

    useEffect(() => {
        const fetchProjectOptions = async () => {
            if (!project?.id) return;
            try {
                const res = await fetch(`${API_URL}/project-specs/${project.id}/options`, {
                    headers: HDR,
                });
                if (!res.ok) throw new Error('No se pudieron obtener las opciones del proyecto');
                const data = await res.json(); // se espera un array de strings
                setOptionTexts(data);
            } catch (error) {
                console.error('Error obteniendo opciones del proyecto:', error);
            }
        };

        fetchProjectOptions();
    }, [project]);

    useEffect(() => {
        if (!HDR || galleryIds.length === 0) return;

        setGalleryUrls({});
        galleryIds.forEach(imageId => {
            fetch(`${API_URL}/projects-images/${project.id}/${imageId}/raw`, {
                headers: HDR,
            })
                .then(res => {
                    if (!res.ok) throw new Error('no ok');
                    return res.blob();
                })
                .then(blob => {
                    const objectUrl = URL.createObjectURL(blob);
                    setGalleryUrls(prev => ({
                        ...prev,
                        [imageId]: objectUrl,
                    }));
                })
                .catch(err => {
                    console.error(`Error descargando imagen ${imageId}`, err);
                });
        });
    }, [galleryIds, project]);

    useEffect(() => {
        const enrichProjectServices = async () => {
            if (!project?.services) return;

            try {
                const res = await fetch(`${API_URL}/services/summary?lang=${navigator.language}`);
                if (!res.ok) throw new Error('No se pudo obtener la lista de servicios');
                const servicesData = await res.json();
                const serviceNameMap = {};
                servicesData.forEach(service => {
                    service.subServices?.forEach(sub => {
                        serviceNameMap[sub.id] = {
                            subName: sub.name,
                            parentName: service.name,
                            measurementUnit: sub.measurement_unit || 'ud',
                        };
                    });
                });
                const enrichedServices = project.services.map(s => ({
                    ...s,
                    ...serviceNameMap[s.serviceId],
                }));
                // Actualiza el project con los servicios enriquecidos
                project.services = enrichedServices;
            } catch (error) {
                console.error('Error enriqueciendo servicios:', error);
            }
        };
        enrichProjectServices();
    }, [project]);

    useEffect(() => {
        const fetchClient = async () => {
            if (!project?.clientId) return;
            try {
                const res = await fetch(`${API_URL}/users/get/${project.clientId}`, {
                    headers: HDR,
                });
                if (!res.ok) throw new Error('No se pudo obtener el cliente');
                const data = await res.json();
                setClient(data);
            } catch (error) {
                console.warn('Cliente no disponible:', error.message);
            }
        };

        fetchClient();
    }, [project]);

    const validate = val => {
        if (/\d/.test(val)) {
            return t('bidderProfile_error_no_numbers_bio');
        }

        if (val.includes('@')) {
            return t('bidderProfile_error_no_email_bio');
        }

        if (emailBioRegex.test(val)) {
            return t('bidderProfile_error_no_email_bio');
        }

        return '';
    };

    const handleBioChange = e => {
        const val = e.target.value.slice(0, 350);
        const err = validate(val);
        setBidderComment(val);
        setBioError(err);
    };

    const sendConversationMessage = async () => {
        if (!bidderComment.trim()) return;

        try {
            const res = await fetch(`${API_URL}/notifications/project/${project.id}/conversation`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...HDR,
                },
                body: JSON.stringify({
                    type: 'CONVERSATION_MESSAGE',
                    message: bidderComment,
                }),
            });

            if (!res.ok) throw new Error('Error al enviar mensaje');

            setBidderComment('');
            setSnackbarMessage('Mensaje enviado');
            setSnackbarSeverity('success');
            setOpenSnackbar(true);

            // Recarga conversación
            const updated = await fetch(`${API_URL}/notifications/project/${project.id}/conversation`, {
                headers: HDR,
            });
            const data = await updated.json();
            setConversation(data);
        } catch (err) {
            console.error('Error al enviar mensaje:', err);
            setSnackbarMessage('Error al enviar mensaje');
            setSnackbarSeverity('error');
            setOpenSnackbar(true);
        }
    };

    if (loading) {
        return (
            <Box p={4} display="flex" justifyContent="center" alignItems="center">
                <CircularProgress />
            </Box>
        );
    }

    console.log('Project:', project.status);

    return (
        <Container maxWidth="xl" sx={{ mt: 1, mb: 6 }}>
            <Box
                sx={{
                    backgroundColor: '#004080', // azul oscuro, puedes cambiarlo
                    color: '#fff',
                    py: 2,
                    px: 3,
                    borderRadius: 1,
                    mb: 3,
                }}
            >
                <Typography
                    variant="h6"
                    sx={{
                        color: '#ffffff',
                        fontWeight: 'bold',
                    }}
                >
                    Proyecto esperando tu respuesta
                </Typography>
            </Box>
            {/********** Detalles del proyecto componente  Izquierda **********/}
            <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            width: { md: 380 },
                            flexShrink: 0,
                        }}
                    >
                        {galleryIds.length > 0 ? (
                            /* Carrusel siempre */
                            <Box
                                sx={{
                                    height: 250,
                                    position: 'relative',
                                    overflow: 'hidden',
                                    mb: 1,
                                }}
                            >
                                <Swiper
                                    modules={[Navigation, Pagination, A11y]}
                                    navigation
                                    pagination={{ clickable: true }}
                                    spaceBetween={16}
                                    slidesPerView={1}
                                    loop
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                    }}
                                >
                                    {galleryIds.map(id => (
                                        <SwiperSlide key={id}>
                                            <CardMedia
                                                component="img"
                                                image={galleryUrls[id]}
                                                sx={{
                                                    objectFit: 'cover',

                                                    // === Por defecto (cualquier ancho) ===
                                                    width: '100%',
                                                    height: '100%',

                                                    // === Solo entre 900px y 991px (inclusive) ===
                                                    '@media (min-width:900px) and (max-width:1115px)': {
                                                        width: 270,
                                                        height: 200,
                                                    },
                                                    '@media (min-width:1115px) and (max-width:1249px)': {
                                                        width: 340,
                                                        height: 250,
                                                    },
                                                }}
                                            />
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            </Box>
                        ) : (
                            <Card
                                component={'div'}
                                sx={{
                                    width: '100%',
                                    height: 250,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    border: '2px dashed #ccc',
                                    borderRadius: 2,
                                    cursor: 'default',
                                    mb: 1,
                                }}
                            ></Card>
                        )}
                    </Box>

                    <ProjectSpecs project={project} optionTexts={optionTexts} />
                </Grid>

                <Grid item xs={12} md={8}>
                    {['IN_PROGRESS', 'ORDERED'].includes(project.status) ? (
                        <BidderPaymentSetup project={project} quote={quote} />
                    ) : (
                        <Card>
                            <CardContent>
                                <Typography color="secondary" sx={{ mb: 1 }}>
                                    Estado: <strong>{progress.label}</strong>
                                </Typography>

                                <LinearProgress
                                    variant="determinate"
                                    value={progress.value}
                                    sx={{
                                        height: 8,
                                        borderRadius: 5,
                                        mt: 1,
                                        mb: 2,
                                        backgroundColor: 'grey.200',
                                        '& .MuiLinearProgress-bar': {
                                            backgroundColor: `${theme.palette[progress.color].main} !important`,
                                        },
                                    }}
                                />

                                {/* LUGAR DONDE MOSTRAR CONVERSACIÓN DEL PROYECTO  ----------------------------------------------------------------*/}
                                {project.status === 'PENDING_BIDDER' && conversation.length > 0 && (
                                    <Box mt={3}>
                                        <Typography variant="h6" gutterBottom>
                                            Conversación con el Cliente
                                        </Typography>

                                        {conversation.map((msg, index) => (
                                            <Box
                                                key={index}
                                                sx={{
                                                    bgcolor:
                                                        msg.notificationType === 'MOREINFO_TEXT_RESPONSE_CLIENT'
                                                            ? '#e3f2fd'
                                                            : '#fff3e0',
                                                    p: 2,
                                                    mb: 2,
                                                    borderRadius: 2,
                                                    border: '1px solid',
                                                    borderColor:
                                                        msg.notificationType === 'MOREINFO_TEXT_RESPONSE_CLIENT'
                                                            ? '#64b5f6'
                                                            : '#ffa726',
                                                }}
                                            >
                                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
                                                    {msg.notificationType === 'MOREINFO_TEXT_RESPONSE_CLIENT'
                                                        ? 'Cliente respondió:'
                                                        : 'Tú preguntaste:'}
                                                </Typography>
                                                <Typography variant="body1">{msg.message}</Typography>
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                    sx={{ display: 'block', mt: 1 }}
                                                >
                                                    {new Date(msg.createdAt).toLocaleString()}
                                                </Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                )}

                                <Typography variant="subtitle" fontWeight="bold" gutterBottom>
                                    {t('project_detail_services')}
                                </Typography>

                                <Stack spacing={2}>
                                    {project.services?.map((s, i) => {
                                        const breakdown = quote?.serviceBreakdown?.find(
                                            q => q.serviceId === s.serviceId
                                        );
                                        return (
                                            <Box
                                                key={s.serviceId || s.id || i}
                                                sx={{
                                                    p: 2,
                                                    border: '1px solid #eee',
                                                    borderRadius: 2,
                                                }}
                                            >
                                                <Typography fontWeight="bold">
                                                    {s.subName ?? s.description ?? 'Servicio'}
                                                </Typography>
                                                <Typography variant="body2">
                                                    <strong style={{ color: '#003366' }}>
                                                        Categoría: {s.parentName ?? 'Categoría desconocida'}{' '}
                                                    </strong>
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {t('project_detail_quantity', {
                                                        quantity: s.measurement ?? 'N/A',
                                                        unit: s.measurementUnit ?? 'ud',
                                                    })}
                                                </Typography>

                                                {breakdown && (
                                                    <>
                                                        <Typography variant="body2" color="text.secondary">
                                                            {t('project_detail_unit_price', {
                                                                price: breakdown.unitPrice.toFixed(2),
                                                            })}
                                                        </Typography>
                                                        <Typography
                                                            variant="body2"
                                                            fontWeight="medium"
                                                            color="primary.main"
                                                        >
                                                            {t('project_detail_subtotal', {
                                                                subtotal: breakdown.subtotal.toFixed(2),
                                                            })}
                                                        </Typography>
                                                    </>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Stack>

                                {/* Mostrar campos según el estado del checkbox */}
                                {project.status !== 'CANCELLED' && (
                                    <>
                                        <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={esLocale}>
                                            <Grid container spacing={2}>
                                                {needsInfo ? (
                                                    // Solo mostrar el campo de explicación si está marcado
                                                    <Grid item xs={12}>
                                                        <BidderRequestInfoForm
                                                            value={bidderComment}
                                                            onChange={e => {
                                                                setBidderComment(e.target.value);
                                                                const val = e.target.value.slice(0, 350);
                                                                const err = validate(val);
                                                                setBioError(err);
                                                            }}
                                                            error={bioError}
                                                            disabled={isReadOnly}
                                                            onSubmit={handleRequestInfo}
                                                            loading={loadingOverlay}
                                                        />
                                                    </Grid>
                                                ) : (
                                                    // Mostrar todos los campos si NO está marcado
                                                    <>
                                                        <Grid item xs={12}>
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    gap: 2,
                                                                    backgroundColor: '#f5f5f5',
                                                                    p: 2,
                                                                    borderRadius: 2,
                                                                    flexWrap: 'wrap',
                                                                    alignItems: 'flex-start',
                                                                }}
                                                            >
                                                                {/* Reajuste € */}
                                                                {/* Mostrar campos según el estado del checkbox */}
                                                                <LocalizationProvider
                                                                    dateAdapter={AdapterDateFns}
                                                                    adapterLocale={esLocale}
                                                                >
                                                                    <Grid container spacing={2} mt={1}>
                                                                        <>
                                                                            <Grid item xs={12}>
                                                                                <Box
                                                                                    sx={{
                                                                                        display: 'flex',
                                                                                        gap: 2,
                                                                                        backgroundColor: '#f5f5f5',
                                                                                        p: 2,
                                                                                        borderRadius: 2,
                                                                                        flexWrap: 'wrap',
                                                                                        alignItems: 'flex-start',
                                                                                    }}
                                                                                >
                                                                                    {/* Reajuste € */}

                                                                                    <Box flex={1} minWidth={260}>
                                                                                        <Box
                                                                                            display="flex"
                                                                                            alignItems="center"
                                                                                            gap={0.5}
                                                                                            mb={1}
                                                                                        >
                                                                                            <Typography
                                                                                                variant="subtitle"
                                                                                                fontWeight="bold"
                                                                                            >
                                                                                                Reajustes incremento de precio
                                                                                            </Typography>
                                                                                            <Tooltip title="Si necesitas ajustar el precio original, indica aquí el incremento sobre el precio base.">
                                                                                                <InfoIcon
                                                                                                    fontSize="small"
                                                                                                    sx={{
                                                                                                        color: '#919191',
                                                                                                    }}
                                                                                                />
                                                                                            </Tooltip>
                                                                                        </Box>
                                                                                        <TextField
                                                                                            fullWidth
                                                                                            variant="outlined"
                                                                                            type="text" // ⚠️ Cambiado a 'text' para controlar mejor la entrada
                                                                                            disabled={isReadOnly}
                                                                                            placeholder="Ingresa el incremento"
                                                                                            value={priceAdjustment}
                                                                                            onChange={e => {
                                                                                                const val = e.target.value;
                                                                                                // Solo permitir números o vacío
                                                                                                if (/^\d*$/.test(val)) {
                                                                                                    setPriceAdjustment(val);
                                                                                                }
                                                                                            }}
                                                                                            onKeyDown={e => {
                                                                                                if (
                                                                                                    !/[0-9]/.test(e.key) &&
                                                                                                    e.key !== 'Backspace' &&
                                                                                                    e.key !== 'Delete' &&
                                                                                                    e.key !== 'Tab' &&
                                                                                                    e.key !== 'ArrowLeft' &&
                                                                                                    e.key !== 'ArrowRight'
                                                                                                ) {
                                                                                                    e.preventDefault();
                                                                                                }
                                                                                            }}
                                                                                            error={
                                                                                                priceAdjustment !== '' &&
                                                                                                parseFloat(priceAdjustment) <= 0
                                                                                            }
                                                                                            helperText={
                                                                                                priceAdjustment !== '' &&
                                                                                                    parseFloat(priceAdjustment) <= 0
                                                                                                    ? 'Debe ser mayor que 0'
                                                                                                    : ''
                                                                                            }
                                                                                            inputProps={{ min: 1 }}
                                                                                            InputProps={{
                                                                                                endAdornment: (
                                                                                                    <InputAdornment position="end">
                                                                                                        €
                                                                                                    </InputAdornment>
                                                                                                ),
                                                                                            }}
                                                                                        />
                                                                                    </Box>

                                                                                    {/* Fecha */}
                                                                                    <Box flex={1} minWidth={260}>
                                                                                        <Box
                                                                                            display="flex"
                                                                                            alignItems="center"
                                                                                            gap={0.5}
                                                                                            mb={1}
                                                                                        >
                                                                                            <Typography
                                                                                                variant="subtitle"
                                                                                                fontWeight="bold"
                                                                                            >
                                                                                                Fecha de disponibilidad
                                                                                            </Typography>
                                                                                            <Tooltip title="La fecha exacta de inicio se acordará una vez hecha la reserva entre cliente y bidder.">
                                                                                                <InfoIcon
                                                                                                    fontSize="small"
                                                                                                    sx={{
                                                                                                        color: '#919191',
                                                                                                    }}
                                                                                                />
                                                                                            </Tooltip>
                                                                                        </Box>

                                                                                        <DatePicker
                                                                                            label="Selecciona la fecha"
                                                                                            value={proposedDate}
                                                                                            disabled={isReadOnly}
                                                                                            onChange={newVal =>
                                                                                                setProposedDate(newVal)
                                                                                            }
                                                                                            minDate={new Date()}
                                                                                            renderInput={params => (
                                                                                                <TextField
                                                                                                    {...params}
                                                                                                    fullWidth
                                                                                                    error={!proposedDate}
                                                                                                    helperText={
                                                                                                        !proposedDate
                                                                                                            ? 'La fecha es obligatoria'
                                                                                                            : ''
                                                                                                    }
                                                                                                />
                                                                                            )}
                                                                                        />
                                                                                    </Box>

                                                                                    {/* Duración estimada******************************************** */}
                                                                                    <Box flex={1} minWidth={260}>
                                                                                        <Box
                                                                                            display="flex"
                                                                                            alignItems="center"
                                                                                            gap={0.5}
                                                                                            mb={1}
                                                                                        >
                                                                                            <Typography
                                                                                                variant="subtitle"
                                                                                                fontWeight="bold"
                                                                                            >
                                                                                                Duración estimada
                                                                                            </Typography>
                                                                                            <Tooltip title="Cantidad de días estimada para completar el proyecto***.">
                                                                                                <InfoIcon
                                                                                                    fontSize="small"
                                                                                                    sx={{
                                                                                                        color: '#919191',
                                                                                                    }}
                                                                                                />
                                                                                            </Tooltip>
                                                                                        </Box>
                                                                                        <TextField
                                                                                            fullWidth
                                                                                            variant="outlined"
                                                                                            type="text" // ⚠️ Cambiado a 'text' para controlar mejor la entrada
                                                                                            placeholder="Ej: 5"
                                                                                            value={
                                                                                                estimatedDuration === null
                                                                                                    ? ''
                                                                                                    : estimatedDuration
                                                                                            }
                                                                                            disabled={isReadOnly}
                                                                                            onChange={e => {
                                                                                                const val = e.target.value;
                                                                                                if (/^\d*$/.test(val)) {
                                                                                                    setEstimatedDuration(
                                                                                                        val === ''
                                                                                                            ? null
                                                                                                            : parseInt(val)
                                                                                                    );
                                                                                                }
                                                                                            }}
                                                                                            onKeyDown={e => {
                                                                                                if (
                                                                                                    !/[0-9]/.test(e.key) &&
                                                                                                    e.key !== 'Backspace' &&
                                                                                                    e.key !== 'Delete' &&
                                                                                                    e.key !== 'Tab' &&
                                                                                                    e.key !== 'ArrowLeft' &&
                                                                                                    e.key !== 'ArrowRight'
                                                                                                ) {
                                                                                                    e.preventDefault();
                                                                                                }
                                                                                            }}
                                                                                            error={
                                                                                                estimatedDuration !== null &&
                                                                                                estimatedDuration < 1
                                                                                            }
                                                                                            helperText={
                                                                                                estimatedDuration !== null &&
                                                                                                    estimatedDuration < 1
                                                                                                    ? 'Debe ser al menos 1 día'
                                                                                                    : ''
                                                                                            }
                                                                                            inputProps={{ min: 1 }}
                                                                                            InputProps={{
                                                                                                endAdornment: (
                                                                                                    <InputAdornment position="end">
                                                                                                        días
                                                                                                    </InputAdornment>
                                                                                                ),
                                                                                            }}
                                                                                        />
                                                                                    </Box>
                                                                                </Box>
                                                                            </Grid>
                                                                        </>
                                                                    </Grid>
                                                                </LocalizationProvider>
                                                            </Box>
                                                        </Grid>
                                                        <Grid item xs={12}>
                                                            <Typography
                                                                variant="subtitle"
                                                                fontWeight="bold"
                                                                gutterBottom
                                                                sx={{ mt: { xs: 2, md: 0 } }}
                                                            >
                                                                {t('bidderProject_explain_price_increase')}
                                                            </Typography>
                                                            <TextField
                                                                fullWidth
                                                                multiline
                                                                rows={4}
                                                                variant="outlined"
                                                                value={bidderComment}
                                                                disabled={isReadOnly}
                                                                onChange={e => {
                                                                    setBidderComment(e.target.value);
                                                                    handleBioChange(e);
                                                                }}
                                                                error={!!bioError}
                                                                helperText={bioError}
                                                                inputProps={{ maxLength: 350 }}
                                                                placeholder="Describe aquí los motivos de los reajustes y cualquier otro comentario sobre la fecha o duración"
                                                            />
                                                            <Typography variant="caption" sx={{ mb: 2, display: 'block' }}>
                                                                {350 - bidderComment.length}{' '}
                                                                {t('bidderProfile_character_remaining')}
                                                            </Typography>
                                                        </Grid>
                                                    </>
                                                )}
                                            </Grid>
                                        </LocalizationProvider>


                                        <Box sx={{ mt: 2 }}>
                                            <FormControlLabel
                                                control={
                                                    <Checkbox
                                                        checked={needsInfo}
                                                        disabled={isReadOnly}
                                                        onChange={e => setNeedsInfo(e.target.checked)}
                                                        color="primary"
                                                    />
                                                }
                                                label="¿Necesitas más información?"
                                                sx={{ mt: 2 }}
                                            />
                                        </Box>



                                        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                            <Button
                                                variant="contained"
                                                onClick={() => setOpenConfirmDialog(true)}
                                                sx={{
                                                    whiteSpace: 'nowrap',
                                                    textTransform: 'none',
                                                    fontSize: '0.875rem',
                                                    fontWeight: 'bold',
                                                    height: 36,
                                                    px: 2,
                                                    py: 1,
                                                    borderRadius: 2,
                                                    backgroundColor: '#098b12',
                                                    color: '#ffffff',
                                                    '&:hover': {
                                                        backgroundColor: '#0f5f06',
                                                        color: '#ffffff',
                                                    },
                                                }}
                                                disabled={
                                                    needsInfo ||
                                                    acceptLoading ||
                                                    !proposedDate ||
                                                    !estimatedDuration ||
                                                    isReadOnly // Deshabilitado si falta la fecha o la duración
                                                }
                                            >
                                                {t('bidderWaitingResponse_accept_project')}
                                            </Button>
                                            <Button
                                                variant="contained"
                                                onClick={() => setOpenRejectDialog(true)}
                                                disabled={needsInfo || rejectLoading || isReadOnly}
                                                sx={{
                                                    whiteSpace: 'nowrap',
                                                    textTransform: 'none',
                                                    fontSize: '0.875rem',
                                                    height: 36,
                                                    px: 2,
                                                    py: 1,
                                                    borderRadius: 2,
                                                    color: '#ffffff',
                                                    backgroundColor: '#ff022c',
                                                    fontWeight: 'bold',
                                                    '&:hover': {
                                                        color: '#ffffff',
                                                        borderColor: '#FF6600',
                                                        backgroundColor: '#a90b26',
                                                    },
                                                }}
                                            >
                                                Rechazar Proyecto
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
                                                disabled={!needsInfo || !!bioError || bidderComment.trim() === '' || isReadOnly}
                                                onClick={handleRequestInfo}
                                            >
                                                Solicitar información
                                            </Button>
                                        </Box>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </Grid>
            </Grid>

            <ConfirmAcceptProjectDialog
                open={openConfirmDialog}
                onClose={() => setOpenConfirmDialog(false)}
                onConfirm={handleAcceptProject}
                loading={acceptLoading}
            />

            <ConfirmRejectProjectDialog
                open={openRejectDialog}
                onClose={() => setOpenRejectDialog(false)}
                onConfirm={handleRejectProject}
                loading={rejectLoading}
            />
            <Backdrop
                sx={{
                    color: '#fff',
                    zIndex: theme => theme.zIndex.modal + 1,
                }}
                open={loadingOverlay}
            >
                <CircularProgress color="inherit" />
            </Backdrop>
        </Container>
    );
};

export default BidderProjectDetail;
