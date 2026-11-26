import React, {useEffect, useState} from "react";
import {
  Select,
  MenuItem,
  FormControl,
  Chip,
  Stack,
  useTheme,
} from "@mui/material";

import {useTranslation} from "react-i18next";
import provincias from "../../constants/provincias";

const GOOGLE_API_KEY = process.env.REACT_APP_GOOGLE_API_KEY;

function ServiceStack({
  selectedLocation,
  setSelectedLocation,
  setUserLocation,
  setCountry, // Prop para informar al componente padre
}) {
  const {t} = useTranslation();
  const theme = useTheme();
  const [locationSource, setLocationSource] = useState("geo");
  const [localCountry, setLocalCountry] = useState(
    localStorage.getItem("selectedCountry") || "España"
  );

  const handleProvinciaSelect = async (provincia) => {
    setSelectedLocation(provincia);
    localStorage.setItem("selectedLocation", provincia);
    setLocationSource("manual");

    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=Provincia de ${encodeURIComponent(
          provincia
        )}, España&key=${GOOGLE_API_KEY}`
      );
      const data = await response.json();
      const results = data.results[0];
      const coords = results?.geometry?.location;

      const addressComponents = results?.address_components || [];
      const countryComponent = addressComponents.find((component) =>
        component.types.includes("country")
      );

      const country = countryComponent ? countryComponent.long_name : "España";

      if (coords) setUserLocation(coords);
      setLocalCountry(country); // Estado local
      setCountry(country); // Informa al padre
      localStorage.setItem("selectedCountry", country);
    } catch (err) {
      console.error("Error al obtener coordenadas:", err);
      setLocalCountry("España");
      setCountry("España");
    }
  };

  useEffect(() => {
    const savedLocation = localStorage.getItem("selectedLocation");

    if (savedLocation) {
      handleProvinciaSelect(savedLocation);
    } else {
      handleProvinciaSelect("Sevilla");
    }
  }, []);

  return (
    <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap">
      <FormControl
        size="small"
        sx={{
          minWidth: 160,
          borderRadius: "12px",
          backgroundColor: "#fff",
          border: "1px solid #ddd",
          ".MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            border: "1px solid #ccc",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            border: "1px solid #003366",
          },
        }}
      >
        <Select
          value={selectedLocation || "Sevilla"}
          onChange={(e) => handleProvinciaSelect(e.target.value)}
          displayEmpty
          inputProps={{"aria-label": t("serviceStack_select_aria")}}
        >
          <MenuItem value="">
            <em>{t("serviceStack_select_placeholder")}</em>
          </MenuItem>
          {provincias.map((prov) => (
            <MenuItem key={prov} value={prov}>
              {prov}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {selectedLocation && locationSource === "manual" && (
        <Chip
          label={t("serviceStack_chip_label", {
            location: selectedLocation,
            country: localCountry,
          })}
          onDelete={
            selectedLocation.toLowerCase() === "sevilla"
              ? undefined
              : () => {
                  setSelectedLocation("Sevilla"); // ← Esto lo fuerza de vuelta
                  localStorage.setItem("selectedLocation", "Sevilla");
                  setLocationSource("manual");
                }
          }
          color="primary"
          variant="outlined"
          size="small"
          sx={{
            borderRadius: "16px",
            cursor:
              selectedLocation.toLowerCase() === "sevilla"
                ? "default"
                : "pointer",
            opacity: selectedLocation.toLowerCase() === "sevilla" ? 0.7 : 1,
          }}
        />
      )}
    </Stack>
  );
}

export default ServiceStack;
