import React, {useState, useEffect} from "react";
import {useTranslation} from "react-i18next";
import {SESSION_KEYS} from "../../constants/ServiceConstants";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  TextField,
  CircularProgress,
} from "@mui/material";

const ProjectNameDialog = ({
  open,
  onClose,
  onConfirm,
  selectedForms,
  loading = false,
  errorMessage = "",
  existingTitles = [],
}) => {
  const {t} = useTranslation();
  const [projectName, setProjectName] = useState("");
  const [localError, setLocalError] = useState(false);

  // Se limpia el estado local al abrir el diálogo
  useEffect(() => {
    if (open) {
      setProjectName("");
      setLocalError(false);
    }
  }, [open]);

  const trimmedName = projectName;//.trim().toLowerCase();
  const isDuplicate = existingTitles.includes(trimmedName);
  const isTooLong = trimmedName.length > 120;
  const isEmpty = trimmedName === "";

  const isInvalid = isEmpty || isTooLong || isDuplicate;

  const handleConfirm = () => {
    if (isInvalid) return;
    sessionStorage.setItem(SESSION_KEYS.projectName, trimmedName);
    sessionStorage.setItem(
      SESSION_KEYS.selectedForms,
      JSON.stringify(selectedForms)
    );
    onClose();
    onConfirm(trimmedName);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{fontWeight: 600}}>
        {t("projectNameDialog_title")}
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{mb: 2}}>
          {t("projectNameDialog_instruction")}
        </Typography>

        <TextField
          autoFocus
          fullWidth
          value={projectName}
          onChange={(e) => {
            setProjectName(e.target.value);
          }}
          error={isInvalid}
          helperText={
            isEmpty
              ? t("projectNameDialog_error_empty")
              : isTooLong
              ? t("projectNameDialog_error_too_long")
              : isDuplicate
              ? t("projectNameDialog_error_duplicate")
              : ""
          }
          placeholder={t("projectNameDialog_placeholder")}
          inputProps={{maxLength: 120}}
        />
      </DialogContent>

      <DialogActions sx={{px: 3, pb: 3}}>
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
          {t("projectNameDialog_cancel")}
        </Button>

        <Button
          onClick={handleConfirm}
          variant="contained"
          color="primary"
          disabled={isInvalid || loading}
          sx={{
            borderRadius: 2,
            minWidth: 120,
            height: 40,
            fontWeight: 600,
          }}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            t("projectNameDialog_confirm")
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ProjectNameDialog;
