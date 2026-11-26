import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { API_URL } from '../../../config'; // variable de entorno para la URL de la API
import { useTranslation } from 'react-i18next';
import ProjectSummaryCard from './ProjectSummaryCard';
import ProjectServices from './ProjectServices';
import Login from '../../login/Login';
import MuiAlert from '@mui/material/Alert';
import { emailBioRegex } from '../../../utils/validators';
import ProjectSpecs from '../ProjectSpecs';

import {
    Box,
    Button,
    Card,
    CircularProgress,
    Container,
    Grid,
    Stack,
    Typography,
    CardMedia,
    IconButton,
    Snackbar,
    Slide,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
} from '@mui/material';
import UploadIcon from '@mui/icons-material/Upload';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import HideOnScroll from '../../Toolbar';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import Footer from '../../Footer';


function SlideTransition(props) {
    return <Slide {...props} direction="left" />;
}

const ProjectDetails = () => {
    const { t } = useTranslation();
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quote, setQuote] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [galleryIds, setGalleryIds] = useState([]);
    const [galleryUrls, setGalleryUrls] = useState({});
    const [isPendingBidder, setIsPendingBidder] = useState(false);
    const [isPendingPayment, setIsPendingPayment] = useState(false);
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const [error, setError] = useState('');
    const [optionTexts, setOptionTexts] = useState([]);
    const { auth } = useContext(AuthContext);
    const editable = project?.status === 'DRAFT' || project?.status === 'PENDING_CLIENT';

    const HDR = React.useMemo(() => ({ Authorization: `Bearer ${auth.token}` }), [auth.token]);

    const [isDraft, setIsDraft] = useState(false);

    const location = useLocation();
    // estado para login
    const [loginOpen, setLoginOpen] = useState(false);
    const [loginRole, setLoginRole] = useState('CLIENT');
    const [reload, setReload] = useState(0);

    const [openSnackbar, setOpenSnackbar] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarSeverity, setSnackbarSeverity] = useState('success');

    const [clientComment, setClientComment] = useState('');
    const [bioError, setBioError] = useState('');

    const [priceNotification, setPriceNotification] = useState(null);
    const [imagesLoading, setImagesLoading] = useState(true);
    const [paymentPlan, setPaymentPlan] = useState([]);

    // capturamos ?role=CLIENT o BIDDER de la URL
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const r = params.get('role');
        if (r === 'BIDDER' || r === 'CLIENT') setLoginRole(r);
    }, [location.search]);

    useEffect(() => {
        if (!project) return;

        const checkPendingPayment = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_URL}/projects/${project.id}/is-pendingPayment`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!res.ok) throw new Error('No se pudo verificar estado PENDING_PAYMENT');

                const isPending = await res.json();
                setIsPendingPayment(isPending);
            } catch (err) {
                console.error('Error verificando estado PENDING_PAYMENT:', err);
            }
        };

        checkPendingPayment();
    }, [project]);

    useEffect(() => {
        if (!project?.id) return;

        const fetchProjectOptions = async () => {
            try {
                const res = await fetch(`${API_URL}/project-specs/${project.id}/options`, { headers: HDR });
                if (!res.ok) throw new Error('No se pudieron obtener las especificaciones del proyecto');
                const data = await res.json(); // Se espera un array de strings
                setOptionTexts(data);
            } catch (error) {
                console.error('Error obteniendo especificaciones:', error);
            }
        };

        fetchProjectOptions();
    }, [project]);

    useEffect(() => {
        if (!project) return;

        const checkPendingBidder = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_URL}/projects/${project.id}/is-pendingBidder`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!res.ok) throw new Error('No se pudo verificar estado PENDING_BIDDER');

                const isPending = await res.json();
                setIsPendingBidder(isPending);
            } catch (err) {
                console.error('Error verificando estado PENDING_BIDDER:', err);
            }
        };

        checkPendingBidder();
    }, [project]);

    // Cargar proyecto
    useEffect(() => {
        const fetchProjectAndServices = async () => {
            try {
                // Llamadas paralelas: proyecto + servicios + imágenes + opciones
                const [projectRes, servicesRes, imgRes, optionsRes] = await Promise.all([
                    fetch(`${API_URL}/projects/${id}`, { headers: { ...HDR } }),
                    fetch(`${API_URL}/services/summary?lang=${navigator.language}`, { headers: { ...HDR } }),
                    fetch(`${API_URL}/projects-images/${id}`, { headers: { ...HDR } }),
                    fetch(`${API_URL}/project-options/${id}`, { headers: { ...HDR } }),
                ]);

                // Manejo de errores: ahora incluimos todos los .ok
                if (!projectRes.ok || !servicesRes.ok || !imgRes.ok || !optionsRes.ok) {
                    if (projectRes.status === 403) {
                        setLoginOpen(true);
                        return;
                    }
                    throw new Error('Error al obtener datos de proyecto, servicios, imágenes u opciones');
                }

                // Parseo de JSON de las cuatro respuestas
                const [projectData, servicesData, imagesData, optionsData] = await Promise.all([
                    projectRes.json(),
                    servicesRes.json(),
                    imgRes.json(),
                    optionsRes.json(),
                ]);

                // Mapa para nombres de sub-servicios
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

                // Mapa para texto de la opción de cada servicio
                const optionTextMap = {};
                optionsData.forEach(opt => {
                    const sid = opt.serviceId;           
                    if (!optionTextMap[sid]) optionTextMap[sid] = [];
                    optionTextMap[sid].push(opt.optionText);
                });

                // Enriquecemos los servicios del proyecto
                const enrichedServices = projectData.services?.map(s => ({
                    serviceId: s.serviceId,
                    measurement: s.measurement,
                    ...serviceNameMap[s.serviceId],
                    optionTexts:  optionTextMap[s.serviceId] || [],
                }));
                console.log('enrichedServices', enrichedServices);

                // Guardamos en estado
                setProject({ ...projectData, services: enrichedServices });
                setGalleryIds(imagesData.map(i => i.id));
            } catch (error) {
                console.error('Error al cargar proyecto, servicios, imágenes u opciones:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjectAndServices();
    }, [id, HDR, reload]);


    const handleLoginSuccess = () => {
        setLoginOpen(false);
        // forzamos reload para reintentar fetchProjectAndServices
        setReload(r => r + 1);
    };

    useEffect(() => {
        if (!HDR || galleryIds.length === 0) {
            setImagesLoading(false);
            return;
        }

        setImagesLoading(true);
        setGalleryUrls({});
        let loaded = 0;

        galleryIds.forEach(imageId => {
            fetch(`${API_URL}/projects-images/${id}/${imageId}/raw`, { headers: HDR })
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
                })
                .finally(() => {
                    loaded++;
                    if (loaded === galleryIds.length) {
                        setImagesLoading(false);
                    }
                });
        });
    }, [HDR, galleryIds, id]);

    // Guardar título del proyecto
    useEffect(() => {
        if (project) setEditTitle(project.title);
    }, [project]);

    // Cargar cotización del bidder asignado
    useEffect(() => {
        const fetchQuote = async () => {
            if (!project?.selectedBidderId) return;

            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_URL}/projects/${project.id}/selected-bidder-quote`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!response.ok) throw new Error('No se pudo obtener la cotización');

                const data = await response.json();
                setQuote(data);
            } catch (error) {
                console.warn('Cotización no disponible:', error.message);
            }
        };

        fetchQuote();
    }, [project]);

    useEffect(() => {
        if (!project?.id) return;

        const fetchIncrementNotification = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_URL}/notifications/project/${project.id}/increment-response`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (res.status === 204) {
                    setPriceNotification(null); // No hay notificación
                    return;
                }

                if (!res.ok) throw new Error('Error al obtener notificación');

                const data = await res.json();
                setPriceNotification(data);
            } catch (err) {
                console.error('Error obteniendo incremento del bidder:', err);
            }
        };

        fetchIncrementNotification();
    }, [project]);

    const handleWorkUpload = async e => {
        const file = e.target.files?.[0];
        if (!file) return;
        setError('');

        if (file.size > MAX_FILE_SIZE) {
            setError(t('imageTooLarge'));
            return;
        }
        try {
            const form = new FormData();
            form.append('file', file);
            form.append('type', 'WORK');
            const resp = await fetch(`${API_URL}/projects-images/${project.id}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${auth.token}` },
                body: form,
            });
            if (!resp.ok) throw new Error('Upload failed');
            const dto = await resp.json();
            setGalleryIds(prev => [...prev, dto.id]);
            setGalleryUrls(prev => ({ ...prev, [dto.id]: dto.imageUrl }));
        } catch (err) {
            console.error('Error subiendo WORK image', err);
        }
    };

    const handleWorkDelete = async imageId => {
        try {
            const resp = await fetch(`${API_URL}/projects-images/${project.id}/${imageId}`, {
                method: 'DELETE',
                headers: { authorization: `Bearer ${auth.token}` },
            });
            if (!resp.ok) throw new Error('Delete failed');

            setGalleryIds(prev => prev.filter(id => id !== imageId));
            setGalleryUrls(prev => {
                const copy = { ...prev };
                delete copy[imageId];
                return copy;
            });
        } catch (err) {
            console.error('Error borrando WORK image', err);
            alert(t('completeProject.deleteImageError'));
        }
    };

    const handleSendClientComment = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/projects/${project.id}/bidder-response`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    incrementText: clientComment.trim(),
                    status: 'PENDING_BIDDER', // 👈 Aquí se fuerza el cambio de estado
                }),
            });

            if (!response.ok) throw new Error('Error al enviar la respuesta del cliente');

            setSnackbarMessage('Respuesta enviada correctamente');
            setSnackbarSeverity('success');
            setOpenSnackbar(true);
            setClientComment('');
            setReload(r => r + 1);
        } catch (error) {
            console.error('Error al enviar respuesta:', error);
            setSnackbarMessage('Ocurrió un error al enviar la respuesta');
            setSnackbarSeverity('error');
            setOpenSnackbar(true);
        }
    };

    // REVIZA QUE EL PROYECTO ESTE EN DRAFT
    useEffect(() => {
        if (!project) return;

        const checkDraft = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await fetch(`${API_URL}/projects/${project.id}/is-draft`, {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (!res.ok) throw new Error('No se pudo verificar estado DRAFT');

                const isDraftFromBackend = await res.json();
                setIsDraft(isDraftFromBackend);
            } catch (err) {
                console.error('Error verificando estado DRAFT:', err);
            }
        };

        checkDraft();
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
        setClientComment(val);
        setBioError(err);
    };

    // Cargar pagos del proyecto
    useEffect(() => {
        if (!project?.id) return;
        const fetchPayments = async () => {
            try {
                const res = await fetch(`${API_URL}/payments/project/${project.id}`, {
                    headers: { Authorization: `Bearer ${auth.token}` },
                });
                if (!res.ok) return;
                const data = await res.json();
                const pagos = data
                    .map(p => ({
                        amount: p.amount,
                        percentage: (p.percentage * 100).toFixed(2),
                        status: p.status === 'COMPLETED' ? 'PAGADO' : 'PENDIENTE',
                        date: new Date(p.payDateProposal || p.date || p.pay_date_proposal),
                        locked: p.status === 'COMPLETED',
                    }))
                    .sort((a, b) => new Date(a.date) - new Date(b.date));
                setPaymentPlan(pagos);
            } catch (err) {
                setPaymentPlan([]);
            }
        };
        fetchPayments();
    }, [project, auth.token]);

    if (loginOpen) {
        return (
            <Login open={true} onClose={() => setLoginOpen(false)} onSuccess={handleLoginSuccess} role={loginRole} />
        );
    }

    if (loading) {
        return (
            <Box p={4} display="flex" justifyContent="center" alignItems="center">
                <CircularProgress />
            </Box>
        );
    }

    if (!project) {
        return (
            <Box p={4}>
                <Typography variant="h6">{t('project_detail_not_found')}</Typography>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#FFFFFF',
            }}
        >
            <HideOnScroll hasBanner={false} />

            <Container maxWidth="xl" sx={{ pt: 12, pb: 6 }}>
                <Grid container spacing={4} alignItems="flex-start">
                    {/* Galería de fotos*/}
                    <Grid item xs={12} md={4}>
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                width: 450,
                                flexShrink: 0,
                            }}
                        >
                            {galleryIds.length === 0 ? (
                                /* Placeholder siempre */
                                <Card
                                    component={editable ? 'label' : 'div'}
                                    sx={{
                                        width: '100%',
                                        height: 250,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        border: '2px dashed #ccc',
                                        borderRadius: 2,
                                        cursor: editable ? 'pointer' : 'default',
                                        mb: 1,
                                    }}
                                >
                                    {editable && (
                                        <>
                                            <input hidden accept="image/*" type="file" onChange={handleWorkUpload} />
                                            <UploadIcon sx={{ fontSize: 48, color: '#777' }} />
                                        </>
                                    )}
                                </Card>
                            ) : (
                                <Box
                                    sx={{
                                        height: 250,
                                        position: 'relative',
                                        overflow: 'hidden',
                                        mb: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {imagesLoading ? (
                                        <CircularProgress />
                                    ) : (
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
                                                    <Card
                                                        sx={{
                                                            width: 450,
                                                            height: 250,
                                                            position: 'relative',
                                                            borderRadius: 2,
                                                            boxShadow: 1,
                                                        }}
                                                    >
                                                        <CardMedia
                                                            component="img"
                                                            image={galleryUrls[id]}
                                                            sx={{
                                                                width: '100%',
                                                                height: '100%',
                                                                objectFit: 'cover',
                                                            }}
                                                        />
                                                        {editable && (
                                                            <>
                                                                <IconButton
                                                                    onClick={() => handleWorkDelete(id)}
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        top: 8,
                                                                        right: 8,
                                                                        bgcolor: 'rgba(255,255,255,0.8)',
                                                                        '&:hover': { bgcolor: 'rgba(255,0,0,0.2)' },
                                                                    }}
                                                                >
                                                                    <DeleteIcon
                                                                        fontSize="small"
                                                                        sx={{ color: '#FF6600' }}
                                                                    />
                                                                </IconButton>

                                                                <IconButton
                                                                    component="label"
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        bottom: 8,
                                                                        right: 8,
                                                                        bgcolor: 'rgba(255,255,255,0.8)',
                                                                        '&:hover': { bgcolor: 'rgba(0,123,255,0.2)' },
                                                                    }}
                                                                >
                                                                    <input
                                                                        hidden
                                                                        accept="image/*"
                                                                        type="file"
                                                                        onChange={handleWorkUpload}
                                                                    />
                                                                    <UploadIcon
                                                                        fontSize="small"
                                                                        sx={{ color: '#007bff' }}
                                                                    />
                                                                </IconButton>
                                                            </>
                                                        )}
                                                    </Card>
                                                </SwiperSlide>
                                            ))}
                                        </Swiper>
                                    )}
                                </Box>
                            )}
                            <ProjectSpecs project={project} optionTexts={optionTexts} />
                            {error && (
                                <Typography
                                    variant="body2"
                                    color="error"
                                    backgroundColor="rgba(255, 0, 0, 0.1)"
                                    sx={{ mb: 1, textAlign: 'center' }}
                                >
                                    {error}
                                </Typography>
                            )}
                        </Box>
                    </Grid>

                    {/* Contenedor con resumen y servicios */}
                    <Grid item xs={12} md={8}>
                        <Stack spacing={4}>
                            <ProjectSummaryCard
                                project={project}
                                quote={quote}
                                isDraft={isDraft}
                                isPendingBidder={isPendingBidder}
                                isPendingPayment={isPendingPayment}
                                onTitleUpdated={newTitle => setProject(prev => ({ ...prev, title: newTitle }))}
                                onDelete={() => navigate('/account')}
                                optionTexts={optionTexts}
                                priceNotification={priceNotification}
                                clientComment={clientComment}
                                setClientComment={setClientComment}
                                bioError={bioError}
                                handleBioChange={handleBioChange}
                                onSendClientComment={handleSendClientComment}
                                setOpenSnackbar={setOpenSnackbar}
                                setSnackbarMessage={setSnackbarMessage}
                                setSnackbarSeverity={setSnackbarSeverity}
                            />

                            <ProjectServices
                                project={project}
                                quote={quote}
                                isDraft={isDraft}
                                isPendingBidder={isPendingBidder}
                            />

                            {isPendingPayment && (
                                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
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
                                            backgroundColor: '#003366', // Azul oscuro
                                            color: '#FF6600',
                                            '&:hover': {
                                                backgroundColor: '#FF6600', // Naranja
                                                color: '#003366',
                                            },
                                        }}
                                        onClick={() => navigate(`/project/payment/${project.id}`)}
                                    >
                                        Pagar y reservar
                                    </Button>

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
                                            backgroundColor: '#ff022c',
                                            color: '#ffffff',
                                            '&:hover': {
                                                backgroundColor: '#a90b26',
                                                color: '#ffffff',
                                            },
                                        }}
                                        onClick={() => {
                                            console.log('Rechazado');
                                        }}
                                    >
                                        Rechazar
                                    </Button>
                                </Box>
                            )}
                        </Stack>
                        {/* Tabla de plan de pagos */}
                        {paymentPlan.length > 0 && (
                            <Container maxWidth="md" sx={{ mt: 6, mb: 6 }}>
                                <Typography variant="h6" mt={4} mb={2}>
                                    Plan de Pagos
                                </Typography>
                                <Table sx={{ mt: 2 }}>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Importe (€)</TableCell>
                                            <TableCell>% del total</TableCell>
                                            <TableCell>Estado</TableCell>
                                            <TableCell>Fecha estimada</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {paymentPlan.map((p, i) => (
                                            <TableRow key={i} sx={p.locked ? { backgroundColor: '#f3f3f3' } : {}}>
                                                <TableCell>{p.amount.toFixed(2)}</TableCell>
                                                <TableCell>{p.percentage}%</TableCell>
                                                <TableCell>{p.status}</TableCell>
                                                <TableCell>{p.date.toLocaleDateString()}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </Container>
                        )}
                    </Grid>
                </Grid>
            </Container>
            <Footer />
            <Snackbar
                open={openSnackbar}
                onClose={() => setOpenSnackbar(false)}
                autoHideDuration={3000}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                TransitionComponent={SlideTransition}
            >
                <MuiAlert
                    onClose={() => setOpenSnackbar(false)}
                    severity={snackbarSeverity}
                    variant="filled"
                    sx={{
                        width: '100%',
                        borderRadius: 2,
                        boxShadow: '0 6px 12px rgba(0,0,0,0.15)',
                    }}
                >
                    {snackbarMessage}
                </MuiAlert>
            </Snackbar>
        </Box>
    );
};

export default ProjectDetails;
