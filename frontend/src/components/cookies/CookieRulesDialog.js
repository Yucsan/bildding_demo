import React from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useTranslation } from "react-i18next";

function CookieRulesDialog({open, onClose}) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} scroll="paper" onClose={onClose} sx={{zIndex: 1400}}>
      <DialogTitle>{t("cookieDialog_title")}</DialogTitle>

      <DialogContent>
        <Typography variant="h6" color="primary" paragraph>
        {t("cookieDialog_section_what_title")}
        </Typography>
        <Typography paragraph>
        {t("cookieDialog_section_what_text")}
        </Typography>

        <Typography variant="h6" color="primary" paragraph>
        {t("cookieDialog_section_how_title")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_how_text")}
        </Typography>

        <Typography variant="h6" color="primary" paragraph>
          {t("cookieDialog_section_disable_title")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_disable_text")}
        </Typography>

        <Typography variant="h6" color="primary" paragraph>
          {t("cookieDialog_section_types_title")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_account")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_login")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_prefs")}
        </Typography>

        <Typography variant="h6" color="primary" paragraph>
          {t("cookieDialog_section_thirdparty_title")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_thirdparty_text")}
        </Typography>

        <Typography variant="h6" color="primary" paragraph>
          {t("cookieDialog_section_more_title")}
        </Typography>
        <Typography paragraph>
          {t("cookieDialog_section_more_text")}
        </Typography>
      </DialogContent>

      <DialogActions
        sx={{
          justifyContent: "flex-start",
          paddingY: 2,
          paddingRight: 2,
        }}
      >
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            backgroundColor: "#000",
            color: "#fff",
            "&:hover": {
              backgroundColor: "#333",
            },
          }}
        >
          <ArrowBackIcon sx={{mr: 1}} />
          {t("cookieDialog_button_back")}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

CookieRulesDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CookieRulesDialog;
