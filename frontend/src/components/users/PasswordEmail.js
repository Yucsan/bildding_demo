import React, { useState, useContext, useEffect } from 'react';
import HideOnScroll from '../Toolbar';
import Footer from '../Footer';
import {
  Box,
  Typography,
  TextField,
  Button,
  Divider,
  Grid,
  Alert,
  IconButton,
  InputAdornment
} from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import LockIcon from '@mui/icons-material/Lock';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { API_URL } from '../../config';

export default function PasswordEmail() {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    newEmail: '',
    confirmEmail: '',
    emailPassword: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ email: '', password: '' });
  const { auth } = useContext(AuthContext);
  const [showOld, setShowOld] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((e) => ({ ...e, [name]: '', [`${name}General`]: '' }));
  };

  const validateEmailForm = () => {
    const errs = {};
    const re = /^\S+@\S+\.\S+$/;
    if (!re.test(form.newEmail)) errs.newEmail = t('invalid_email');
    if (form.newEmail !== form.confirmEmail) errs.confirmEmail = t('emails_must_match');

    if (!form.emailPassword) errs.emailPassword = t('required');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };


  const validatePasswordForm = () => {
    const errs = {};
    if (form.newPassword === form.oldPassword) {
      errs.newPassword = t('same_password');
    } else {
      if (!form.oldPassword) errs.oldPassword = t('required');
      const pwd = form.newPassword;
      if (pwd.length < 8) errs.newPassword = t('min8');
      else if (!/[A-Z]/.test(pwd) || !/\d/.test(pwd) || !/\W/.test(pwd))
        errs.newPassword = t('pwd_complexity');
      if (pwd !== form.confirmPassword) errs.confirmPassword = t('passwords_must_match');
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitEmail = async (e) => {
    e.preventDefault();
    if (!validateEmailForm()) return;
    setStatus((s) => ({ ...s, email: 'loading' }));
    try {
      const res = await fetch(`${API_URL}/users/email`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          currentPassword: form.emailPassword,
          newEmail: form.newEmail,
          confirmEmail: form.confirmEmail,
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || 'Server error');
      }
      setStatus((s) => ({ ...s, email: 'ok' }));
      setForm(f => ({ ...f, newEmail: '', confirmEmail: '', emailPassword: '' }));


    } catch (err) {
      setStatus((s) => ({ ...s, email: 'error' }));
      setErrors((e) => ({ ...e, emailGeneral: t('invalid_email') }));
    }
  };

  const submitPassword = async (e) => {
    e.preventDefault();
    if (!validatePasswordForm()) return;
    setStatus((s) => ({ ...s, password: 'loading' }));
    try {
      const res = await fetch(`${API_URL}/users/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          currentPassword: form.oldPassword,
          newPassword: form.newPassword,
          confirmPassword: form.confirmPassword,
        }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || t('incorrect_password'));
      }
      setStatus((s) => ({ ...s, password: 'ok' }));
      setForm(f => ({ ...f, oldPassword: '', newPassword: '', confirmPassword: '' }));


    } catch (err) {
      setStatus((s) => ({ ...s, password: 'error' }));
      setErrors((e) => ({ ...e, passwordGeneralGeneral: t('invalid_password') }));

    }
  };

  return (
    <>
      <HideOnScroll hasBanner={false} />
      <Box sx={{ minHeight: 'calc(100vh - 64px)', pt: 8, pb: 4, px: 4, backgroundColor: '#f5f5f5' }}>
        <Box sx={{ maxWidth: 800, mx: 'auto', mt: 8 }}>
          <Grid container spacing={4}>
            {/* Cambiar correo */}
            <Grid item xs={12} lg={6}>
              <Box sx={{ p: 3, boxShadow: 2, borderRadius: 2, backgroundColor: '#fff' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <MailOutlineIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">{t('change_email')}</Typography>
                </Box>
                <form onSubmit={submitEmail} noValidate>
                  <TextField
                    label={t('new_email')}
                    name="newEmail"
                    value={form.newEmail}
                    onChange={handleChange}
                    error={!!errors.newEmail}
                    helperText={errors.newEmail}
                    fullWidth
                    margin="dense"
                  />
                  <TextField
                    label={t('confirm_email')}
                    name="confirmEmail"
                    value={form.confirmEmail}
                    onChange={handleChange}
                    error={!!errors.confirmEmail}
                    helperText={errors.confirmEmail}
                    fullWidth
                    margin="dense"
                  />
                  <TextField
                    label={t('current_password')}
                    name="emailPassword"
                    type={showPass ? 'text' : 'password'}
                    value={form.emailPassword}
                    onChange={handleChange}
                    error={!!errors.emailPassword}
                    helperText={errors.emailPassword}
                    fullWidth
                    margin="dense"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowPass(o => !o)} edge="end" size="small">
                            {showPass ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                  {errors.emailGeneral && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                      {errors.emailGeneral}
                    </Alert>
                  )}
                  {status.email === 'ok' && (
                    <Alert severity="success" sx={{ mt: 1 }}>
                      {t('email_change_success')}
                    </Alert>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2, borderRadius: '24px' }}
                    disabled={status.email === 'loading'}
                  >
                    {status.email === 'loading' ? t('sending') : t('update_email')}
                  </Button>
                </form>
              </Box>
            </Grid>

            {/* Cambiar contraseña */}
            <Grid item xs={12} lg={6}>
              <Box sx={{ p: 3, boxShadow: 2, borderRadius: 2, backgroundColor: '#fff' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <LockIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6">{t('change_password')}</Typography>
                </Box>
                <form onSubmit={submitPassword} noValidate>
                  <TextField
                    label={t('current_password')}
                    name="oldPassword"
                    type={showOld ? 'text' : 'password'}
                    value={form.oldPassword}
                    onChange={handleChange}
                    error={!!errors.oldPassword}
                    helperText={errors.oldPassword}
                    fullWidth
                    margin="dense"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowOld(o => !o)} edge="end" size="small">
                            {showOld ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                  <TextField
                    label={t('new_password')}
                    name="newPassword"
                    type={showNew ? 'text' : 'password'}
                    value={form.newPassword}
                    onChange={handleChange}
                    error={!!errors.newPassword}
                    helperText={errors.newPassword}
                    fullWidth
                    margin="dense"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowNew(n => !n)} edge="end" size="small">
                            {showNew ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                  <TextField
                    label={t('confirm_password')}
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirmPassword}
                    onChange={handleChange}
                    error={!!errors.confirmPassword}
                    helperText={errors.confirmPassword}
                    fullWidth
                    margin="dense"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton onClick={() => setShowConfirm(c => !c)} edge="end" size="small">
                            {showConfirm ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      )
                    }}
                  />
                  {errors.passwordGeneral && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                      {errors.passwordGeneral}
                    </Alert>
                  )}
                  {status.password === 'ok' && (
                    <Alert severity="success" sx={{ mt: 1 }}>
                      {t('password_change_success')}
                    </Alert>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 2, borderRadius: '24px' }}
                    disabled={status.password === 'loading'}
                  >
                    {status.password === 'loading' ? t('processing') : t('update_password')}
                  </Button>
                </form>
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Box>
      <Footer />
    </>
  );
}
