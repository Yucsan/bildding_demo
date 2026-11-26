import React, { useState, useEffect, useContext } from 'react';
import {
  Box,
  Container,
  Typography,
  Avatar,
  Grid,
  Button,
  Paper,
  TextField,
  Rating,
} from '@mui/material';
import HideOnScroll from '../Toolbar';
import Footer from '../Footer';
import { AuthContext } from '../../context/AuthContext';
import { API_URL } from '../../config';

const ReviewPage = () => {
  const { auth } = useContext(AuthContext);
  const [userInfo, setUserInfo] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState('');

  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(3);
  const [reviewId, setReviewId] = useState(null);

  const HDR = React.useMemo(
    () => ({ Authorization: `Bearer ${auth.token}` }),
    [auth.token]
  );

  useEffect(() => {
    if (!auth.token) return;

    const fetchUserData = async () => {
      const res = await fetch(`${API_URL}/users/me`, { headers: HDR });
      if (res.ok) setUserInfo(await res.json());
    };

    const fetchUserImages = async () => {
      const res = await fetch(`${API_URL}/images/me`, { headers: HDR });
      if (res.ok) {
        const imgs = await res.json();
        setAvatarUrl(imgs.find(i => i.type === 'PROFILE')?.imageUrl || '');
      }
    };

    const fetchReview = async () => {
      const res = await fetch(`${API_URL}/platform/reviews?limit=1`, { headers: HDR });
      if (res.ok) {
        const reviews = await res.json();
        if (reviews.length > 0) {
          setReviewId(reviews[0].id);
          setComment(reviews[0].message);
          setRating(reviews[0].score);
        }
      }
    };

    fetchUserData();
    fetchUserImages();
    fetchReview();
  }, [auth.token, HDR]);

  const handleSaveReview = async () => {
    const payload = {
      message: comment,
      score: rating,
    };

    const url = reviewId
      ? `${API_URL}/platform/reviews`
      : `${API_URL}/platform/reviews`;
    const method = reviewId ? 'PUT' : 'POST';

    const body = reviewId ? { ...payload, idReview: reviewId } : { ...payload, userId: userInfo.id };

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', ...HDR },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      alert('Comentario guardado correctamente');
    } else {
      alert('Hubo un error al guardar el comentario');
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#FFFFFF' }}>
      <HideOnScroll hasBanner={false} />

      <Box sx={{ pt: '109px', flex: 1, width: '100%' }}>
        <Container maxWidth="md">
          <Typography variant="h5" component="h1" fontWeight="bold" sx={{ mb: 4, color: 'secondary.main' }}>
            Deja tu Reseña
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper elevation={0} sx={{ bgcolor: '#f1f3f5', borderRadius: 2, p: 3, textAlign: 'center' }}>
                <Avatar
                  src={avatarUrl || ''}
                  alt={userInfo?.name || ''}
                  sx={{ width: 120, height: 120, mb: 2, border: '4px solid white', mx: 'auto' }}
                />
                <Typography variant="h6" fontWeight="bold">
                  {userInfo?.name || 'Cargando...'}
                </Typography>
              </Paper>
            </Grid>

            <Grid item xs={12} md={8}>
              <Paper elevation={0} sx={{ bgcolor: '#f9f9f9', borderRadius: 2, p: 3 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                  ¡Cuéntanos tu experiencia!
                </Typography>
                <TextField
                  fullWidth
                  multiline
                  minRows={5}
                  placeholder="Escribe tu comentario aquí..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  sx={{ mb: 3 }}
                />

                <Typography variant="subtitle1" sx={{ mb: 1 }}>Puntúa nuestra plataforma:</Typography>
                <Rating
                  name="platform-rating"
                  value={rating}
                  onChange={(e, newValue) => setRating(newValue)}
                />

                <Box sx={{ mt: 4 }}>
                  <Button variant="contained" color="primary" onClick={handleSaveReview}>
                    Guardar Comentario
                  </Button>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Footer />
    </Box>
  );
};

export default ReviewPage;
