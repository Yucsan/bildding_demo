const fs = require("fs");
const axios = require("axios");
require("dotenv").config();

const API_KEY = process.env.DEEPL_API_KEY;
const esJson = JSON.parse(fs.readFileSync("./src/language/es.json", "utf8"));

// Si existe en.json, lo carga. Si no existe, usa objeto vacío.
let enJson = {};
try {
  enJson = JSON.parse(fs.readFileSync("./src/language/en.json", "utf8"));
} catch (e) {
  console.log("🔔 No se encontró en.json, se creará uno nuevo.");
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function translateText(text) {
  const res = await axios.post(
    "https://api-free.deepl.com/v2/translate",
    new URLSearchParams({
      auth_key: API_KEY,
      text,
      source_lang: "ES",
      target_lang: "EN",
    }).toString(),
    {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    }
  );
  return res.data.translations[0].text;
}

(async () => {
  const keys = Object.keys(esJson);

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const esValue = esJson[key];
    const enValue = enJson[key];

    // Solo traduce si la clave no existe o está vacía en en.json
    if (!enValue || enValue.trim() === "") {
      try {
        const translated = await translateText(esValue);
        enJson[key] = translated;
        console.log(`✅ ${key} → ${translated}`);
      } catch (err) {
        console.error(`❌ Error with key "${key}": ${err.response?.status || ""} ${err.message}`);
      }
      await delay(1100); // Evitar error 429
    } else {
      console.log(`⏩ ${key} ya existe, se mantiene.`);
    }
  }

  fs.writeFileSync("./src/language/en.json", JSON.stringify(enJson, null, 2));
  console.log("✅ Traducción terminada. Archivo en.json actualizado.");
})();
