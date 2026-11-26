import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { API_URL } from "../../config";


import {
  Box,
  Card,
  CardContent,
  Typography,
  Rating,
  useTheme,
} from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "../../assets/css/swiperReview.css";

const ReviewSlider = () => {
  const { t } = useTranslation();
  const [reviews, setReviews] = useState([]);
  const [expandedIndex, setExpandedIndex] = useState(null);
  const theme = useTheme();

  useEffect(() => {
    fetch(`${API_URL}/platform/reviews?limit=10`)
      .then(async (res) => {
        if (!res.ok) {
          const errorText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errorText}`);
        }
        return res.json();
      })
      .then((data) => setReviews(data))
      .catch((error) => console.error("Error al cargar reviews:", error));
  }, []);
  

  const getShortText = (text, limit = 150) => {
    if (text.length <= limit) return text;
    return text.slice(0, limit) + "...";
  };

  return (
    <Box sx={{ width: "100%", maxWidth: "800px", mx: "auto", mt: 4, mb: 6 }}>
      <Swiper
        modules={[Navigation, Autoplay]}
        navigation
        autoplay={{
          delay: 10000,
          disableOnInteraction: false,
        }}
        spaceBetween={30}
        slidesPerView={1}
        style={{ paddingBottom: "40px" }}
      >
        {reviews.map((review, index) => (
          <SwiperSlide key={index}>
            <Card
              sx={{
                p: 3,
                borderRadius: 2,
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                background: "linear-gradient(145deg, #ffffff, #f5f5f5)",
                minHeight: { xs: 320, sm: 340, md: 360 },
                display: "flex",
                flexDirection: "column",
              }}
            >
              <CardContent
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  flexGrow: 1,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    color: theme.palette.primary.main,
                    fontWeight: "bold",
                    mb: 0.5,
                  }}
                >
                  {t("review_hiredService")}
                </Typography>

                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: "bold",
                    color: theme.palette.text.primary,
                    mb: 1,
                  }}
                >
                  - {review.name || review.username}
                </Typography>

                <Rating value={review.score} readOnly sx={{ mb: 2 }} />

                <Box
                  sx={{
                    flexGrow: 1,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    maxHeight: 150,
                    overflow: "hidden",
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      fontStyle: "italic",
                      mx: "auto",
                      maxWidth: "80%",
                      color: theme.palette.text.secondary,
                    }}
                  >
                    "
                    {expandedIndex === index
                      ? review.message
                      : getShortText(review.message)}
                    "
                  </Typography>
                </Box>

                {review.message.length > 150 && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: theme.palette.primary.main,
                      cursor: "pointer",
                      textDecoration: "underline",
                      mt: 1,
                    }}
                    onClick={() =>
                      setExpandedIndex(expandedIndex === index ? null : index)
                    }
                  >
                    {expandedIndex === index ? t("review_readLess") : t("review_readMore")}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};

export default ReviewSlider;
