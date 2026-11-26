import * as React from 'react';
import PropTypes from 'prop-types';
import { API_URL } from "../../config"; // variable de entorno para la URL de la API
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  OutlinedInput,
  CircularProgress,
  Alert,
  Stack
} from '@mui/material';
import { useTranslation } from "react-i18next";

function ForgotPassword({ open, handleClose, role}) {
  const { t } = useTranslation();
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState(null);
  const [sent, setSent] = React.useState(false);


  const handleSubmit = async (event) => {
    event.preventDefault();
    console.log('🚀 ForgotPassword submit:', email);
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });
      if (!res.ok) throw new Error(await res.text() || res.statusText);
      setMessage({ type: 'success', text: t("forgotPassword_sent") });
      setSent(true);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: t("forgotPassword_error") });
      setLoading(false);
    }
  };

  const onClose = () => {
    setEmail('');
    setMessage(null);
    setLoading(false);
    handleClose();
    setSent(false);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      sx={{
        zIndex: 1700,
        '& .MuiDialog-paper': { zIndex: 1701 },
        '& .MuiBackdrop-root': { zIndex: 1699 },
      }}
    >
      <DialogTitle>{t("forgotPassword_title")}</DialogTitle>

      {/* Formulario explícito */}
      <form onSubmit={handleSubmit} style={{ display: 'contents' }}>
        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            width: 400,
            backgroundImage: 'none'
          }}
        >
          <DialogContentText>
            {t("forgotPassword_text")}
          </DialogContentText>

          <OutlinedInput
            autoFocus
            required
            fullWidth
            margin="dense"
            type="email"
            placeholder={t("forgotPassword_placeholder_email")}
            value={email}
            onChange={e => setEmail(e.target.value)}
            disabled={loading}
          />

          {message && (
            <Stack sx={{ width: '100%' }} spacing={1}>
              <Alert severity={message.type}>
                {message.text}
              </Alert>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ pt: 1 }}>
          <Button onClick={onClose} disabled={loading}>
            {t("forgotPassword_button_cancel")}
          </Button>

          {sent
            ? (
              <Button
                variant="contained"
                onClick={onClose}
              >
                {t("forgotPassword_button_close")}
              </Button>
            ) : (
              <Button
                variant="contained"
                type="submit"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : null}
              >
                {t("forgotPassword_button_send")}
              </Button>
            )
          }
        </DialogActions>

      </form>
    </Dialog>
  );
}

ForgotPassword.propTypes = {
  handleClose: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
};

export default ForgotPassword;
