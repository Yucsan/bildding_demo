import React, { useEffect, useState } from 'react';
import {
  BottomNavigation,
  BottomNavigationAction,
  Paper,
} from '@mui/material';
import {
  HandymanOutlined,
  Info as AboutIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from "react-i18next";


const routeValue = (pathname) => {
  if (pathname.startsWith('/services')) return 'services';
  if (pathname.startsWith('/about'))    return 'about';
  return '';                           
};

export default function BottomNav() {
  const navigate   = useNavigate();
  const location   = useLocation();

  const [value, setValue] = useState(routeValue(location.pathname));
  const { t } = useTranslation();

  useEffect(() => {
    setValue(routeValue(location.pathname));
  }, [location.pathname]);

  const handleChange = (_, newValue) => {
    setValue(newValue);
    if (newValue === 'services') navigate('/services');
    if (newValue === 'about')    navigate('/about');
  };

  return (
    <Paper
      elevation={3}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        display: { xs: 'flex', sm: 'none' },
        zIndex: 1301,
      }}
    >
      <BottomNavigation
        value={value}
        onChange={handleChange}
        showLabels
        sx={{ width: '100%' }}
      >
        <BottomNavigationAction
          value="services"
          label={t('bottomNav_services')}
          icon={<HandymanOutlined />}
        />
        <BottomNavigationAction
          value="about"
          label={t('bottomNav_about')}
          icon={<AboutIcon />}
        />
      </BottomNavigation>
    </Paper>
  );
}
