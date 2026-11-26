import React, { useState, useEffect, useContext } from 'react';
import { Box, Typography, Button, CircularProgress, Grid } from '@mui/material';
import {
    CardNumberElement,
    CardExpiryElement,
    CardCvcElement,
    useStripe,
    useElements,
} from '@stripe/react-stripe-js';
import ProjectSummary from './ProjectPaymentSummary';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import { API_URL } from '../../../config';
import { AuthContext } from '../../../context/AuthContext';

const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            fontSize: '16px',
            color: '#003366',
            '::placeholder': {
                color: '#9e9e9e',
            },
        },
        invalid: {
            color: '#ff1744',
        },
    },
};

const StripePaymentForm = ({
    onNext,
    onBack,
    project,
    quote,
    client,
    commissionPercent,
}) => {
    const [cardholderName, setCardholderName] = useState('');
    const stripe = useStripe();
    const elements = useElements();

    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [clientSecret, setClientSecret] = useState(null);
    const [loadingIntent, setLoadingIntent] = useState(true);
    const { auth } = useContext(AuthContext);

    useEffect(() => {
        const createPaymentIntent = async () => {
            try {
                const res = await fetch(
                    `${API_URL}/api/payments/create-intent`,
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${auth.token}`, // usando tu AuthContext
                        },
                        body: JSON.stringify({ projectId: project?.id }), // ya tienes el ID del proyecto
                    }
                );

                if (!res.ok) throw new Error('Error al crear PaymentIntent');

                const data = await res.json();
                setClientSecret(data.clientSecret);
            } catch (err) {
                console.error('❌ Error creando PaymentIntent:', err);
            } finally {
                setLoadingIntent(false);
            }
        };

        if (project?.id) {
            createPaymentIntent();
        }
    }, [project?.id]);

    const servicios =
        project?.services?.map((service) => {
            const breakdown = quote?.serviceBreakdown?.find(
                (b) => b.serviceId === service.serviceId
            );
            return {
                nombre: service.subName,
                cantidad: service.measurement,
                precio: breakdown?.unitPrice ?? 0,
            };
        }) || [];

    const cliente = {
        nombre: client?.name ?? '---',
        direccion: `${client?.address ?? '---'}, ${client?.city ?? ''}, ${
            client?.postalCode ?? ''
        }, ${client?.country ?? ''}`,
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!stripe || !elements || !clientSecret) {
            setErrorMsg('Stripe no está listo todavía.');
            return;
        }

        setLoading(true);

        const cardElement = elements.getElement(CardNumberElement);

        const { error, paymentIntent } = await stripe.confirmCardPayment(
            clientSecret,
            {
                payment_method: {
                    card: cardElement,
                    billing_details: {
                        name: cardholderName,
                    },
                },
            }
        );

        if (error) {
            setErrorMsg(error.message);
            setLoading(false);
            return;
        }

        console.log('✅ Pago confirmado:', paymentIntent);

        await fetch(`${API_URL}/api/payments/confirm`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${auth.token}`,
            },
            body: JSON.stringify({
                paymentIntentId: paymentIntent.id,
                projectId: project?.id,
                status: paymentIntent.status,
            }),
        });

        // Avanza al siguiente paso (revisión final o mensaje de éxito)
        onNext();
    };

    const stripeBoxStyle = {
        border: '1px solid #ccc',
        borderRadius: '4px',
        padding: '12px',
        fontSize: '16px',
        backgroundColor: '#fff',
    };

    if (loadingIntent) {
        return (
            <Box p={3}>
                <Typography variant="h6" gutterBottom>
                    Cargando método de pago...
                </Typography>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <form onSubmit={handleSubmit}>
            <Box
                display="flex"
                flexDirection={{ xs: 'column', md: 'row' }}
                gap={4}
            >
                {/* Columna izquierda */}
                <Box flex={1}>
                    <ProjectSummary
                        servicios={servicios}
                        cliente={cliente}
                        commissionPercent={commissionPercent}
                    />
                </Box>

                {/* Columna derecha: formulario Stripe */}
                <Box flex={1}>
                    <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                        Información de pago
                    </Typography>

                    <Box
                        sx={{
                            border: '1px solid #ccc',
                            borderRadius: 2,
                            p: 3,
                            mb: 2,
                            position: 'relative',
                        }}
                    >
                        {/* Icono en la esquina superior derecha */}
                        <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
                            <CreditCardIcon sx={{ color: '#666' }} />
                        </Box>

                        <Typography
                            variant="subtitle2"
                            sx={{ mb: 2, fontWeight: 'bold' }}
                        >
                            Tarjeta de crédito
                        </Typography>

                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    Número de tarjeta
                                </Typography>
                                <Box
                                    className="StripeElement"
                                    sx={stripeBoxStyle}
                                >
                                    <CardNumberElement
                                        options={CARD_ELEMENT_OPTIONS}
                                    />
                                </Box>
                            </Grid>

                            <Grid item xs={6}>
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    Fecha de expiración
                                </Typography>
                                <Box
                                    className="StripeElement"
                                    sx={stripeBoxStyle}
                                >
                                    <CardExpiryElement
                                        options={CARD_ELEMENT_OPTIONS}
                                    />
                                </Box>
                            </Grid>

                            <Grid item xs={6}>
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    CVC
                                </Typography>
                                <Box
                                    className="StripeElement"
                                    sx={stripeBoxStyle}
                                >
                                    <CardCvcElement
                                        options={CARD_ELEMENT_OPTIONS}
                                    />
                                </Box>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="body2" sx={{ mb: 1 }}>
                                    Nombre del titular
                                </Typography>
                                <input
                                    value={cardholderName}
                                    onChange={(e) =>
                                        setCardholderName(e.target.value)
                                    }
                                    placeholder="Juan Pérez"
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '4px',
                                        border: '1px solid #ccc',
                                        fontSize: '16px',
                                    }}
                                />
                            </Grid>
                        </Grid>
                    </Box>

                    {errorMsg && (
                        <Typography color="error" sx={{ mb: 2 }}>
                            {errorMsg}
                        </Typography>
                    )}

                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            mt: 3,
                        }}
                    >
                        <Button
                            variant="outlined"
                            onClick={onBack}
                            sx={{
                                whiteSpace: 'nowrap',
                                outline: '1.5px solid',
                                textTransform: 'none',
                                fontSize: '0.875rem',
                                height: 36,
                                px: 5,
                                py: 2,
                                borderRadius: 2,
                                color: '#FF6600',
                                borderColor: '#FF6600',
                                fontWeight: 'bold',
                                '&:hover': {
                                    color: '#003366',
                                    borderColor: '#003366',
                                    backgroundColor: 'transparent',
                                },
                            }}
                        >
                            Atrás
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={!stripe || loading}
                            sx={{
                                whiteSpace: 'nowrap',
                                textTransform: 'none',
                                fontSize: '0.875rem',
                                fontWeight: 'bold',
                                height: 36,
                                px: 5,
                                py: 2,
                                borderRadius: 2,
                                backgroundColor: '#098b12',
                                color: '#ffffff',
                                '&:hover': {
                                    backgroundColor: '#0f5f06',
                                    color: '#ffffff',
                                },
                            }}
                        >
                            {loading ? <CircularProgress size={24} /> : 'Pagar'}
                        </Button>
                    </Box>
                </Box>
            </Box>
        </form>
    );
};

export default StripePaymentForm;
