// BidderServices.js
import React from "react";
import {Card, CardContent, Typography, Box, Stack, Button} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import {useTranslation} from "react-i18next";

const BidderServices = ({project, quote, onEditServices}) => {
  const {t} = useTranslation();

  console.log("Project en BidderServices:", project);
  console.log("Estado del proyecto:", project?.status);

  return (
    <Card>
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          mb={2}
        >
          <Typography variant="h6">{t("project_detail_services")}</Typography>

          {(project?.status?.toUpperCase() === "ORDERED" ||
            project?.status?.toUpperCase() === "IN_PROGRESS") && (
            <Button
              variant="text"
              size="small"
              onClick={onEditServices}
              startIcon={<EditIcon />}
              sx={{
                textTransform: "none",
                fontSize: "0.85rem",
                px: 1.5,
                py: 0.5,
                minWidth: "auto",
              }}
            >
              Editar
            </Button>
          )}
        </Box>

        <Stack spacing={2}>
          {project.services?.map((s, i) => {
            const breakdown = quote?.serviceBreakdown?.find(
              (q) => q.serviceId === s.serviceId
            );

            return (
              <Box
                key={s.serviceId || s.id || i}
                sx={{p: 2, border: "1px solid #eee", borderRadius: 2}}
              >
                <Typography fontWeight="bold">
                  {s.subName ?? s.description ?? "Servicio"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {s.parentName ?? "Categoría desconocida"}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t("project_detail_quantity", {
                    quantity: s.measurement ?? "N/A",
                    unit: s.measurementUnit ?? "ud",
                  })}
                </Typography>

                {breakdown && (
                  <>
                    <Typography variant="body2" color="text.secondary">
                      {t("project_detail_unit_price", {
                        price: breakdown.unitPrice.toFixed(2),
                      })}
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight="medium"
                      color="primary.main"
                    >
                      {t("project_detail_subtotal", {
                        subtotal: breakdown.subtotal.toFixed(2),
                      })}
                    </Typography>
                  </>
                )}
              </Box>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
};
export default BidderServices;
