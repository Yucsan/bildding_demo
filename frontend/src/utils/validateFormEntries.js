export const validateFormEntries = (forms, serviceOptionsMap) => {
  const errors = {};

  forms.forEach((form) => {
    const formErrors = {};

    // Validar cantidad
    const cantidad = parseFloat(form.config.cantidad);
    if (isNaN(cantidad) || cantidad <= 0) {
      formErrors.cantidad =
        "Por favor, indica una superficie válida (mayor que 0)";
    }

    // Validar respuestas por grupos
    const allOptions = serviceOptionsMap[form.id] || [];

    const expectedGroups = new Set(allOptions.map((opt) => opt.groupNumber));
    const answeredGroups = new Set(
      form.config.respuestas.map((r) => r.groupNumber)
    );

    expectedGroups.forEach((groupNumber) => {
      if (!answeredGroups.has(groupNumber)) {
        if (!formErrors.respuestas) formErrors.respuestas = [];
        formErrors.respuestas.push(`Falta responder el grupo ${groupNumber}`);
      }
    });

    if (Object.keys(formErrors).length > 0) {
      errors[form.id] = formErrors;
    }
  });

  return errors;
};

export const validatePostalCodeMatchesCity = async (
  postalCode,
  location,
  country
) => {
  if (!postalCode || !location || !country) return false;

  const countryCodeMap = {
    España: "ES",
    France: "FR",
    Germany: "DE",
    Italy: "IT",
  };
  const countryCode = countryCodeMap[country] || "ES";

  // Diccionario de equivalencias
  const synonymMap = {
    seville: "sevilla",
    cordoba: "córdoba",
    coruna: "a coruña",
    girona: "gerona",
    lleida: "lerida",
    ourense: "orense",
    // agrega más si lo necesitas
  };

  try {
    const response = await fetch(
      `https://secure.geonames.org/postalCodeLookupJSON?postalcode=${postalCode}&country=${countryCode}&username=bildding.es`
    );

    const data = await response.json();
    if (!data.postalcodes || data.postalcodes.length === 0) return false;

    const normalize = (str) =>
      str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

    let inputLoc = normalize(location);
    if (synonymMap[inputLoc]) inputLoc = normalize(synonymMap[inputLoc]);

    return data.postalcodes.some((entry) => {
      const place = normalize(entry.placeName);
      return place.includes(inputLoc) || inputLoc.includes(place);
    });
  } catch (err) {
    console.error("Error validating postal code:", err);
    return false;
  }
};
