import React from 'react';
import { Box, Typography } from '@mui/material';

const BidderSimpleResponse = ({ message }) => {
    if (!message) return null;

    return (
        <Box mt={3} p={2} bgcolor="#fff7e6" borderRadius={2} border="1px solid #ffa726">
            <Typography variant="h6" sx={{ color: '#f57c00', mb: 1 }}>
                Pregunta del Bidder
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.primary' }}>
                {message}
            </Typography>
        </Box>
    );
};

export default BidderSimpleResponse;
