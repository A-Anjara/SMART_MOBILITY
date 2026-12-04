const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

const db = JSON.parse(fs.readFileSync(path.join(__dirname, "../db.json"), "utf8"));
const outDir = path.join(__dirname, "../qr-codes");
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  for (const v of db.vehicles) {
    const file = path.join(outDir, `${v.matricule}.png`);
    await QRCode.toFile(file, v.hash, { width: 500, margin: 2, errorCorrectionLevel: "M" });
    console.log("✔", v.matricule, "→", file);
  }
})();