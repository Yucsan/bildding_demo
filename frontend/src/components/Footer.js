import React from "react";
import {useTranslation} from "react-i18next";

import {
  Box,
  Container,
  Grid,
  Typography,
  Link,
  Stack,
  styled,
} from "@mui/material";
import {Phone, Email, LocationOn, AccessTime} from "@mui/icons-material";

const FooterContainer = styled(Box)(({theme}) => ({
  backgroundColor: theme.palette.secondary.main,
  color: "white",
  paddingTop: theme.spacing(6),
  paddingBottom: theme.spacing(4),
}));

const FooterIcon = styled(Box)(({theme}) => ({
  display: "flex",
  alignItems: "center",
  marginBottom: theme.spacing(2),
  "& svg": {
    marginRight: theme.spacing(2),
    color: theme.palette.primary.main,
  },
}));

const FooterLink = styled(Link)(({theme}) => ({
  color: "white",
  textDecoration: "none",
  marginBottom: theme.spacing(1),
  display: "block",
  "&:hover": {
    color: theme.palette.primary.main,
    textDecoration: "none",
  },
}));

const LogosContainer = styled(Box)(({theme}) => ({
  backgroundColor: "#fff",
  paddingTop: theme.spacing(4),
  paddingBottom: theme.spacing(4),
}));

const LogoImage = styled("img")(({theme}) => ({
  height: 75,
  objectFit: "contain",
  margin: theme.spacing(1),
  [theme.breakpoints.down("sm")]: {
    height: 40,
  },
}));

const Footer = () => {
  const {t} = useTranslation();
  const usefulLinks = [
    {key: "footer_link_home", href: "/"},
    {key: "footer_link_about", href: "/about-page"},
    //{key: "footer_link_services", href: "/services"},
    {key: "footer_link_terms", href: "/terms", external: true},
    {key: "footer_link_privacy", href: "/privacy", external: true},
    {key: "footer_link_contact", href: "#contact"},
  ];

  const logosTop = [
    "logo1.png",
    "logo2.png",
    "logo3.png",
    "logo4.png",
    "logo5.png",
    "logo6.png",
  ];

  const logosBottom = ["logo7.png", "logo8.png", "logo9.png"];

  return (
    <>
      {/* Bloque de Logos */}
      <LogosContainer>
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3,
              justifyContent: "space-between",
              mb: 4,
            }}
          >
            {logosTop.map((logo, index) => (
              <LogoImage
                key={index}
                src={`/logos/${logo}`}
                alt={`Logo ${index + 1}`}
              />
            ))}
          </Box>
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            {logosBottom.map((logo, index) => (
              <LogoImage
                key={index}
                src={`/logos/${logo}`}
                alt={`Logo ${index + 7}`}
              />
            ))}
          </Box>
        </Container>
      </LogosContainer>

      {/* Footer existente */}
      <FooterContainer component="footer">
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {/* Contacto */}
            <Grid item xs={12} md={4}>
              <Typography
                variant="h6"
                sx={{
                  color: "primary.main",
                  fontWeight: 600,
                  mb: 3,
                }}
              >
                {t("footer_contact")}
              </Typography>

              <FooterIcon>
                <LocationOn />
                <Typography variant="body2">{t("footer_address")}</Typography>
              </FooterIcon>

              <FooterIcon>
                <Phone />
                <Typography variant="body2">{t("footer_phone")}</Typography>
              </FooterIcon>

              <FooterIcon>
                <AccessTime />
                <Typography variant="body2">{t("footer_hours")}</Typography>
              </FooterIcon>

              <FooterIcon>
                <Email />
                <Typography variant="body2">{t("footer_email")}</Typography>
              </FooterIcon>
            </Grid>

            {/* Enlaces */}
            <Grid item xs={12} md={4}>
              <Typography
                variant="h6"
                sx={{
                  color: "primary.main",
                  fontWeight: 600,
                  mb: 3,
                }}
              >
                {t("footer_links")}
              </Typography>

              <Stack direction="row" spacing={4}>
                <Stack spacing={1}>
                  {usefulLinks
                    .slice(0, Math.ceil(usefulLinks.length / 2))
                    .map((link, index) => (
                      <FooterLink
                        key={index}
                        href={link.href}
                        target={link.external ? "_blank" : "_self"}
                        rel={link.external ? "noopener noreferrer" : undefined}
                      >
                        {t(link.key)}
                      </FooterLink>
                    ))}
                </Stack>
                <Stack spacing={1}>
                  {usefulLinks
                    .slice(Math.ceil(usefulLinks.length / 2))
                    .map((link, index) => (
                      <FooterLink
                        key={index + 10}
                        href={link.href}
                        target={link.external ? "_blank" : "_self"}
                        rel={link.external ? "noopener noreferrer" : undefined}
                      >
                        {t(link.key)}
                      </FooterLink>
                    ))}
                </Stack>
              </Stack>
            </Grid>

            {/* Descripción */}
            <Grid item xs={12} md={4}>
              <Typography
                variant="h6"
                sx={{
                  color: "primary.main",
                  fontWeight: 600,
                  mb: 3,
                }}
              >
                {t("footer_about")}
              </Typography>
              <Typography variant="body2" sx={{color: "rgba(255,255,255,0.8)"}}>
                {t("footer_about_description")}
              </Typography>
            </Grid>
          </Grid>

          {/* Copyright */}
          <Box
            sx={{
              borderTop: "1px solid rgba(255,255,255,0.1)",
              mt: 4,
              pt: 3,
              textAlign: "center",
            }}
          >
            <Typography variant="body2" sx={{color: "rgba(255,255,255,0.6)"}}>
              © {new Date().getFullYear()} {t("footer_rights")}
            </Typography>
          </Box>
        </Container>
      </FooterContainer>
    </>
  );
};

export default Footer;
