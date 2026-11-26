import React from "react";
import {Dialog, DialogTitle, DialogContent, IconButton} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import TermsClient from "../TermsClient";
import TermsBidder from "../TermsBidder";

const TermsModal = ({open, onClose, type = "client"}) => {
  const renderContent = () => {
    switch (type) {
      case "professional":
        return <TermsBidder />;
      case "client":
      default:
        return <TermsClient />;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      scroll="paper"
      maxWidth="md"
      fullWidth
    >
      <DialogTitle
        sx={{
          m: 0,
          p: 2,
          backgroundColor: "#003366",
          color: "#fff",
          fontWeight: 600,
        }}
      >
        {type === "professional"
          ? "Términos y Condiciones para Profesionales"
          : "Términos y Condiciones para Clientes"}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: "#fff",
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>{renderContent()}</DialogContent>
    </Dialog>
  );
};

export default TermsModal;
