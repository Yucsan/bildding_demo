import React, { useEffect, useState, useContext } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Divider,
} from '@mui/material';
import HideOnScroll from '../Toolbar';
import Footer from "../Footer";
import { AuthContext } from '../../context/AuthContext';
import { API_URL } from '../../config';
import { useTranslation } from "react-i18next";
import { validateDocumento, validateField } from '../../utils/validators';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';


const EditUserInfo = () => {
  const [userData, setUserData] = useState(null);
  const [editingField, setEditingField] = useState(null);
  const [errors, setErrors] = useState({});
  const [formValues, setFormValues] = useState({});
  const { auth } = useContext(AuthContext);
  const { t } = useTranslation();

  const [legalDocs, setLegalDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = React.useRef(null);

  const fetchUser = async () => {
    try {
      const response = await fetch(`${API_URL}/users/me`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      if (response.ok) {
        const data = await response.json();
        setUserData(data);
        setFormValues({
          name: data.name || '',
          surname: data.surname || '',
          phoneNumber: data.phoneNumber || '',
          address: data.address || '',
          postalCode: data.postalCode || '',
          city: data.city || '',
          country: data.country || '',
          location: data.location || '',
          companyName: data.companyName || '',
          tipoPersona: data.companyName ? 'empresa' : 'particular',
          nif: data.nif || '',
          role: data.role
        });
      }
    } catch (error) {
      console.error('Error al obtener el usuario', error);
    }
  };

  useEffect(() => {
    if (auth.token) {
      fetchUser();
    }
  }, [auth.token]);

  const handleEditClick = (field) => {
    setEditingField(field);
    setErrors({});
  };

  const handleCancelEdit = () => {
    if (editingField && userData) {
      setFormValues(prev => ({ ...prev, [editingField]: userData[editingField] }));
    }
    setEditingField(null);
  };

  const handleSave = async () => {
    const campo = editingField;
    const valor = formValues[campo];
    const tipo = formValues.tipoPersona;

    console.log('[DEBUG] campo:', campo);
    console.log('[DEBUG] formValues.nif valor ⟶', JSON.stringify(valor));
    console.log('[DEBUG] userData.nif       ⟶', JSON.stringify(userData.nif));
    console.log('[DEBUG] validateField      ⟶', validateField('nif', valor, tipo));


    if (campo === 'nif' && valor === userData.nif) {
      setErrors({});
      setEditingField(null);
      return;
    }

    // 1) VALIDACIÓN LOCAL DE FORMATO
    if (campo === "nif") {
      const errFormato = validateField("nif", valor, tipo);
      if (errFormato) {
        setErrors({ [campo]: errFormato });
        return; // formato inválido → salimos antes de llamar al servidor
      }
    } else {
      const errFormato = validateField(campo, valor, tipo);
      if (errFormato) {
        setErrors({ [campo]: errFormato });
        return;
      }
    }

    // 2) FORMATO OK → LLAMADA AL SERVIDOR
    try {
      const response = await fetch(`${API_URL}/users/me/edit`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ [campo]: valor, tipoPersona: tipo }),
      });

      if (response.ok) {
        setUserData(prev => ({ ...prev, [campo]: valor }));
        setEditingField(null);
        setErrors({});
        return;
      }

      // 3) MANEJO DEL 400: formato siempre pasó, aquí solo validaciones de servidor
      if (response.status === 400) {
        const payload = await response.json();
        const rawMsg = (payload.message || '').toLowerCase();

        let finalMsg = '';

        if (campo === 'nif') {
          // Duplicado
          if (rawMsg.includes('ya existe')) {
            finalMsg = 'El DNI/CIF ya existe'
          }
          // Si el backend devolviera otro mensaje que no sea duplicado
          else if (rawMsg) {
            finalMsg = payload.message;
          }
          // Fallback genérico
          else {
            finalMsg = t('form_error_dni');
          }
        } else {
          // Para otros campos: si hay payload.message, úsalo; si no, mensaje genérico
          finalMsg = payload.message || t('form_error_unknown');
        }

        setErrors(prev => ({ ...prev, [campo]: finalMsg }));
      }

    } catch (networkError) {
      console.error("Error de red al actualizar datos", networkError);
    }
  };

  if (!userData) return null;

  const FIELDS = [
    {
      labelKey: formValues.tipoPersona === 'particular'
        ? 'DNI'
        : 'CIF',
      field: 'nif'
    },
    { labelKey: 'editUserInfo.name', field: 'name' },
    { labelKey: 'editUserInfo.surname', field: 'surname' },
    { labelKey: 'editUserInfo.phoneNumber', field: 'phoneNumber' },
    { labelKey: 'editUserInfo.address', field: 'address' },
    { labelKey: 'editUserInfo.location', field: 'location' },
    { labelKey: 'editUserInfo.postalCode', field: 'postalCode' },
    { labelKey: 'editUserInfo.city', field: 'city' },
    { labelKey: 'editUserInfo.country', field: 'country' }
  ];

  function renderFieldBlock({ labelKey, field, type = 'text' }) {
    const errorMsg = errors[field];
    return (
      <Box sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Typography variant="subtitle1" fontWeight="bold">
            {t(labelKey)}
          </Typography>
          {editingField === field ? (
            <Typography
              variant="body2"
              onClick={handleCancelEdit}
              sx={{
                textDecoration: 'underline',
                cursor: 'pointer',
                color: 'text.primary',
                fontWeight: 500,
              }}
            >
              {t('editUserInfo_cancel')}
            </Typography>
          ) : (
            <Button
              variant="text"
              onClick={() => handleEditClick(field)}
              sx={{ textTransform: 'none' }}
            >
              {t('editUserInfo_edit')}
            </Button>
          )}
        </Box>

        {editingField === field ? (
          <>
            <TextField
              fullWidth
              value={formValues[field] ?? ''}
              onChange={(e) =>
                setFormValues(prev => ({
                  ...prev,
                  [field]: e.target.value
                }))
              }
              error={Boolean(errorMsg)}
              helperText={errorMsg || ''}
              type="text"
              sx={{ my: 2 }}
            />
            <Button
              variant="contained"
              size="small"
              sx={{
                mt: 1,
                px: 2,
                py: 0.5,
                fontSize: '0.85rem',
                borderRadius: 1.5,
                textTransform: 'none',
              }}
              onClick={handleSave}
            >
              Guardar
            </Button>
          </>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {formValues[field] || 'No proporcionado'}
          </Typography>
        )}
        <Divider sx={{ mt: 3 }} />
      </Box>
    );
  }

  return (
    <>
      <HideOnScroll hasBanner={false} />
      <Box sx={{ px: 4, py: 4, pt: 10, maxWidth: 700, mx: 'auto' }}>
        <Typography variant="h4" fontWeight="bold" sx={{ mb: 3 }}>
          {t('editUserInfo_title')}
        </Typography>

        {/* Apartado para BIDDER: Documentos legales */}
        {userData?.role === "BIDDER" && (
          <Box sx={{ py: 3 }}>
            <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
              Documentos legales (PDF)
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Sube aquí tu documento de autónomo, seguro de responsabilidad civil, etc.
            </Typography>
            <Button
              variant="outlined"
              startIcon={<CloudUploadIcon />}
              component="span"
              sx={{ mb: 2 }}
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              Subir PDF
            </Button>
            <input
              type="file"
              accept="application/pdf"
              ref={fileInputRef}
              style={{ display: "none" }}
            />
            {uploadError && (
              <Typography color="error" sx={{ mt: 1 }}>
                {uploadError}
              </Typography>
            )}
            <Box sx={{ mt: 2 }}>
              {legalDocs.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                  No has subido documentos legales aún.
                </Typography>
              )}
              {legalDocs.map((doc) => (
                <Box
                  key={doc.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mb: 1,
                    p: 1,
                    border: "1px solid #eee",
                    borderRadius: 1,
                  }}
                >
                  <InsertDriveFileIcon sx={{ mr: 1, color: "#1976d2" }} />
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ flex: 1, textDecoration: "underline", color: "#1976d2" }}
                  >
                    {doc.name || "Documento PDF"}
                  </a>
                  <Button
                    color="error"
                    size="small"
                    sx={{ ml: 2 }}
                  >
                    Eliminar
                  </Button>
                </Box>
              ))}
            </Box>
            <Divider sx={{ mt: 3 }} />
          </Box>
        )}

        {formValues.companyName && (
          <Box sx={{ py: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <Typography variant="subtitle1" fontWeight="bold">
                {('Nombre de la empresa')}
              </Typography>
              {editingField === 'companyName' ? (
                <Typography
                  variant="body2"
                  onClick={handleCancelEdit}
                  sx={{
                    textDecoration: 'underline',
                    cursor: 'pointer',
                    color: 'text.primary',
                    fontWeight: 500,
                  }}
                >
                  {t('editUserInfo_cancel')}
                </Typography>
              ) : (
                <Button
                  variant="text"
                  onClick={() => handleEditClick('companyName')}
                  sx={{ textTransform: 'none' }}
                >
                  {t('editUserInfo_edit')}
                </Button>
              )}
            </Box>

            {editingField === 'companyName' ? (
              <>
                <TextField
                  fullWidth
                  value={formValues.companyName ?? ''}
                  onChange={(e) =>
                    setFormValues((prev) => ({
                      ...prev,
                      companyName: e.target.value
                    }))
                  }
                  type="text"
                  sx={{ my: 2 }}
                />
                <Button
                  variant="contained"
                  size="small"
                  sx={{
                    mt: 1,
                    px: 2,
                    py: 0.5,
                    fontSize: '0.85rem',
                    borderRadius: 1.5,
                    textTransform: 'none',
                  }}
                  onClick={handleSave}
                >
                  {t('editUserInfo_save')}
                </Button>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {formValues.companyName || t('editUserInfo_notProvided')}
              </Typography>
            )}

            <Divider sx={{ mt: 3 }} />
          </Box>
        )}

        {FIELDS.map(item => renderFieldBlock(item))}
      </Box>
      <Footer />
    </>
  );
};

export default EditUserInfo;
