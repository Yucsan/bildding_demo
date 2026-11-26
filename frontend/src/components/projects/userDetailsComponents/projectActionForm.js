import React from 'react';
import { Box, Button, TextField, InputAdornment, Tooltip, Typography, Grid } from '@mui/material';
import InfoIcon from '@mui/icons-material/Info';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import esLocale from 'date-fns/locale/es';
import { CircularProgress } from '@mui/material';

const ProjectActionForm = ({
    isReadOnly,
    needsInfo,
    bidderComment,
    setBidderComment,
    bioError,
    handleBioChange,
    onRequestInfo,
    t,
    loading,
}) => {
    return (
        <>
            <Grid item xs={12}>
                <Typography variant="subtitle" fontWeight="bold" gutterBottom>
                    Responde las dudas del bidder
                </Typography>
                <TextField
                    fullWidth
                    multiline
                    rows={4}
                    variant="outlined"
                    value={bidderComment}
                    disabled={isReadOnly}
                    onChange={e => {
                        setBidderComment(e.target.value);
                        handleBioChange(e);
                    }}
                    error={!!bioError}
                    helperText={bioError}
                    inputProps={{ maxLength: 350 }}
                    placeholder="Describe aquí los motivos de los reajustes y cualquier otro comentario sobre la fecha o duración"
                />
                <Typography variant="caption" sx={{ mb: 2, display: 'block' }}>
                    {350 - bidderComment.length} {t('bidderProfile_character_remaining')}
                </Typography>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                <Button
                    variant="outlined"
                    onClick={onRequestInfo}
                    disabled={isReadOnly}
                    sx={{
                        whiteSpace: 'nowrap',
                        textTransform: 'none',
                        fontSize: '0.875rem',
                        height: 36,
                        px: 2,
                        py: 1,
                        borderRadius: 2,
                        color: '#003366',
                        borderColor: '#003366',
                        fontWeight: 'bold',
                        '&:hover': {
                            color: '#FF6600',
                            borderColor: '#FF6600',
                            backgroundColor: 'transparent',
                        },
                    }}
                >
                    {loading ? (
                        <CircularProgress size={20} color="inherit" />
                    ) : (
                        t(' Responder dudas al bidder') || ' Responder dudas al bidder'
                    )}
                </Button>
            </Box>
        </>
    );
};

export default ProjectActionForm;
