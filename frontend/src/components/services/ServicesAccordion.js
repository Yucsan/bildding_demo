import React from "react";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Badge,
  Box,
  Tooltip,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import InfoIcon from "@mui/icons-material/Info";
import * as MuiIcons from "@mui/icons-material";
import HomeRepairServiceIcon from "@mui/icons-material/HomeRepairService";
import {AiOutlineBorderBottom} from "react-icons/ai";
import {GiTap} from "react-icons/gi";

const getIconFromString = (iconName, serviceName, hasSelected) => {
  const activeColor = hasSelected ? "#FF6600" : "#757575";

  if (iconName && iconName.trim().startsWith("<svg")) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 22,
          height: 22,
          color: activeColor,
          "& svg": {
            width: "100%",
            height: "100%",
            fill: "currentColor",
          },
        }}
        dangerouslySetInnerHTML={{__html: iconName}}
      />
    );
  }

  const outlined = `${iconName}Outlined`;
  const IconComponent = MuiIcons[outlined] || MuiIcons[iconName];

  return IconComponent ? (
    <IconComponent sx={{color: activeColor}} />
  ) : (
    <HomeRepairServiceIcon sx={{color: activeColor}} />
  );
};

const ServicesAccordion = ({services, onServiceToggle}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <div>
      {services.map((service) => {
        const hasSelected = service.subServices?.some((s) => s.selected);
        const Icon = getIconFromString(service.icon, service.name, hasSelected);

        return (
          <Accordion
            key={service.id}
            disableGutters
            elevation={0}
            square
            sx={{
              borderBottom: "1px solid #e0e0e0",
              "&:before": {
                display: "none",
              },
              "&.Mui-expanded": {
                margin: 0,
              },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel-${service.id}-content`}
              id={`panel-${service.id}-header`}
              sx={{
                minHeight: "48px",
                "&.Mui-expanded": {
                  minHeight: "48px",
                },
              }}
            >
              <Box display="flex" alignItems="center" gap={1}>
                {Icon}
                <Typography>{service.name}</Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              <FormGroup>
                {service.subServices?.map((sub) => (
                  <FormControlLabel
                    key={sub.id}
                    control={
                      <Checkbox
                        checked={sub.selected}
                        onChange={() => onServiceToggle(service.id, sub.id)}
                      />
                    }
                    label={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2">{sub.name}</Typography>
                        {sub.description && (
                          <Tooltip
                            title={sub.description}
                            placement={isMobile ? "top" : "right"}
                            arrow
                          >
                            <InfoIcon
                              fontSize="small"
                              sx={{color: "#919191"}}
                            />
                          </Tooltip>
                        )}
                      </Box>
                    }
                  />
                ))}
              </FormGroup>
            </AccordionDetails>
          </Accordion>
        );
      })}
    </div>
  );
};

export default ServicesAccordion;
