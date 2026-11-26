import React from "react";
import {Dialog, Box, Typography, Stack, Button} from "@mui/material";

const ConfirmRejectProjectDialog = ({open, onClose, onConfirm, loading}) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <Box sx={{p: 3}}>
        <Typography variant="h6" gutterBottom>
          ¿Estás seguro que deseas rechazar este proyecto?
        </Typography>
        <Typography variant="body2" sx={{mb: 2}} color="text.secondary">
          Esta acción no se puede deshacer. El cliente será notificado.
        </Typography>

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button
            variant="outlined"
            onClick={onClose}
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
            onClick={() => {
              onClose();
              onConfirm();
            }}
            size="small"
            disabled={loading}
            sx={{
              borderRadius: 2,
              minWidth: 120,
              height: 40,
              fontWeight: 600,
            }}
          >
            Confirmar rechazo
          </Button>
        </Stack>
      </Box>
    </Dialog>
  );
};

export default ConfirmRejectProjectDialog;
