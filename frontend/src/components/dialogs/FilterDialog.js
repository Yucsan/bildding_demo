import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Slider,
  Button,
  Stack,
} from "@mui/material";
import {useTranslation} from "react-i18next";
import {useEffect, useState} from "react";

const FilterDialog = ({open, onClose, minRating, setMinRating, onApply}) => {
  const {t} = useTranslation();

  const [tempRating, setTempRating] = useState(minRating);

  useEffect(() => {
    setTempRating(minRating);
  }, [minRating, open]);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      sx={{
        "& .MuiDialog-paper": {
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          position: "fixed",
          bottom: 350,
          left: 0,
          right: 0,
          margin: "0 auto",
          maxWidth: "600px",
        },
      }}
    >
      <DialogTitle>{t("filterDialog_title")}</DialogTitle>
      <DialogContent dividers>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{mt: 3}}
        >
          <Typography variant="body2">
            {t("filterDialog_rating_label")}
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            {tempRating} ★
          </Typography>{" "}
        </Stack>

        <Slider
          value={tempRating}
          onChange={(e, value) => setTempRating(value)}
          min={0}
          max={5}
          step={0.5}
          valueLabelDisplay="auto"
        />
      </DialogContent>

      <DialogActions sx={{px: 3, pb: 2}}>
        <Button
          onClick={onClose}
          size="small"
          color="inherit"
          sx={{textTransform: "none", fontSize: "0.95rem"}}
        >
          {t("filterDialog_button_cancel")}
        </Button>
        <Button
          onClick={() => {
            setMinRating(tempRating);
            onClose();
            onApply();
          }}
          size="small"
          variant="outlined"
          sx={{
            textTransform: "none",
            borderRadius: "20px",
            fontSize: "0.95rem",
            fontWeight: 500,
          }}
        >
          {t("filterDialog_button_apply")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default FilterDialog;
