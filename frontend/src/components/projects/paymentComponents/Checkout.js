// src/components/projects/paymentComponents/Checkout.js

import React, { useState, useEffect, useContext, useMemo } from 'react';
import {
    Container,
    Box,
    Typography,
    Stepper,
    Step,
    StepLabel,
    Paper,
    Button,
    useTheme,
} from '@mui/material';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useParams } from 'react-router-dom';
import HideOnScroll from '../../Toolbar';
import Footer from '../../Footer';
import AddressForm from './AddressForm';
import StripePaymentForm from './StripePaymentForm';
import ReviewOrder from './ReviewOrder';
import { AuthContext } from '../../../context/AuthContext';
import { API_URL } from '../../../config';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

const steps = ['Información del cliente', 'Pago', 'Revisión final'];

const Checkout = () => {
    const theme = useTheme();
    const { projectId } = useParams(); // lo puedes usar luego para fetch
    const { auth } = useContext(AuthContext);

    const [activeStep, setActiveStep] = useState(0);
    const [project, setProject] = useState(null);
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(true);

    const [client, setClient] = useState(null);

    console.log('Token actual:', auth.token);

    const HDR = React.useMemo(
        () => ({
            Authorization: `Bearer ${auth.token}`,
        }),
        [auth.token]
    );

    const [commissionPercent, setCommissionPercent] = useState(0);

    useEffect(() => {
        console.log('Cabecera enviada:', HDR);

        const fetchCommission = async () => {
            try {
                const res = await fetch(`${API_URL}/quotes/commission`, {
                    headers: HDR,
                });
                if (!res.ok) throw new Error('No se pudo obtener la comisión');
                const value = await res.json();
                console.log('🔢 Comisión obtenida:', value);
                setCommissionPercent(Number(value));
            } catch (e) {
                console.error('❌ Error al obtener comisión:', e);
            }
        };

        const fetchData = async () => {
            try {
                const [projectRes, serviceRes, clientRes] = await Promise.all([
                    fetch(`${API_URL}/projects/${projectId}`, { headers: HDR }),
                    fetch(
                        `${API_URL}/services/summary?lang=${navigator.language}`
                    ),
                    fetch(`${API_URL}/projects/${projectId}/client`, {
                        headers: HDR,
                    }),
                ]);

                if (!projectRes.ok || !serviceRes.ok) {
                    throw new Error('Error al cargar proyecto o servicios');
                }

                const [projectData, serviceSummary, clientData] =
                    await Promise.all([
                        projectRes.json(),
                        serviceRes.json(),
                        clientRes.json(),
                    ]);

                setClient(clientData);

                const serviceMap = {};
                serviceSummary.forEach((group) => {
                    group.subServices?.forEach((sub) => {
                        serviceMap[sub.id] = {
                            subName: sub.name,
                            parentName: group.name,
                            measurementUnit: sub.measurement_unit || 'ud',
                        };
                    });
                });

                const enrichedServices = projectData.services?.map((s) => ({
                    serviceId: s.serviceId,
                    measurement: s.measurement,
                    ...serviceMap[s.serviceId],
                }));

                setProject({ ...projectData, services: enrichedServices });

                // Traer cotización si aplica
                if (projectData.selectedBidderId) {
                    const quoteRes = await fetch(
                        `${API_URL}/projects/${projectId}/selected-bidder-quote`,
                        {
                            headers: HDR,
                        }
                    );
                    if (quoteRes.ok) {
                        const quoteData = await quoteRes.json();
                        setQuote(quoteData);
                    }
                }
            } catch (err) {
                console.error('Error cargando datos de proyecto:', err);
            } finally {
                await fetchCommission();

                setLoading(false);
            }
        };

        fetchData();
    }, [projectId, HDR]);

    const handleNext = () => {
        setActiveStep((prev) => prev + 1);
    };

    const handleBack = () => {
        setActiveStep((prev) => prev - 1);
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <AddressForm
                        onNext={handleNext}
                        project={project}
                        quote={quote}
                        client={client}
                        commissionPercent={commissionPercent}
                    />
                );
            case 1:
                return (
                    <Elements stripe={stripePromise}>
                        <StripePaymentForm
                            onNext={handleNext}
                            onBack={handleBack}
                            project={project}
                            quote={quote}
                            client={client}
                            commissionPercent={commissionPercent}
                        />
                    </Elements>
                );
            case 2:
                return (
                    <ReviewOrder
                        onBack={handleBack}
                        project={project}
                        quote={quote}
                        client={client}
                        commissionPercent={commissionPercent}
                    />
                );
            default:
                return null;
        }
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
            <Container
                maxWidth={activeStep === 2 ? 'sm' : 'xl'}
                sx={{ mt: 15, mb: 6 }}
            >
                <Box
                    sx={{
                        backgroundColor: theme.palette.secondary.main,
                        color: '#fff',
                        py: 2,
                        px: 3,
                        borderRadius: 1,
                        mb: 3,
                    }}
                >
                    <Typography variant="h6" fontWeight="bold">
                        Confirmación de Proyecto y Pago
                    </Typography>
                </Box>

                <Paper sx={{ p: activeStep === 2 ? 3 : { xs: 2, md: 4 } }}>
                    <Stepper
                        activeStep={activeStep}
                        alternativeLabel
                        sx={{ mb: 4 }}
                    >
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel>{label}</StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {activeStep === steps.length ? (
                        <Box textAlign="center">
                            <Typography variant="h5" gutterBottom>
                                ¡Gracias por tu pago!
                            </Typography>
                            <Typography variant="body1">
                                Hemos recibido tu orden. Te mantendremos
                                informado sobre el progreso del proyecto.
                            </Typography>
                        </Box>
                    ) : (
                        getStepContent(activeStep)
                    )}
                </Paper>
            </Container>
            <Footer />
        </Box>
    );
};

export default Checkout;
