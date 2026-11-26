import React from "react";
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
} from "@mui/material";
import HideOnScroll from "./Toolbar";
import Footer from "./Footer";
import {useTranslation} from "react-i18next";
import aboutImage from "../assets/about.png";

const AboutPage = () => {
  const {t} = useTranslation();

  return (
    <Box sx={{bgcolor: "#FFFFFF", minHeight: "100vh"}}>
      <HideOnScroll hasBanner={false} />

      {/* Sección de encabezado */}
      <Box
        sx={{
          backgroundColor: "#003366",
          color: "white",
          py: {xs: 6, md: 10},
          textAlign: "center",
        }}
      >
        <Container maxWidth="md">
          <Typography
            variant="h3"
            component="h1"
            sx={{
              mt: 2,
              fontWeight: 700,
              mb: 3,
              fontSize: {xs: "2rem", md: "2.5rem"},
            }}
          >
            {t("about_us.title")}
          </Typography>
          <Typography variant="h6" sx={{fontWeight: 400, lineHeight: 1.7}}>
            {t("about_us.intro")}
          </Typography>
        </Container>
      </Box>

      {/* Sección ¿Qué es Bildding? */}
      <Box sx={{bgcolor: "#EAF6FC", py: {xs: 8, md: 10}}}>
        <Container maxWidth="md" sx={{textAlign: "center"}}>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              color: "#003366",
              fontSize: {xs: "2rem", md: "2.8rem"},
              mb: 4,
            }}
          >
            {t("about_us.what_is_bildding")}
          </Typography>

          <Typography
            variant="body1"
            sx={{
              color: "grey.800",
              lineHeight: 1.8,
              fontSize: "1.1rem",
              textAlign: "justify",
              maxWidth: 800,
              mx: "auto",
            }}
          >
            {t("about_us.what_is_bildding_text")}
          </Typography>
        </Container>
      </Box>

      {/* Misión + Imagen */}
      <Container maxWidth="lg" sx={{py: {xs: 6, md: 10}}}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <img
              src={aboutImage}
              alt="Equipo Bildding"
              style={{
                width: "100%",
                borderRadius: 12,
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography
              variant="h5"
              sx={{fontWeight: 600, mb: 2, color: "#003366"}}
            >
              {t("about_us.our_mission")}
            </Typography>
            <Typography
              variant="body1"
              sx={{color: "grey.800", lineHeight: 1.8}}
            >
              {t("about_us.our_mission_text")}
            </Typography>
          </Grid>
        </Grid>

        {/* Valores */}
        <Box sx={{mt: {xs: 6, md: 10}, textAlign: "center"}}>
          <Typography
            variant="h5"
            sx={{fontWeight: 600, mb: 3, color: "#003366"}}
          >
            {t("about_us.why_trust_us")}
          </Typography>

          <Grid container spacing={4} justifyContent="center">
            {["trust", "transparency", "innovation"].map((key, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Card
                  elevation={3}
                  sx={{
                    borderRadius: 3,
                    p: 2,
                    height: "100%",
                    textAlign: "center",
                  }}
                >
                  <CardContent>
                    <Typography variant="h6" sx={{fontWeight: 600, mb: 1}}>
                      {t(`about_us.${key}`)}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{color: "grey.700", whiteSpace: "pre-line"}}
                    >
                      {t(`about_us.${key}_desc`)}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      <Footer />
    </Box>
  );
};

export default AboutPage;
