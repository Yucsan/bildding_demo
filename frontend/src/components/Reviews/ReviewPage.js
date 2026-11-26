import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import HideOnScroll from '../Toolbar';
import Footer from '../Footer';
import ReviewSlider from './ReviewSlider';

const ReviewPage = () => {
    const { t } = useTranslation();

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: '#FFFFFF',
            }}
        >
            {/* Header fijo */}
            <HideOnScroll hasBanner={false} />

            {/* Contenido principal */}
            <Box sx={{ pt: '109px', pb: 6, flex: 1, mt: 2 }}>
                <Container maxWidth="md">
                    <Typography
                        variant="h4"
                        component="h1"
                        sx={{
                            mb: 4,
                            fontWeight: 'bold',
                            color: 'secondary.main',
                            textAlign: 'center',
                        }}
                    >
                        {t('review_whatClientsSay')}{' '}
                    </Typography>

                    <ReviewSlider />
                </Container>
            </Box>

            <Footer />
        </Box>
    );
};

export default ReviewPage;
