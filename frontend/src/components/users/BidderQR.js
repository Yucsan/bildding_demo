import React, { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Typography,
    Alert,
    Button,
    Paper,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import { API_URL } from '../../config';
import iconoAzul from '../../assets/iconoAzul.png';


const BidderQr = ({bidderId}) => {
    const profileUrl = `${window.location.origin}/bidder/${bidderId}`;
    const qrRef = useRef();

    const handleDownload = () => {
        const canvas = qrRef.current.querySelector("canvas");
        const image = canvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = image;
        link.download = `qr_bidder_${bidderId}.png`;
        link.click();
    };

    return (
        <Box display="flex" justifyContent="center" mt={2}>
            <Paper elevation={3} sx={{ p: 2, borderRadius: 3, textAlign: 'center', maxWidth: 280 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                    Comparte tu perfil profesional
                </Typography>

                <Box ref={qrRef} sx={{ my: 2, position: 'relative', width: 160, height: 160, mx: 'auto' }}>
                    <QRCodeCanvas value={profileUrl} size={160} />
                    <Box
                        component="img"
                        src={iconoAzul}
                        alt="logo"
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            backgroundColor: 'white',
                            padding: '2px',
                        }}
                    />
                </Box>

                <Typography variant="body2" sx={{ mb: 1 }}>
                    Escanea o comparte este código para que los clientes accedan directamente a tu perfil.
                </Typography>

                <Button
                    variant="contained"
                    size="small"
                    startIcon={<DownloadIcon />}
                    onClick={handleDownload}
                    sx={{ mb: 1 }}
                >
                    Descargar QR
                </Button>
                <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                        navigator.clipboard.writeText(profileUrl);
                    }}
                >
                    Copiar enlace
                </Button>
            </Paper>
        </Box>
    );
};

export default BidderQr;
