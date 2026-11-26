import React from "react";
import TermsClient from "./TermsClient"; // ajusta el path si necesario
import Footer from "./Footer";
import HideOnScroll from "./Toolbar"; // o Toolbar, como se llame en tu proyecto
import {Container, Box} from "@mui/material";

const TermsPage = () => {
  return (
    <>
      <HideOnScroll hasBanner={false} />
      <Container maxWidth="lg">
        <Box mt={10} mb={8}>
          <TermsClient />
        </Box>
      </Container>
      <Footer />
    </>
  );
};

export default TermsPage;
