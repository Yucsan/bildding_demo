import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Container,
    Typography,
    Avatar,
    Card,
    CardContent,
    Grid,
    Button,
    Paper,
    Stack,
    useTheme,
    useMediaQuery,
    Pagination,
    TextField,
    IconButton,
    Chip,
    Badge,
} from '@mui/material';
import { Person as PersonIcon, Payment as PaymentIcon, ChevronRight as ChevronRightIcon } from '@mui/icons-material';
import HideOnScroll from '../Toolbar';
import { useTranslation } from 'react-i18next';
import '../../language/i18n';
import { useContext } from 'react';
import EditIcon from '@mui/icons-material/Edit';
import { AuthContext } from '../../context/AuthContext';
import Footer from '../Footer';
import LockResetIcon from '@mui/icons-material/LockReset';
import { API_URL } from '../../config';
import ProjectClientCard from '../projects/userDetailsComponents/ProjectClientCard';
import ProjectBidderCard from '../projects/bidderDetailComponents/ProjectBidderCard';
import { useLocation } from 'react-router-dom';
import Snackbar from '@mui/material/Snackbar';
import MuiAlert from '@mui/material/Alert';
import BidderQr from '../users/BidderQR';
import DeleteIcon from '@mui/icons-material/Delete';
import Dialog from '@mui/material/Dialog';


