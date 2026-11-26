// @ts-nocheck
import React from "react";
import PrivacyClient from "./PrivacyClient";
import Footer from "./Footer";
import HideOnScroll from "./Toolbar"; // o tu Header
import {Container, Box} from "@mui/material";

const PrivacyPage = () => {
  return (
    <>
      <HideOnScroll hasBanner={false} />
      <Container maxWidth="lg">
        <Box mt={10} mb={8}>
          <PrivacyClient />
        </Box>
      </Container>
      <Footer />
    </>
  );
};

export default PrivacyPage;
