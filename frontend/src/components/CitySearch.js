import React, { useState } from "react";
import { Box, TextField, InputAdornment, Button, List, ListItem, ListItemText, CircularProgress } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

const CitySearch = () => {
  const [query, setQuery] = useState("");
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCities = async (query) => {
    if (!query) {
      setCities([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
	  const response = await fetch(`http://api.geonames.org/searchJSON?name_startsWith=${query}&maxRows=10&username=josecgegmail.com`);
	  const data = await response.json();

	  if (data.geonames && data.geonames.length > 0) {
	          setCities(data.geonames.map(item => item.name));
	        } else {
	          setCities([]);
	        }
    } catch (err) {
      setError("Error al obtener las ciudades");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setQuery(e.target.value);
    fetchCities(e.target.value);
  };

  return (
    <Box sx={{
      maxWidth: '600px',
      width: '100%',
      mx: 'auto',
      bgcolor: 'white',
      borderRadius: 2,
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      overflow: 'hidden',
    }}>
      <TextField
        fullWidth
        placeholder="Buscar por ciudad..."
        value={query}
        onChange={handleChange}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <Button
                variant="contained"
                sx={{
                  bgcolor: 'primary.main',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                  minWidth: 0,
                  width: 40,
                  height: 40,
                  p: 0,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <SearchIcon sx={{ color: 'white' }} />
              </Button>
            </InputAdornment>

          ),
          sx: {
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            py: 0.5,
            px: 2,
          }
        }}
      />
      {loading && <CircularProgress sx={{ display: 'block', margin: '10px auto' }} />}
      {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
      {cities.length > 0 && (
        <List>
          {cities.map((city, index) => (
            <ListItem key={index}>
              <ListItemText primary={city} />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};

export default CitySearch;