const Account = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));
    const navigate = useNavigate();
    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    const [bidderProjects, setBidderProjects] = useState([]);

    const pendingBidderCount = useMemo(() => {
        return bidderProjects.filter(p => p.status === 'PENDING_BIDDER').length;
    }, [bidderProjects]);

    const [userInfo, setUserInfo] = useState(null);
    const [projects, setProjects] = useState([]);

    const { auth } = useContext(AuthContext);
    const HDR = React.useMemo(() => {
        if (!auth?.token) return {};
        return {
            Authorization: `Bearer ${auth.token}`,
        };
    }, [auth?.token]);
    const [error, setError] = useState('');

    const [availableStatuses, setAvailableStatuses] = useState([]);
    {
    }
    const visibleStatuses = useMemo(() => {
        if (userInfo?.role === 'BIDDER') {
            return availableStatuses.filter(status => status !== 'DRAFT');
        }
        return availableStatuses;
    }, [availableStatuses, userInfo?.role]);

    const [page, setPage] = useState(1);
    const [statusFilters, setStatusFilters] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');


    const location = useLocation();
    const [snackbarOpen, setSnackbarOpen] = useState(null);
    const [snackbarSeverity, setSnackbarSeverity] = useState(null);
    const [snackbarMessage, setSnackbarMessage] = useState(null);

    const [lastClonedProjectId, setLastClonedProjectId] = useState(null);

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [projectToDelete, setProjectToDelete] = useState(null);

    // Al inicio del componente Account
    useEffect(() => {
        const clonedId = sessionStorage.getItem('clonedProjectId');
        if (clonedId) {
            setLastClonedProjectId(parseInt(clonedId, 10));
            sessionStorage.removeItem('clonedProjectId');
        }
    }, []);

    useEffect(() => {
        if (location.state?.accepted) {
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    useEffect(() => {
        const fetchStatuses = async () => {
            try {
                const res = await fetch(`http://localhost:8080/bildding/projects/statuses`, { headers: HDR });
                if (res.ok) {
                    const data = await res.json();
                    setAvailableStatuses(data);
                }
            } catch (error) {
                console.error('Error al obtener los statuses:', error);
            }
        };

        fetchStatuses();
    }, [HDR]);

    useEffect(() => {
        if (!userInfo?.id || !HDR) return;

        const fetchProjects = async () => {
            const res = await fetch(`${API_URL}/projects/by-client/${userInfo.id}`, {
                headers: HDR,
            });
            if (res.ok) {
                const data = await res.json();
                setProjects(data);
            }
        };

        fetchProjects();
    }, [userInfo, HDR]);
    const [avatarId, setAvatarId] = useState(null);
    const [avatarUrl, setAvatarUrl] = useState(null);
    const fileInputRef = useRef(null);

    const { t } = useTranslation();

    // Filtros exclusivos para BIDDER
    const handleBidderStatusChange = status => {
        setPage(1);
        setStatusFilters(prev => (prev.includes(status) ? [] : [status]));
    };

    // Filtros múltiples para CLIENT
    const handleClientStatusChange = status => {
        setPage(1);
        setStatusFilters(prev => (prev.includes(status) ? [] : [status]));
    };

    const handleSearchChange = e => {
        setPage(1);
        setSearchQuery(e.target.value);
    };

    const filteredProjects = projects.filter(project => {
        const matchesStatus = statusFilters.length === 0 || statusFilters.includes(project.status);
        const matchesSearch = project.title?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const statusPriority = {
        PENDING_BIDDER: 1,
        PENDING_CLIENT: 2,
        PENDING_PAYMENT: 3,
        ORDERED: 4,
        IN_PROGRESS: 5,
        COMPLETED: 6,
        CANCELLED: 7,
        DRAFT: 8,
    };

    const filteredBidderProjects = bidderProjects.filter(project => {
        const matchesStatus = statusFilters.length === 0 || statusFilters.includes(project.status);
        const matchesSearch = project.title?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const projectsPerPage = isMobile ? 2 : isTablet ? 2 : 3;

    const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
    const paginatedProjects = filteredProjects.slice((page - 1) * projectsPerPage, page * projectsPerPage);

    const totalBidderPages = Math.ceil(filteredBidderProjects.length / projectsPerPage);

    const sortedBidderProjects = [...filteredBidderProjects].sort(
        (a, b) => (statusPriority[a.status] || 99) - (statusPriority[b.status] || 99)
    );

    const paginatedBidderProjects = sortedBidderProjects.slice((page - 1) * projectsPerPage, page * projectsPerPage);

    useEffect(() => {
        if (!userInfo?.id || userInfo?.role !== 'BIDDER') return;

        const fetchBidderProjects = async () => {
            try {
                const res = await fetch(`${API_URL}/projects/by-bidder/${userInfo.id}`, {
                    headers: HDR,
                });
                if (!res.ok) throw new Error('Error al obtener proyectos del bidder');
                const data = await res.json();
                console.log('Proyectos pendientes del bidder:', data);
                setBidderProjects(data);
            } catch (err) {
                console.error('❌ Error al obtener proyectos pendientes del bidder', err);
            }
        };

        fetchBidderProjects();
    }, [userInfo, HDR]);

    const fetchUserImages = useCallback(async () => {
        if (!HDR) return;
        const res = await fetch(`${API_URL}/images/me`, { headers: HDR });
        if (!res.ok) return;
        const imgs = (await res.json()) || [];
        const profile = imgs.find(i => i.type === 'PROFILE');
        if (profile) setAvatarId(profile.id);
        else setAvatarId(null);
    }, [HDR]);

    /* -------- 1. obtener datos del usuario -------- */
    useEffect(() => {
        if (!HDR) return;
        setError('');

        const fetchUserData = async () => {
            const res = await fetch(`${API_URL}/users/me`, { headers: HDR });
            if (res.ok) setUserInfo(await res.json());
            console.log('userInfo', userInfo);
        };

        fetchUserData();
        fetchUserImages();
    }, [auth.token, HDR, fetchUserImages]);

    /* -------- 2. proyectos del cliente -------- */
    useEffect(() => {
        if (!userInfo?.id) return;

        const fetchProjects = async () => {
            const res = await fetch(`${API_URL}/projects/by-client/${userInfo.id}`, {
                headers: HDR,
            });
            if (res.ok) setProjects(await res.json());
            console.log('Fetching projects for user ID:', userInfo?.id);
        };

        fetchProjects();
    }, [userInfo, HDR]);

    /* -------- 3. actualizar foto de perfil -------- */
    const handleFileChange = async e => {
        setError('');
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE) {
            setError(t('imageTooLarge'));
            return;
        }

        const form = new FormData();
        form.append('file', file);
        if (!avatarId) {
            form.append('type', 'PROFILE');
        }

        const isUpdate = Boolean(avatarId);
        const url = isUpdate ? `${API_URL}/images/PROFILE` : `${API_URL}/images`;
        const method = isUpdate ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method,
                headers: HDR,
                body: form,
            });

            if (!res.ok) {
                console.error('Error uploading image', res.status, await res.text());
                return;
            }
            const created = await res.json();
            setAvatarId(created.id);
            const rawRes = await fetch(`${API_URL}/images/${avatarId}/raw`, {
                headers: HDR,
            });
            if (rawRes.ok) {
                const blob = await rawRes.blob();
                const url = URL.createObjectURL(blob);
                setAvatarUrl(url);
            }
            await fetchUserImages();
            setSnackbarOpen(true);
            setSnackbarSeverity('success');
            setSnackbarMessage(t('account_imageUploadSuccess'));
        } catch (err) {
            console.error('Error uploading image', err);
            setSnackbarOpen(true);
            setSnackbarSeverity('error');
            setSnackbarMessage(t('account_imageUploadError'));
        }
    };

    const handleEditClick = () => {
        fileInputRef.current?.click();
    };

    useEffect(() => {
        if (!HDR || avatarId == null) {
            setAvatarUrl(null);
            return;
        }
        (async () => {
            try {
                const res = await fetch(`${API_URL}/images/${avatarId}/raw`, {
                    headers: HDR,
                });
                if (!res.ok) throw new Error(await res.text());
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                setAvatarUrl(url);
            } catch (err) {
                console.error('Error al descargar imagen de perfil', err);
            }
        })();
    }, [HDR, avatarId]);

    const accountCards = [
        {
            title: t('account_inform_title'),
            description: t('account_inform_description'),
            icon: <PersonIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
            path: '/account/edit',
        },
        {
            title: t('account_session_title'),
            description: t('account_session_description'),
            icon: <LockResetIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
            path: '/account/change-password-email',
        },
        {
            title: t('account_payments_title'),
            description: t('account_payments_description'),
            icon: <PaymentIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
            path: '/account/payments',
        },
    ];

    const handleCloneProject = async project => {
        try {
            // 1. Guarda título y ID original del proyecto clonado
            sessionStorage.setItem('projectId', project.id);
            sessionStorage.setItem('projectName', `${project.title} (Clonado)`);

            // 2. Obtén detalles del proyecto desde el backend
            const res = await fetch(`${API_URL}/projects/${project.id}`, {
                headers: HDR,
            });
            if (!res.ok) throw new Error('Error al obtener detalles del proyecto');

            const data = await res.json();

            // 3. Adaptar servicios del proyecto a selectedForms
            const selectedForms = data.services.map(srv => ({
                id: srv.serviceId,
                parentId: srv.parentId,
                name: srv.name,
                parentName: srv.parentName,
                measurement_unit: srv.measurementUnit,
                config: {
                    cantidad: srv.cantidad,
                    respuestas: srv.respuestas.map(r => ({
                        groupNumber: r.groupNumber,
                        optionId: r.optionId,
                    })),
                },
            }));

            sessionStorage.setItem(
                'selectedSubServices',
                JSON.stringify(
                    selectedForms.reduce((acc, s) => {
                        if (!acc[s.parentId]) acc[s.parentId] = [];
                        acc[s.parentId].push({ id: s.id, selected: true });
                        return acc;
                    }, {})
                )
            );

            sessionStorage.setItem('selectedForms', JSON.stringify(selectedForms));

            // 4. Navegar al formulario de servicios
            navigate('/services');
        } catch (err) {
            console.error('Error al clonar proyecto:', err);
        }
    };

    const handleOpenDeleteDialog = (project) => {
        setProjectToDelete(project);
        setDeleteDialogOpen(true);
    };

    const handleCloseDeleteDialog = () => {
        setDeleteDialogOpen(false);
        setProjectToDelete(null);
    };

    const handleConfirmDelete = async () => {
        if (!projectToDelete) return;
        try {
            const res = await fetch(`${API_URL}/projects/${projectToDelete.id}`, {
                method: 'DELETE',
                headers: HDR,
            });
            if (res.ok) {
                setProjects(prev => prev.filter(p => p.id !== projectToDelete.id));
                setSnackbarOpen(true);
                setSnackbarSeverity('success');
                setSnackbarMessage(t('account_projectDeleteSuccess'));
            }
        } catch (err) {
            setError('Error al eliminar el proyecto');
            setSnackbarOpen(true);
            setSnackbarSeverity('error');
            setSnackbarMessage(t('account_projectDeleteError'));
        }
        handleCloseDeleteDialog();
    };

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

            <Box sx={{ pt: '109px', flex: 1, width: '100%' }}>
                <Container maxWidth={'xl'}>
                    <Typography variant="h5" component="h1" fontWeight="bold" sx={{ mb: 4, color: 'secondary.main' }}>
                        {t('account_title')}
                    </Typography>

                    <Grid container spacing={3}>
                        <Grid item xs={12} md={3}>
                            <Paper
                                elevation={0}
                                sx={{
                                    bgcolor: '#f1f3f5',
                                    borderRadius: 2,
                                    p: 3,
                                }}
                            >
                                <Box
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        position: 'relative',
                                    }}
                                >
                                    <Avatar
                                        src={avatarUrl}
                                        alt={userInfo?.name}
                                        sx={{
                                            width: 120,
                                            height: 120,
                                            mb: 2,
                                            border: '4px solid white',
                                        }}
                                    />
                                    <IconButton
                                        onClick={handleEditClick}
                                        sx={{
                                            position: 'absolute',
                                            top: 90,
                                            left: 185,
                                            bgcolor: 'primary.main',
                                            color: 'white',
                                            '&:hover': {
                                                bgcolor: 'primary.dark',
                                            },
                                            boxShadow: 2,
                                            width: 20,
                                            height: 20,
                                        }}
                                    >
                                        <EditIcon fontSize="small" sx={{ width: 15, height: 15 }} />
                                    </IconButton>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        ref={fileInputRef}
                                        style={{ display: 'none' }}
                                        onChange={handleFileChange}
                                    />
                                    <Typography variant="h5" fontWeight="bold" align="center">
                                        {userInfo?.companyName
                                            ? userInfo.companyName
                                            : `${userInfo?.name || ''} ${userInfo?.surname || ''}`.trim() || t('account_loading')}
                                    </Typography>
                                    <Typography
                                        variant="subtitle1"
                                        color="primary.main"
                                        fontWeight="medium"
                                        align="center"
                                    >
                                        {userInfo?.role
                                            ? t(`roles_${userInfo.role.toLowerCase()}`).toUpperCase()
                                            : '---'}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 1 }}>
                                        {t('account_memberSince')} {userInfo?.createdAt?.split('T')[0] || '---'}
                                    </Typography>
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
                            </Paper>
                            {userInfo?.role === 'BIDDER' && (
                                <Box sx={{ mt: 2 }}>
                                    <BidderQr bidderId={userInfo.id} />
                                </Box>
                            )}
                            {userInfo?.role === 'CLIENT' && (
                                <Paper
                                    sx={{
                                        mt: 2,
                                        p: 2,
                                        borderRadius: 2,
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 2,
                                        alignItems: 'center',
                                    }}
                                    elevation={0}
                                ></Paper>
                            )}
                        </Grid>

                        <Grid item xs={12} md={9}>
                            {userInfo?.role === 'CLIENT' && (
                                <Box sx={{ mb: 4 }}>
                                    <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
                                        {t('account_projects')}
                                    </Typography>

                                    {/* Filtros */}
                                    <Box sx={{ mb: 3 }}>
                                        {/* Filtros y búsqueda para CLIENT */}
                                        <Box sx={{ mb: 3 }}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: 2,
                                                }}
                                            >
                                                {/* Chips de estado */}
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        gap: 1,
                                                        flexWrap: 'wrap',
                                                    }}
                                                >
                                                    {availableStatuses.map(status => (
                                                        <Chip
                                                            key={status}
                                                            label={t(`account_project_status_${status}`)}
                                                            variant={
                                                                statusFilters.includes(status) ? 'filled' : 'outlined'
                                                            }
                                                            color={
                                                                statusFilters.includes(status) ? 'primary' : 'default'
                                                            }
                                                            onClick={() => handleClientStatusChange(status)}
                                                            clickable
                                                        />
                                                    ))}
                                                </Box>

                                                {/* Campo de búsqueda */}
                                                <TextField
                                                    fullWidth
                                                    label={t('account_search_byTitle')}
                                                    variant="outlined"
                                                    size="small"
                                                    value={searchQuery}
                                                    onChange={handleSearchChange}
                                                />
                                            </Box>
                                        </Box>
                                    </Box>
                                    {/* Tarjetas paginadas CLIENT ----------------------------*/}
                                    {paginatedProjects.length > 0 ? (
                                        <>
                                            <Grid container spacing={1}>
                                                {paginatedProjects.map(project => (
                                                    <Grid item xs={12} sm={6} md={4} lg={4} key={project.id}>
                                                        <Box sx={{ position: 'relative' }}>
                                                            {project.status === 'DRAFT' && (
                                                                <IconButton
                                                                    size="small"
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        top: 8,
                                                                        right: 8,
                                                                        zIndex: 2,
                                                                        bgcolor: '#fff',
                                                                        boxShadow: 1,
                                                                        '&:hover': { bgcolor: '#ffeaea' }
                                                                    }}
                                                                    onClick={() => handleOpenDeleteDialog(project)}
                                                                >
                                                                    <DeleteIcon color="error" />
                                                                </IconButton>
                                                            )}
                                                            <ProjectClientCard
                                                                project={project}
                                                                t={t}
                                                                handleClone={handleCloneProject}
                                                                authHeader={HDR}
                                                                isRecentlyCloned={project.id === lastClonedProjectId}
                                                            />
                                                        </Box>
                                                    </Grid>
                                                ))}
                                            </Grid>

                                            <Box mt={2} display="flex" justifyContent="center">
                                                <Pagination
                                                    count={totalPages}
                                                    page={page}
                                                    onChange={(e, value) => setPage(value)}
                                                    color="primary"
                                                />
                                            </Box>
                                        </>
                                    ) : (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                py: 6,
                                                px: 2,
                                                bgcolor: '#fff',
                                                borderRadius: 2,
                                                textAlign: 'center',
                                                border: '1px dashed #ccc',
                                            }}
                                        >
                                            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                                                {t('account_noProjects_filter')}
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            )}
                            {userInfo?.role === 'BIDDER' && (
                                <Box sx={{ mb: 4 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            gap: 3,
                                            bgcolor: '#f9f9f9',
                                            p: 3,
                                            borderRadius: 2,
                                            border: '1px solid #ddd',
                                        }}
                                    >
                                        <Button
                                            variant="contained"
                                            color="primary"
                                            onClick={() => navigate('/bidder/me')}
                                        >
                                            {t('account_edit_view_profile')}
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="secondary"
                                            onClick={() => navigate('/bidder/cost')}
                                        >
                                            {t('account_serviceManage_price')}
                                        </Button>
                                    </Box>
                                </Box>
                            )}

                            {userInfo?.role === 'BIDDER' && (
                                <Box sx={{ mb: 6 }}>
                                    <Typography variant="h5" fontWeight="bold" sx={{ mb: 3 }}>
                                        Mis Proyectos
                                    </Typography>

                                    {/* Filtros y búsqueda */}
                                    <Box sx={{ mb: 3 }}>
                                        {/* Filtros y búsqueda para BIDDER */}
                                        <Box sx={{ mb: 3 }}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: 2,
                                                }}
                                            >
                                                {/* Chips de estado */}
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        gap: 1,
                                                        flexWrap: 'wrap',
                                                    }}
                                                >
                                                    {visibleStatuses.map(status => {
                                                        const isPendingBidder = status === 'PENDING_BIDDER';
                                                        const count = isPendingBidder ? pendingBidderCount : 0;
                                                        const isSelected = statusFilters.includes(status);
                                                        const chipLabel = t(`account_project_status_${status}`);

                                                        const chip = (
                                                            <Chip
                                                                label={chipLabel}
                                                                variant={isSelected ? 'filled' : 'outlined'}
                                                                color={isSelected ? 'primary' : 'default'}
                                                                onClick={() => handleBidderStatusChange(status)}
                                                                clickable
                                                                sx={{
                                                                    fontWeight: isSelected ? 'regular' : 'normal',
                                                                    color: isSelected ? 'black' : 'inherit',
                                                                }}
                                                            />
                                                        );

                                                        return (
                                                            <Box key={status}>
                                                                {isPendingBidder && count > 0 ? (
                                                                    <Badge
                                                                        badgeContent={count}
                                                                        color="error"
                                                                        overlap="circular"
                                                                        sx={{
                                                                            '& .MuiBadge-badge': {
                                                                                fontWeight: 'bold',
                                                                                fontSize: '0.7rem',
                                                                                minWidth: 20,
                                                                                height: 20,
                                                                                borderRadius: '50%',
                                                                                padding: 0,
                                                                                right: 5,
                                                                                top: 2,
                                                                            },
                                                                        }}
                                                                    >
                                                                        {chip}
                                                                    </Badge>
                                                                ) : (
                                                                    chip
                                                                )}
                                                            </Box>
                                                        );
                                                    })}
                                                </Box>

                                                {/* Campo de búsqueda */}
                                                <TextField
                                                    fullWidth
                                                    label={t('account_search_byTitle')}
                                                    variant="outlined"
                                                    size="small"
                                                    value={searchQuery}
                                                    onChange={handleSearchChange}
                                                />
                                            </Box>
                                        </Box>
                                    </Box>

                                    {/* Tarjetas paginadas BIDDER ------------------------------------------ */}
                                    {paginatedBidderProjects.length > 0 ? (
                                        <>
                                            <Grid container spacing={1}>
                                                {paginatedBidderProjects.map(project => (
                                                    <Grid item xs={12} sm={6} md={4} lg={4} key={project.id}>
                                                        <ProjectBidderCard
                                                            id={project.id}
                                                            title={project.title}
                                                            status={project.status}
                                                            startDate={project.bidderStartDate}
                                                            lastModified={project.lastDateStatusChange}
                                                            deliveryDate={project.deliveryDate}
                                                        />
                                                    </Grid>
                                                ))}
                                            </Grid>

                                            <Box mt={3} display="flex" justifyContent="center">
                                                <Pagination
                                                    count={totalBidderPages}
                                                    page={page}
                                                    onChange={(e, value) => setPage(value)}
                                                    color="primary"
                                                />
                                            </Box>
                                        </>
                                    ) : (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                py: 6,
                                                px: 2,
                                                bgcolor: '#fff',
                                                borderRadius: 2,
                                                textAlign: 'center',
                                                border: '1px dashed #ccc',
                                            }}
                                        >
                                            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
                                                {t('account_noProjects_filter')}
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            )}

                            <Grid container spacing={3} sx={{ mt: 2 }}>
                                {accountCards.map((card, index) => (
                                    <Grid item xs={12} md={4} key={index}>
                                        <Card
                                            sx={{
                                                height: '100%',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                flexDirection: 'column',
                                            }}
                                        >
                                            <CardContent sx={{ flexGrow: 1 }}>
                                                <Box sx={{ mb: 2 }}>{card.icon}</Box>
                                                <Typography variant="h6" fontWeight="bold" gutterBottom>
                                                    {card.title}
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {card.description}
                                                </Typography>
                                            </CardContent>
                                            <Box
                                                sx={{
                                                    p: 2,
                                                    borderTop: '1px solid',
                                                    borderColor: 'divider',
                                                    display: 'flex',
                                                    justifyContent: 'flex-end',
                                                }}
                                            >
                                                <Button
                                                    size="small"
                                                    endIcon={<ChevronRightIcon />}
                                                    sx={{
                                                        fontWeight: 'medium',
                                                    }}
                                                    onClick={e => {
                                                        e.stopPropagation();
                                                        navigate(card.path);
                                                    }}
                                                >
                                                    {t('account_manage')}
                                                </Button>
                                            </Box>
                                        </Card>
                                    </Grid>
                                ))}
                            </Grid>
                        </Grid>
                    </Grid>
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
                    {/* Diálogo de confirmación de eliminación */}
                    <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog} fullWidth maxWidth="xs">
                        <Box sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                {`¿Estás seguro que quieres eliminar el proyecto ${projectToDelete?.title}?`}
                            </Typography>
                            <Typography variant="body2" sx={{ mb: 2 }} color="text.secondary">
                                Esta acción no se puede deshacer.
                            </Typography>

                            <Stack direction="row" spacing={2} justifyContent="flex-end">
                                <Button
                                    variant="outlined"
                                    onClick={handleCloseDeleteDialog}
                                    size="small"
                                    sx={{
                                        borderRadius: 2,
                                        minWidth: 120,
                                        height: 40,
                                        fontWeight: 600,
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    variant="contained"
                                    color="error"
                                    onClick={handleConfirmDelete}
                                    size="small"
                                    sx={{
                                        borderRadius: 2,
                                        minWidth: 120,
                                        height: 40,
                                        fontWeight: 600,
                                    }}
                                >
                                    Eliminar
                                </Button>
                            </Stack>
                        </Box>
                    </Dialog>
                </Container>
            </Box>
            <Footer />
        </Box>
    );
};

export default Account;
