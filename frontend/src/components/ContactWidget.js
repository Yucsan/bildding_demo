import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
    Box,
    Drawer,
    Fab,
    Typography,
    TextField,
    Button,
    IconButton,
} from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import CloseIcon from '@mui/icons-material/Close';
import ReCAPTCHA from 'react-google-recaptcha';
import { isValidEmail, isValidPhone } from '../utils/validators';
import { useTranslation } from 'react-i18next';
import { API_URL } from '../config';
import { useNavigate } from 'react-router-dom';

export default function ContactWidget() {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState({
        nombre: '',
        email: '',
        telefono: '',
        mensaje: '',
    });
    const [captchaToken, setCaptchaToken] = useState('');
    const recaptchaRef = useRef(null);
    const { t } = useTranslation();
    const navigate = useNavigate();

    const toggleDrawer = () => setOpen((o) => !o);

    useEffect(() => {
        const handler = () => {
            if (window.location.hash === '#contact') {
                setOpen(true);
                navigate(window.location.pathname, { replace: true });
            }
        };
        // revisa al montar y en cada cambio
        handler();
        window.addEventListener('hashchange', handler);
        return () => window.removeEventListener('hashchange', handler);
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const isFormValid = useMemo(() => {
        return (
            form.nombre.trim() !== '' &&
            isValidEmail(form.email) &&
            isValidPhone(form.telefono) &&
            form.mensaje.trim() !== '' &&
            captchaToken !== ''
        );
    }, [form, captchaToken]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isFormValid) return;

        const res = await fetch(`${API_URL}/contact`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                nombre: form.nombre,
                email: form.email,
                telefono: form.telefono,
                mensaje: form.mensaje,
                captchaToken,
            }),
        });

        if (res.ok) {
            alert('¡Mensaje enviado con éxito!');
        } else {
            let msg = `Error ${res.status}`;
            try {
                const body = await res.json();
                msg = body.error || JSON.stringify(body);
            } catch { }
            alert('Error al enviar: ' + msg);
        }

        setForm({ nombre: '', email: '', telefono: '', mensaje: '' });
        setCaptchaToken('');
        recaptchaRef.current.reset();
        setOpen(false);
    };

    return (
        <>
            <Fab
                color="primary"
                aria-label="contact"
                onClick={toggleDrawer}
                sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1302 }}
            >
                <MailOutlineIcon />
            </Fab>

            <Drawer
                anchor="bottom"
                open={open}
                onClose={toggleDrawer}
                ModalProps={{
                    keepMounted: true,
                    sx: { zIndex: 1400 } 
                }}
                PaperProps={{
                    sx: {
                        m: 0,
                        position: 'fixed',
                        bottom: 0,
                        right: 24,
                        left: 'auto',
                        width: 360,
                        maxWidth: '90%',
                        borderTopLeftRadius: 16,
                        borderTopRightRadius: 16,
                        p: 3,
                        zIndex: 1401, 
                    },
                }}
            >
                <Box
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Typography variant="h6">Contáctanos</Typography>
                    <IconButton onClick={toggleDrawer}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Box
                    sx={{
                        mt: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                    }}
                >
                    <TextField
                        label="Nombre"
                        name="nombre"
                        variant="outlined"
                        required
                        fullWidth
                        value={form.nombre}
                        onChange={handleChange}
                    />
                    <TextField
                        label="Email"
                        name="email"
                        type="email"
                        variant="outlined"
                        required
                        fullWidth
                        value={form.email}
                        onChange={handleChange}
                        error={form.email !== '' && !isValidEmail(form.email)}
                        helperText={
                            form.email !== '' && !isValidEmail(form.email)
                                ? 'Email no válido'
                                : ''
                        }
                    />
                    <TextField
                        label="Teléfono"
                        name="telefono"
                        variant="outlined"
                        required
                        fullWidth
                        value={form.telefono}
                        onChange={handleChange}
                        error={
                            form.telefono !== '' && !isValidPhone(form.telefono)
                        }
                        helperText={
                            form.telefono !== '' && !isValidPhone(form.telefono)
                                ? 'Número de teléfono no válido'
                                : ''
                        }
                    />
                    <TextField
                        label="Mensaje"
                        name="mensaje"
                        multiline
                        rows={4}
                        variant="outlined"
                        required
                        fullWidth
                        value={form.mensaje}
                        onChange={handleChange}
                        inputProps={{ maxLength: 500 }}
                    />
                    <Typography
                        variant="caption"
                        sx={{ mb: 2, display: 'block' }}
                    >
                        {500 - form.mensaje.length}{' '}
                        {t('bidderProfile_character_remaining')}
                    </Typography>
                    {/* reCAPTCHA */}
                    <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey="6LfBH0UrAAAAAMtMIbc5TpnEHT4LnK62YeHhE7fa"
                        onChange={(token) => setCaptchaToken(token)}
                    />

                    <Button
                        onClick={handleSubmit}
                        type="submit"
                        variant="contained"
                        disabled={!isFormValid}
                        sx={{ mt: 1 }}
                    >
                        Enviar
                    </Button>
                </Box>
            </Drawer>
        </>
    );
}
