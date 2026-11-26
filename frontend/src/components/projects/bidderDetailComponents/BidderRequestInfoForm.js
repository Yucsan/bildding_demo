// BidderRequestInfoForm.jsx
import React from 'react';
import { Box, TextField, Typography, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

const BidderRequestInfoForm = ({ value, onChange, error, disabled }) => {
    const { t } = useTranslation();

    return (
        <Box mt={2} sx={{ borderTop: '1px solid #ccc', pt: 2 }}>
            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                {t('bidderProject_explain_more_info')}
            </Typography>

            <TextField
                fullWidth
                multiline
                rows={4}
                value={value}
                onChange={onChange}
                disabled={disabled}
                error={!!error}
                helperText={error}
                placeholder="Describe aquí las dudas que tengas sobre el proyecto o cualquier información adicional que necesites"
                inputProps={{ maxLength: 350 }}
            />

            <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                {350 - value.length} {t('bidderProfile_character_remaining')}
            </Typography>
        </Box>
    );
};

export default BidderRequestInfoForm;
