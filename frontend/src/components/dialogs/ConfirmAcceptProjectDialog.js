import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";

const ConfirmAcceptProjectDialog = ({
  open,
  onClose,
  onConfirm,
  loading = false,
}) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{fontWeight: 600}}>Aceptar proyecto</DialogTitle>

      <DialogContent>
        <Typography variant="body1">
          ¿Estás seguro de que deseas <strong>aceptar este proyecto</strong> y
          enviar tu propuesta al cliente?
        </Typography>
      </DialogContent>

      <DialogActions sx={{px: 3, pb: 2}}>
        <Button
          onClick={onClose}
          color="inherit"
          variant="outlined"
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
          onClick={onConfirm}
          variant="contained"
          color="primary"
          disabled={loading}
          sx={{
            borderRadius: 2,
            minWidth: 120,
            height: 40,
            fontWeight: 600,
          }}
        >
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmAcceptProjectDialog;
