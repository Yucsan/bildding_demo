import React, {useEffect} from "react";
import {
  FormControl,
  FormControlLabel,
  FormLabel,
  RadioGroup,
  Radio,
  Checkbox,
  Box,
  useTheme,
  useMediaQuery,
  Typography,
} from "@mui/material";

const DynamicServiceForm = ({options, serviceId, values, onChange}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const grouped = options
    .filter((opt) => opt.serviceId === serviceId)
    .reduce((acc, opt) => {
      const group = opt.groupNumber;
      if (!acc[group]) acc[group] = [];
      acc[group].push(opt);
      return acc;
    }, {});

  // ✅ useEffect para inicializar los radios si no hay selección
  useEffect(() => {
    Object.entries(grouped).forEach(([groupNumber, groupOptions]) => {
      const fieldType = groupOptions[0]?.fieldType;
      const sortedOptions = groupOptions.sort((a, b) => a.order - b.order);
      const selected = values?.[groupNumber];

      if (fieldType === "radio" && !selected && sortedOptions.length > 0) {
        onChange(parseInt(groupNumber), sortedOptions[0].id);
      }
    });
  }, [grouped, values, onChange]);

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 4,
      }}
    >
      {Object.values(grouped).map((groupOptions, idx) => {
        const fieldType = groupOptions[0].fieldType;
        const groupNumber = groupOptions[0].groupNumber;

        const sortedOptions = groupOptions.sort((a, b) => a.order - b.order);
        const selectedValue =
          values?.[groupNumber] || sortedOptions[0].id.toString();

        return (
          <Box
            key={idx}
            sx={{
              flex: "1 1 280px",
              maxWidth: isMobile ? "100%" : "calc(50% - 16px)",
            }}
          >
            <FormControl component="fieldset" fullWidth>
              {fieldType === "radio" && (
                <>
                  <FormLabel
                    component="legend"
                    sx={{
                      fontSize: "0.875rem",
                      color: "#888",
                      fontWeight: 400,
                      mb: 1,
                    }}
                  >
                    {groupOptions[0].title}
                  </FormLabel>

                  <RadioGroup
                    value={selectedValue}
                    onChange={(e) =>
                      onChange(groupNumber, parseInt(e.target.value))
                    }
                  >
                    {sortedOptions.map((opt) => (
                      <FormControlLabel
                        key={opt.id}
                        value={opt.id.toString()}
                        control={<Radio size="small" />}
                        label={
                          <Typography variant="body2">{opt.text}</Typography>
                        }
                      />
                    ))}
                  </RadioGroup>
                </>
              )}

              {fieldType === "checkbox" && (
                <>
                  {sortedOptions.map((opt) => (
                    <FormControlLabel
                      key={opt.id}
                      control={
                        <Checkbox
                          size="small"
                          checked={
                            values?.[groupNumber]?.includes(
                              opt.id.toString()
                            ) || false
                          }
                          onChange={(e) => {
                            const prev = values?.[groupNumber] || [];
                            const updated = e.target.checked
                              ? [...prev, parseInt(opt.id)]
                              : prev.filter((id) => id !== parseInt(opt.id));
                            onChange(groupNumber, updated);
                          }}
                        />
                      }
                      label={
                        <Typography variant="body2">{opt.text}</Typography>
                      }
                    />
                  ))}
                </>
              )}
            </FormControl>
          </Box>
        );
      })}
    </Box>
  );
};

export default DynamicServiceForm;
