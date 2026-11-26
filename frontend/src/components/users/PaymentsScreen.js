import React, { useContext, useEffect, useState } from "react";
import {
    Box,
    Container,
    Typography,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Button,
    Divider,
    useMediaQuery,
    useTheme,
    Card,
    Grid,
    CardActions,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Paper,
} from "@mui/material";
import { AuthContext } from "../../context/AuthContext";
import HideOnScroll from "../Toolbar";
import Footer from "../Footer";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import PaymentIcon from "@mui/icons-material/Payment";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarIcon from "@mui/icons-material/Star";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, A11y } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const PaymentsScreen = () => {
    const { auth } = useContext(AuthContext);
    const user = auth.user;
    const isBidder = user?.role === "BIDDER";

    const [payments, setPayments] = useState([]);
    const [billingData, setBillingData] = useState({
        bank_details: "ES7620770024003102575766",
        swift_bic: "BSCHESMMXXX",
        country: "España",
        owner: "Juan Pérez",
    });

    // Estado para factura modal
    const [openInvoice, setOpenInvoice] = useState(false);
    const [selectedPayment, setSelectedPayment] = useState(null);

    // Tarjetas de ejemplo
    const [tarjetas, setTarjetas] = useState([
        {
            id: 1,
            tipo: "Bizum",
            ultimos: "7772",
            banco: "Bizum",
            predeterminada: true,
            estado: "activa",
            color: "#00c4d6",
            titular: "Juan Pérez",
            caducidad: "12/27",
        },
        {
            id: 2,
            tipo: "Mastercard",
            ultimos: "6704",
            banco: "Mastercard",
            predeterminada: false,
            estado: "activa",
            color: "#f3f3f3",
            titular: "Juan Pérez",
            caducidad: "09/26",
        },
        {
            id: 3,
            tipo: "Santander",
            ultimos: "3613",
            banco: "Santander",
            predeterminada: false,
            estado: "activa",
            color: "#e60000",
            titular: "Juan Pérez",
            caducidad: "03/28",
        },
        {
            id: 4,
            tipo: "Visa",
            ultimos: "9078",
            banco: "Visa",
            predeterminada: false,
            estado: "activa",
            color: "#1a237e",
            titular: "Juan Pérez",
            caducidad: "07/25",
        },
        {
            id: 5,
            tipo: "Visa",
            ultimos: "1765",
            banco: "Visa",
            predeterminada: false,
            estado: "activa",
            color: "#1976d2",
            titular: "Juan Pérez",
            caducidad: "11/26",
        },
        {
            id: 6,
            tipo: "BBVA",
            ultimos: "0072",
            banco: "BBVA",
            predeterminada: false,
            estado: "activa",
            color: "#00b9e3",
            titular: "Juan Pérez",
            caducidad: "05/27",
        },
        {
            id: 7,
            tipo: "Visa",
            ultimos: "1894",
            banco: "Visa",
            predeterminada: false,
            estado: "expirada",
            color: "#1a237e",
            titular: "Juan Pérez",
            caducidad: "01/24",
        },
    ]);

    useEffect(() => {
        if (isBidder) {
            setPayments([
                { id: 1, fecha: "2025-05-20", importe: 300, proyecto: "Traducción Técnica", metodo: "Bizum", estado: "Pagado", factura: "INV-001" },
                { id: 2, fecha: "2025-05-22", importe: 150, proyecto: "Revisión de textos", metodo: "Visa", estado: "Pagado", factura: "INV-002" },
            ]);
        } else {
            setPayments([
                { id: 1, fecha: "2025-05-21", importe: 75, proyecto: "Proyecto Logo", metodo: "Mastercard", estado: "Pagado", factura: "INV-003" },
                { id: 2, fecha: "2025-05-23", importe: 120, proyecto: "Sitio Web", metodo: "Santander", estado: "Pagado", factura: "INV-004" },
            ]);
        }
    }, [isBidder]);

    const handleBillingUpdate = () => {
        alert("Datos de facturación guardados (simulado)");
    };

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    // Marcar/desmarcar como predeterminada
    const handleSetPredeterminada = (id) => {
        setTarjetas((prev) =>
            prev.map((t) => ({
                ...t,
                predeterminada: t.id === id,
            }))
        );
    };

    // Eliminar tarjeta
    const handleDeleteCard = (id) => {
        setTarjetas((prev) => prev.filter((t) => t.id !== id));
    };

    // Abrir factura
    const handleOpenInvoice = (payment) => {
        setSelectedPayment(payment);
        setOpenInvoice(true);
    };

    // Cerrar factura
    const handleCloseInvoice = () => {
        setOpenInvoice(false);
        setSelectedPayment(null);
    };

    // Estado para el diálogo de añadir tarjeta
    const [openAddCard, setOpenAddCard] = useState(false);
    const [newCard, setNewCard] = useState({
        numero: "",
        vencimiento: "",
        cvv: "",
        titular: "",
        color: "#1976d2",
        estado: "activa",
    });

    // Función para abrir/cerrar el diálogo
    const handleOpenAddCard = () => setOpenAddCard(true);
    const handleCloseAddCard = () => {
        setOpenAddCard(false);
        setNewCard({
            numero: "",
            vencimiento: "",
            cvv: "",
            titular: "",
            color: "#1976d2",
            estado: "activa",
        });
    };

    // Detección de banco y tipo por número (simple ejemplo)
    const getBancoYTipo = (numero) => {
        if (/^4/.test(numero)) return { banco: "Visa", tipo: "Visa" };
        if (/^5[1-5]/.test(numero)) return { banco: "Mastercard", tipo: "Mastercard" };
        if (/^3[47]/.test(numero)) return { banco: "American Express", tipo: "Amex" };
        if (/^6/.test(numero)) return { banco: "Discover", tipo: "Discover" };
        // Puedes añadir más patrones aquí
        return { banco: "Desconocido", tipo: "Desconocida" };
    };

    // Añadir tarjeta
    const handleAddCard = () => {
        if (!newCard.numero || !newCard.vencimiento || !newCard.cvv || !newCard.titular) {
            alert("Por favor, completa todos los campos.");
            return;
        }
        const { banco, tipo } = getBancoYTipo(newCard.numero);
        setTarjetas(prev => [
            ...prev,
            {
                id: Date.now(),
                ultimos: newCard.numero.slice(-4),
                banco,
                tipo,
                color: newCard.color,
                titular: newCard.titular,
                caducidad: newCard.vencimiento,
                estado: "activa",
            },
        ]);
        handleCloseAddCard();
    };

    const [editBank, setEditBank] = useState(false);

    return (
        <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "#FFFFFF" }}>
            <HideOnScroll hasBanner={false} />

            <Box sx={{ pt: "109px", flex: 1 }}>
                <Container maxWidth="md">
                    {/* Tarjetas y cuentas */}
                    {!isBidder ? (
                        // --- USUARIO NORMAL: Tarjetas y cuentas ---
                        <>
                            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                                <Typography variant="h6" fontWeight="bold">
                                    Tarjetas y cuentas
                                </Typography>
                                <Button
                                    variant="text"
                                    color="primary"
                                    startIcon={<AddIcon />}
                                    onClick={handleOpenAddCard}
                                    sx={{ fontWeight: "bold" }}
                                >
                                    Añadir
                                </Button>
                            </Box>
                            <Box sx={{ mb: 4, width: "100%" }}>
                                <Swiper
                                    modules={[Navigation, Pagination, A11y]}
                                    navigation
                                    pagination={{ clickable: true }}
                                    spaceBetween={16}
                                    slidesPerView={1}
                                    breakpoints={{
                                        600: { slidesPerView: 2 },
                                        900: { slidesPerView: 3 },
                                    }}
                                    style={{ width: "100%", paddingBottom: 32 }}
                                >
                                    {tarjetas.map((tarjeta) => (
                                        <SwiperSlide key={tarjeta.id}>
                                            <Card
                                                sx={{
                                                    borderRadius: 3,
                                                    boxShadow: 2,
                                                    bgcolor: tarjeta.color,
                                                    color: tarjeta.color === "#f3f3f3" ? "#333" : "#fff",
                                                    minHeight: 160,
                                                    maxWidth: 340,
                                                    mx: "auto",
                                                    p: 2,
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    justifyContent: "space-between",
                                                    position: "relative",
                                                }}
                                            >
                                                {/* Solo mostrar banda si está expirada */}
                                                {tarjeta.estado === "expirada" && (
                                                    <Box
                                                        sx={{
                                                            position: "absolute",
                                                            top: 0,
                                                            left: 0,
                                                            width: "100%",
                                                            minHeight: 32,
                                                            bgcolor: "#e53935",
                                                            color: "#fff",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            justifyContent: "center",
                                                            fontWeight: "bold",
                                                            fontSize: 14,
                                                            borderTopLeftRadius: 12,
                                                            borderTopRightRadius: 12,
                                                            zIndex: 3,
                                                            px: 2,
                                                            gap: 1,
                                                        }}
                                                    >
                                                        <ErrorIcon fontSize="small" sx={{ mr: 0.5 }} />
                                                        Expirada
                                                    </Box>
                                                )}

                                                {/* Espacio para que la banda no tape el contenido */}
                                                <Box sx={{ height: 32 }} />

                                                {/* Contenido principal de la tarjeta */}
                                                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                        <PaymentIcon fontSize="medium" />
                                                        <Typography variant="subtitle1" fontWeight="bold">
                                                            {tarjeta.banco}
                                                        </Typography>
                                                    </Box>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDeleteCard(tarjeta.id)}
                                                        sx={{ ml: 1 }}
                                                        title="Eliminar tarjeta"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Box>
                                                <Box sx={{ mt: 1, mb: 1 }}>
                                                    <Typography variant="body2" fontWeight="medium">
                                                        {tarjeta.tipo}
                                                    </Typography>
                                                    <Typography variant="h6" fontWeight="bold" letterSpacing={2}>
                                                        **** **** **** {tarjeta.ultimos}
                                                    </Typography>
                                                </Box>
                                                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                                    <Typography variant="caption" sx={{ fontWeight: "bold" }}>
                                                        Titular: {tarjeta.titular}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ fontWeight: "bold" }}>
                                                        Vence: {tarjeta.caducidad}
                                                    </Typography>
                                                </Box>
                                            </Card>
                                        </SwiperSlide>
                                    ))}
                                </Swiper>
                            </Box>
                        </>
                    ) : (
                        // --- BIDDER: Añadir cuenta bancaria ---
                        <Box sx={{ mb: 4, maxWidth: 480, mx: "auto" }}>
                            <Paper elevation={4} sx={{ p: 4, borderRadius: 3, bgcolor: "#f8fafc" }}>
                                <Typography variant="h6" fontWeight="bold" gutterBottom sx={{ color: "primary.main" }}>
                                    Cuenta bancaria para recibir pagos
                                </Typography>
                                <Divider sx={{ mb: 2 }} />
                                {!editBank ? (
                                    <>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary">IBAN</Typography>
                                            <Typography variant="body1" fontWeight="bold">{billingData.bank_details || "-"}</Typography>
                                        </Box>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary">SWIFT/BIC</Typography>
                                            <Typography variant="body1" fontWeight="bold">{billingData.swift_bic || "-"}</Typography>
                                        </Box>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary">Titular</Typography>
                                            <Typography variant="body1" fontWeight="bold">{billingData.owner || "-"}</Typography>
                                        </Box>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant="body2" color="text.secondary">País</Typography>
                                            <Typography variant="body1" fontWeight="bold">{billingData.country || "-"}</Typography>
                                        </Box>
                                        <Button
                                            variant="outlined"
                                            sx={{ mt: 2, borderRadius: 2, fontWeight: "bold" }}
                                            onClick={() => setEditBank(true)}
                                        >
                                            Editar cuenta bancaria
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <TextField
                                            label="IBAN"
                                            fullWidth
                                            margin="normal"
                                            value={billingData.bank_details}
                                            onChange={(e) => setBillingData({ ...billingData, bank_details: e.target.value })}
                                            InputProps={{
                                                sx: { bgcolor: "#fff", borderRadius: 2 }
                                            }}
                                        />
                                        <TextField
                                            label="SWIFT/BIC"
                                            fullWidth
                                            margin="normal"
                                            value={billingData.swift_bic}
                                            onChange={(e) => setBillingData({ ...billingData, swift_bic: e.target.value })}
                                            InputProps={{
                                                sx: { bgcolor: "#fff", borderRadius: 2 }
                                            }}
                                        />
                                        <TextField
                                            label="Titular"
                                            fullWidth
                                            margin="normal"
                                            value={billingData.owner}
                                            onChange={(e) => setBillingData({ ...billingData, owner: e.target.value })}
                                            InputProps={{
                                                sx: { bgcolor: "#fff", borderRadius: 2 }
                                            }}
                                        />
                                        <TextField
                                            label="País"
                                            fullWidth
                                            margin="normal"
                                            value={billingData.country}
                                            onChange={(e) => setBillingData({ ...billingData, country: e.target.value })}
                                            InputProps={{
                                                sx: { bgcolor: "#fff", borderRadius: 2 }
                                            }}
                                        />
                                        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
                                            <Button
                                                variant="outlined"
                                                color="secondary"
                                                sx={{ borderRadius: 2, fontWeight: "bold" }}
                                                onClick={() => setEditBank(false)}
                                            >
                                                Cancelar
                                            </Button>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                sx={{ borderRadius: 2, fontWeight: "bold", px: 4, boxShadow: 2 }}
                                                onClick={() => {
                                                    handleBillingUpdate();
                                                    setEditBank(false);
                                                }}
                                            >
                                                Guardar
                                            </Button>
                                        </Box>
                                    </>
                                )}
                            </Paper>
                        </Box>
                    )}

                    {/* Pagos realizados / Facturas */}
                    <Typography variant="h5" fontWeight="bold" color="secondary.main" gutterBottom sx={{ mt: 2 }}>
                        {isBidder ? "Cobros recibidos" : "Pagos realizados"}
                    </Typography>
                    <Box sx={{ mb: 4 }}>
                        <Grid container spacing={2}>
                            {payments.map((pago) => (
                                <Grid item xs={12} md={6} key={pago.id}>
                                    <Paper elevation={3} sx={{ p: 2, borderRadius: 3, display: "flex", flexDirection: "column", gap: 1 }}>
                                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                            <Box>
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    Proyecto
                                                </Typography>
                                                <Typography variant="body1" fontWeight="bold">
                                                    {pago.proyecto}
                                                </Typography>
                                            </Box>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                startIcon={<ReceiptLongIcon />}
                                                onClick={() => handleOpenInvoice(pago)}
                                            >
                                                Ver factura
                                            </Button>
                                        </Box>
                                        <Box sx={{ display: "flex", gap: 3, mt: 1 }}>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Fecha
                                                </Typography>
                                                <Typography variant="body2">{pago.fecha}</Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Importe
                                                </Typography>
                                                <Typography variant="body2" fontWeight="bold">{pago.importe} €</Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="caption" color="text.secondary">
                                                    Método
                                                </Typography>
                                                <Typography variant="body2" fontWeight="bold">
                                                    {pago.metodo === "Bizum" || pago.metodo === "Santander" || pago.metodo === "BBVA"
                                                        ? "Transferencia"
                                                        : pago.metodo === "Visa" || pago.metodo === "Mastercard"
                                                        ? "Tarjeta"
                                                        : pago.metodo}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </Paper>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>

                    {/* Modal de factura */}
                    <Dialog open={openInvoice} onClose={handleCloseInvoice} maxWidth="sm" fullWidth>
                        <DialogTitle>Factura</DialogTitle>
                        <DialogContent dividers sx={{ bgcolor: "#f8fafc" }}>
                            {selectedPayment && (
                                <Box
                                    sx={{
                                        maxWidth: 500,
                                        mx: "auto",
                                        bgcolor: "#fff",
                                        borderRadius: 2,
                                        boxShadow: 2,
                                        p: 4,
                                        mt: 2,
                                        mb: 2,
                                        border: "1px solid #e0e0e0",
                                        fontFamily: "inherit",
                                    }}
                                >
                                    {/* Cabecera empresa */}
                                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
                                        <Box>
                                            <Typography variant="h6" fontWeight="bold" color="primary">
                                                Bildding S.L.
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                CIF: B12345678
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                Calle Ejemplo 123, 28000 Madrid
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary">
                                                info@bildding.com
                                            </Typography>
                                        </Box>
                                        <Box>
                                            {/* Aquí podrías poner el logo si tienes */}
                                            <Typography variant="h5" fontWeight="bold" color="secondary">
                                                FACTURA
                                            </Typography>
                                        </Box>
                                    </Box>
                                    <Divider sx={{ mb: 2 }} />

                                    {/* Datos factura */}
                                    <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
                                        <Box>
                                            <Typography variant="body2" color="text.secondary">
                                                Nº Factura
                                            </Typography>
                                            <Typography variant="body1" fontWeight="bold">
                                                {selectedPayment.factura}
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Typography variant="body2" color="text.secondary">
                                                Fecha
                                            </Typography>
                                            <Typography variant="body1">{selectedPayment.fecha}</Typography>
                                        </Box>
                                    </Box>

                                    {/* Cliente */}
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Cliente
                                        </Typography>
                                        <Typography variant="body1" fontWeight="bold">
                                            {user?.name || "Nombre Cliente"}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {user?.email || "email@cliente.com"}
                                        </Typography>
                                    </Box>

                                    {/* Concepto */}
                                    <Box sx={{ mb: 2 }}>
                                        <Typography variant="body2" color="text.secondary">
                                            Concepto
                                        </Typography>
                                        <Typography variant="body1">
                                            {selectedPayment.proyecto}
                                        </Typography>
                                    </Box>

                                    {/* Tabla de importe */}
                                    <Table size="small" sx={{ mb: 2 }}>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell>Descripción</TableCell>
                                                <TableCell align="right">Importe</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell>{selectedPayment.proyecto}</TableCell>
                                                <TableCell align="right">{selectedPayment.importe} €</TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: "bold" }}>Total</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: "bold" }}>
                                                    {selectedPayment.importe} €
                                                </TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>

                                    {/* Pie de factura */}
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="body2" color="text.secondary">
                                        Método de pago: <b>{selectedPayment.metodo === "Bizum" || selectedPayment.metodo === "Santander" || selectedPayment.metodo === "BBVA"
                                            ? "Transferencia"
                                            : selectedPayment.metodo === "Visa" || selectedPayment.metodo === "Mastercard"
                                            ? "Tarjeta"
                                            : selectedPayment.metodo}</b>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Estado: <b>{selectedPayment.estado}</b>
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
                                        Esta factura ha sido generada automáticamente por Bildding.
                                    </Typography>
                                </Box>
                            )}
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={handleCloseInvoice}>Cerrar</Button>
                            <Button variant="contained" onClick={() => alert("Descarga simulada")}>
                                Descargar PDF
                            </Button>
                        </DialogActions>
                    </Dialog>
                </Container>
                <Footer />
            </Box>

            {/* Diálogo para añadir tarjeta */}
            <Dialog open={openAddCard} onClose={handleCloseAddCard} maxWidth="xs" fullWidth>
                <DialogTitle>Añadir tarjeta</DialogTitle>
                <DialogContent dividers>
                    <TextField
                        label="Número de tarjeta"
                        fullWidth
                        margin="normal"
                        value={newCard.numero}
                        onChange={e => setNewCard({ ...newCard, numero: e.target.value.replace(/\D/g, "").slice(0, 16) })}
                        inputProps={{ maxLength: 16 }}
                    />
                    <TextField
                        label="Vencimiento (MM/AA)"
                        fullWidth
                        margin="normal"
                        value={newCard.vencimiento}
                        onChange={e => setNewCard({ ...newCard, vencimiento: e.target.value })}
                        placeholder="MM/AA"
                        inputProps={{ maxLength: 5 }}
                    />
                    <TextField
                        label="CVV"
                        fullWidth
                        margin="normal"
                        value={newCard.cvv}
                        onChange={e => setNewCard({ ...newCard, cvv: e.target.value.replace(/\D/g, "").slice(0, 4) })}
                        inputProps={{ maxLength: 4 }}
                        type="password"
                    />
                    <TextField
                        label="Nombre en la tarjeta"
                        fullWidth
                        margin="normal"
                        value={newCard.titular}
                        onChange={e => setNewCard({ ...newCard, titular: e.target.value })}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseAddCard}>Cancelar</Button>
                    <Button variant="contained" onClick={handleAddCard}>Añadir</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PaymentsScreen;
