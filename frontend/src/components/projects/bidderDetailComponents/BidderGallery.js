// BidderGallery.js
import React from 'react';
import { Box } from '@mui/material';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const BidderGallery = ({ photos }) => {
  return (
    <Box sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        spaceBetween={10}
        slidesPerView={1}
        style={{ height: '100%' }}
      >
        {photos.map((src, i) => (
          <SwiperSlide key={i}>
            <Box
              component="img"
              src={src}
              alt={`slide-${i}`}
              sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </Box>
  );
};

export default BidderGallery;
