import React from "react";
import {
   Dialog,
   DialogTitle,
   DialogContent,
   DialogActions,
   Button,
   Typography,
   Stack
} from "@mui/material";

const ConfirmEditDialog = ({ open, onClose, onConfirm }) => {
   return (
      <Dialog open={open} onClose={onClose}>
         <DialogTitle>¿Guardar cambios?</DialogTitle>
         <DialogContent>
            <Typography>
               Estás a punto de actualizar los servicios del proyecto. ¿Deseas continuar?
            </Typography>
         </DialogContent>
         <DialogActions>
            <Stack direction="row" spacing={2} width="100%" justifyContent="flex-end">
               <Button
                  onClick={onClose}
                  variant="outlined"
                  sx={{
                     minWidth: 100,
                     px: 3,
                     height: 44,
                     borderRadius: 1, // más cuadrado
                     borderColor: "#FF6600",
                     color: "#FF6600",
                     fontWeight: "500",
                     textTransform: "none",
                     boxShadow: "none",
                     "&:hover": {
                        backgroundColor: "#fff4e6",
                        borderColor: "#FF6600"
                     }
                  }}
               >
                  Cancelar
               </Button>

               <Button
                  onClick={onConfirm}
                  variant="contained"
                  sx={{
                     minWidth: 120,
                     px: 4,
                     height: 44,
                     borderRadius: 1,
                     backgroundColor: "#FF6600",
                     color: "#fff",
                     fontWeight: "500",
                     textTransform: "none",
                     boxShadow: "none",
                     "&:hover": {
                        backgroundColor: "#e55b00"
                     }
                  }}
               >
                  Confirmar
               </Button>

            </Stack>
         </DialogActions>
      </Dialog>
   );
};

export default ConfirmEditDialog;
