// Copia o Ruffle (emulador de Flash) para dentro do app, para funcionar offline.
const fs = require("fs");
const src = "node_modules/@ruffle-rs/ruffle";
if (!fs.existsSync(src + "/ruffle.js")) { console.error("Ruffle não encontrado. Rode npm install."); process.exit(1); }
fs.rmSync("www/ruffle", { recursive: true, force: true });
fs.cpSync(src, "www/ruffle", { recursive: true });
console.log("Ruffle copiado para www/ruffle");
