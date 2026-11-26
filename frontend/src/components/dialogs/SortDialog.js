import React, {useState, useEffect} from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import {useTranslation} from "react-i18next";

const SortDialog = ({open, onClose, sortBy, handleSortChange}) => {
  const {t} = useTranslation();
  const [localSortBy, setLocalSortBy] = useState(sortBy);

  useEffect(() => {
    if (open) setLocalSortBy(sortBy);
  }, [open, sortBy]);

  const handleApply = () => {
    handleSortChange({target: {value: localSortBy}});
    onClose();
  };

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
      <DialogTitle>{t("sortDialog_title")}</DialogTitle>

      <DialogContent dividers>
        <FormControl fullWidth size="small">
          <InputLabel id="ordenar-label">{t("sortDialog_label")}</InputLabel>
          <Select
            labelId="ordenar-label"
            value={localSortBy}
            onChange={(e) => setLocalSortBy(e.target.value)}
            label={t("sortDialog_label")}
          >
            <MenuItem value="average_ranking">
              {t("sortDialog_option_bestRated")}
            </MenuItem>
            <MenuItem value="price_asc">
              {t("sortDialog_option_priceAsc")}
            </MenuItem>
            <MenuItem value="price_desc">
              {t("sortDialog_option_priceDesc")}
            </MenuItem>
            <MenuItem value="most_reviews">
              {t("sortDialog_option_mostReviews")}
            </MenuItem>
            <MenuItem value="most_projects">
              {t("sortDialog_option_mostProjects")}
            </MenuItem>
          </Select>
        </FormControl>
      </DialogContent>

      <DialogActions sx={{px: 3, pb: 2}}>
        <Button
          onClick={onClose}
          size="small"
          color="inherit"
          sx={{textTransform: "none", fontSize: "0.95rem"}}
        >
          {t("sortDialog_button_cancel")}
        </Button>
        <Button
          onClick={handleApply}
          size="small"
          variant="outlined"
          sx={{
            textTransform: "none",
            borderRadius: "20px",
            fontWeight: 500,
            fontSize: "0.95rem",
          }}
        >
          {t("sortDialog_button_apply")}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default SortDialog;
