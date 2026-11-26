import React, { useEffect, useState } from 'react';
import { Box, Typography, TextField, Button, Paper, Stack } from '@mui/material';
import { API_URL } from '../../../config';

const ProjectConversation = ({ projectId, currentUserId }) => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/notifications/project/${projectId}/conversation`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!res.ok) throw new Error('Error al obtener la conversación');
            const data = await res.json();
            setMessages(data);
        } catch (err) {
            console.error('Error cargando conversación:', err);
        }
    };

    useEffect(() => {
        fetchMessages();
    }, [projectId]);

    const handleSend = async () => {
        if (!newMessage.trim()) return;
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_URL}/projects/${projectId}/conversation`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    message: newMessage.trim(),
                    type: 'MOREINFO_TEXT_RESPONSE_BIDDER', // 👈 necesario para evitar IllegalArgumentException
                }),
            });
            if (!res.ok) throw new Error('Error al enviar mensaje');
            setNewMessage('');
            await fetchMessages();
        } catch (err) {
            console.error('Error al enviar mensaje:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ mt: 2, mb: 3 }}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
                Mensajes del Proyecto
            </Typography>

            <Stack spacing={1} sx={{ maxHeight: 300, overflowY: 'auto', mb: 2 }}>
                {messages.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        Aún no hay mensajes
                    </Typography>
                ) : (
                    messages.map((msg, i) => (
                        <Paper
                            key={i}
                            sx={{
                                p: 1.5,
                                backgroundColor: msg.userId === currentUserId ? '#e1f5fe' : '#fff3e0',
                                alignSelf: msg.userId === currentUserId ? 'flex-end' : 'flex-start',
                                maxWidth: '80%',
                            }}
                        >
                            <Typography variant="caption" fontWeight="bold">
                                {msg.userId === currentUserId ? 'Tú' : 'Cliente'}
                            </Typography>
                            <Typography variant="body2">{msg.message}</Typography>
                        </Paper>
                    ))
                )}
            </Stack>

            <Stack direction="row" spacing={1}>
                <TextField
                    fullWidth
                    multiline
                    maxRows={3}
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Escribe un mensaje..."
                />
                <Button variant="contained" onClick={handleSend} disabled={loading || !newMessage.trim()}>
                    Enviar
                </Button>
            </Stack>
        </Box>
    );
};

export default ProjectConversation;
