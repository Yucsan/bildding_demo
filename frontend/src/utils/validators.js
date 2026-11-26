// src/utils/validators.js

// — Expresiones básicas —
const nifRegex = /^[XYZ]?\d{7,8}[A-Z]$|^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/;
const emailRegex = /^[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*@[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)*(?:\.(com|net|org|edu|es))$/;
const phoneRegex = /^[0-9]{9}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
export const emailBioRegex = /(?:arroba|gmail|hotmail|outlook|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.(?:com|net|org|edu|es)|\b[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:com|net|org|edu|es)\b)/i;

// — Validadores atómicos —
export const isValidEmail = email => emailRegex.test(email);
export const isValidPassword = pwd => passwordRegex.test(pwd);
export const isValidPhone = phone => phoneRegex.test(phone);
export const isValidNif = nif => nifRegex.test(nif.toUpperCase());

export const isValidDni = dni => {
  if (typeof dni !== 'string') return false;
  const up = dni.trim().toUpperCase();
  if (!/^[0-9]{8}[A-Z]$/.test(up)) return false;
  const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
  const num = parseInt(up.slice(0, 8), 10);
  return letras[num % 23] === up[8];
};

export const isValidCif = cif => {
  if (typeof cif !== 'string') return false;
  const up = cif.trim().toUpperCase();
  const m = up.match(/^([A-Z])(\d{7})([0-9A-Z])$/);
  if (!m) return false;
  const [, letter, body, control] = m;

  let sumP = 0, sumI = 0;
  for (let i = 1; i < body.length; i += 2) sumP += +body[i];
  for (let i = 0; i < body.length; i += 2) {
    const d = +body[i] * 2;
    sumI += Math.floor(d / 10) + (d % 10);
  }
  const total = sumP + sumI;
  const unidad = total % 10;
  const digit = unidad === 0 ? 0 : 10 - unidad;
  const mapLet = ['J', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  const numOnly = ['A', 'B', 'E', 'H'];
  const letOnly = ['P', 'Q', 'R', 'S', 'W', 'N'];

  if (numOnly.includes(letter)) return `${digit}` === control;
  if (letOnly.includes(letter)) return mapLet[digit] === control;
  return (`${digit}` === control) || (mapLet[digit] === control);
};

// — Valida NIF / DNI según tipo de persona —
export const validateDocumento = (value = '', tipoPersona, allowMixed = false) => {
  const v = value.trim().toUpperCase();
  if (!v) return 'Campo obligatorio';

  // Autónomo: siempre DNI
  if (tipoPersona === 'autonomo') {
    return isValidDni(v)
      ? ''
      : 'DNI no válido, debe tener 8 dígitos y una letra (ej. 12345678Z)';
  }

  // Empresa: si permites mixed (CLIENT), aplicas branch; si no, solo CIF
  if (allowMixed) {
    const first = v.charAt(0);
    if (/[A-Z]/.test(first)) {
      // letra → cif/nif
      return (isValidCif(v) || isValidNif(v))
        ? ''
        : 'CIF no válido, debe tener letra + 8 dígitos (ej. A12345678)';
    } else {
      // dígito → dni
      return isValidDni(v)
        ? ''
        : 'DNI no válido, debe tener 8 dígitos y una letra (ej. 12345678Z)';
    }
  } else {
    // solo cif
    return isValidCif(v)
      ? ''
      : 'CIF no válido, debe tener letra + 8 dígitos (ej. A12345678)';
  }
};



// — Validación genérica de campo */
export function validateField(name, value, tipoPersona) {
  switch (name) {
    case 'nif':
      return validateDocumento(value, tipoPersona);
    case 'companyName':
    case 'name':
    case 'surname':
    case 'address':
    case 'location':
    case 'postalCode':
    case 'city':
    case 'country':
      return value.trim() ? '' : 'Campo obligatorio';
    case 'email':
      if (!value.trim()) return 'Campo obligatorio';
      return isValidEmail(value) ? '' : 'Email no válido';
    case 'phoneNumber':
      if (!value.trim()) return 'Campo obligatorio';
      return isValidPhone(value) ? '' : 'Teléfono no válido';
    case 'password':
      if (!value.trim()) return 'Campo obligatorio';
      return isValidPassword(value)
        ? '' : 'La contraseña debe tener 8 caracteres, mayúsculas, números y símbolo';
    default:
      return '';
  }
}
