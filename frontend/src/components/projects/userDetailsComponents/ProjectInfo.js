import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid
} from '@mui/material';
import { useTranslation } from 'react-i18next';

const ProjectInfo = ({ project }) => {
  const { t } = useTranslation();

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {t('project_detail_general')}
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              {t('project_detail_duration')}
            </Typography>
            <Typography>{project.workDuration ?? 'N/A'} días</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              {t('project_detail_availability')}
            </Typography>
            <Typography>{project.availability ?? 'N/A'} días</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              {t('project_detail_client')}
            </Typography>
            <Typography>{project.clientName ?? `ID ${project.clientId}`}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="body2" color="text.secondary">
              {t('project_detail_bidder')}
            </Typography>
            <Typography>{project.selectedBidderName ?? 'Sin asignar'}</Typography>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
};

export default ProjectInfo;
