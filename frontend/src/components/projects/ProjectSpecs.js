import React from "react";
import {Box, Typography} from "@mui/material";

const ProjectSpecs = ({project, optionTexts = []}) => {
  return (
    <Box
      mt={1}
      p={1}
      sx={{
        backgroundColor: "#f5f5f5",
        borderRadius: 2,
        border: "1px solid #ddd",
      }}
    >
      <Typography variant="subtitle1" gutterBottom>
        <strong>• Nombre del proyecto: </strong>
        <span style={{color: "#FF6600"}}> {project.title}</span>
      </Typography>

      <Typography variant="subtitle1" gutterBottom>
        <strong>• Descripción del proyecto: </strong>
        <span style={{color: "#FF6600"}}> {project.description}</span>
      </Typography>

      <Typography variant="subtitle1" sx={{pl: 2}}>
        <strong> Dirección: </strong>
        <span style={{color: "#FF6600"}}>{project.address} </span>
      </Typography>
      <Typography variant="subtitle1" sx={{pl: 2}}>
        <strong> Ciudad: </strong>
        <span style={{color: "#FF6600"}}> {project.city} </span>
      </Typography>
      <Typography variant="subtitle1" sx={{pl: 2}}>
        <strong> Código Postal: </strong>
        <span style={{color: "#FF6600"}}> {project.postalCode} </span>
      </Typography>
      <Typography variant="subtitle1" sx={{pl: 2, mb: 1}}>
        <strong> País: </strong>
        <span style={{color: "#FF6600"}}> {project.country} </span>
      </Typography>

      <Typography variant="subtitle1" sx={{pl: 2, mb: 1}}>
        <strong> Comentarios del Proyecto: </strong>
      </Typography>
      <Typography variant="body2" sx={{pl: 2, mb: 1}} color="text.secondary">
        {project.description || "No hay descripción disponible"}
      </Typography>

      <Typography variant="subtitle1" gutterBottom>
        <strong>• Especificaciones seleccionadas:</strong>
      </Typography>

      {optionTexts.length > 0 ? (
        <Box sx={{pl: 3, mb: 2}}>
          {optionTexts.map((opt, index) => (
            <Typography
              key={index}
              variant="body2"
              sx={{
                fontSize: "0.9rem",
                color: "#FF6600",
                mb: 0.5,
              }}
            >
              - {opt}
            </Typography>
          ))}
        </Box>
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{pl: 3, mb: 2}}>
          No hay especificaciones disponibles
        </Typography>
      )}
	  {project.taxClient != null && (
		<Typography variant="subtitle1" gutterBottom>
			<strong>• IVA cliente: </strong>
			<span style={{color: "#FF6600"}}> {project.taxClient * 100}% </span>
		</Typography>
	  )}
    </Box>
  );
};

export default ProjectSpecs;
