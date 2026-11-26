import * as React from 'react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Container,
  OutlinedInput,
  InputLabel,
  FormControl,
  FormHelperText,
  Typography,
  Box,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { API_URL } from "../../config";

export default function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const query = new URLSearchParams(useLocation().search);
  const token = query.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'success'|'error', text: string }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      setMessage({ type: 'error', text: t('resetPassword_error_mismatch') });
      return;
    }
    setLoading(true);
    setMessage(null);
    console.log('Token:', token);
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || res.statusText);
      }
      setMessage({ type: 'success', text: t('resetPassword_success') });
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: t('resetPassword_error_invalid') });
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          mt: 8,
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
        }}
      >
        <Typography variant="h5" component="h1" gutterBottom>
          {t('resetPassword_title')}
        </Typography>
        <Typography variant="body1">
          {t('resetPassword_text')}
        </Typography>

        {/* Nueva contraseña */}
        <FormControl variant="outlined" fullWidth error={false}>
          <InputLabel htmlFor="new-password">
            {t('resetPassword_label_new')}
          </InputLabel>
          <OutlinedInput
            id="new-password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            label={t('resetPassword_label_new')}
            disabled={loading}
            required
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword((show) => !show)}
                  edge="end"
                  disabled={loading}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
          />
        </FormControl>

        {/* Confirmar contraseña */}
        <FormControl
          variant="outlined"
          fullWidth
          error={password !== confirm && confirm.length > 0}
        >
          <InputLabel htmlFor="confirm-password">
            {t('resetPassword_label_confirm')}
          </InputLabel>
          <OutlinedInput
            id="confirm-password"
            type={showConfirm ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            label={t('resetPassword_label_confirm')}
            disabled={loading}
            required
            endAdornment={
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowConfirm((show) => !show)}
                  edge="end"
                  disabled={loading}
                >
                  {showConfirm ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            }
          />
          {password !== confirm && confirm.length > 0 && (
            <FormHelperText>
              {t('resetPassword_error_mismatch')}
            </FormHelperText>
          )}
        </FormControl>

        {message && (
          <Alert severity={message.type}>{message.text}</Alert>
        )}

        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            size="large"
          >
            {t('resetPassword_button_submit')}
          </Button>
          {loading && (
            <CircularProgress
              size={24}
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                mt: '-12px',
                ml: '-12px',
              }}
            />
          )}
        </Box>
      </Box>
    </Container>
  );
}
