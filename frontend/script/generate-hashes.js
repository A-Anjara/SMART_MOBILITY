const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SECRET = "mon-secret-de-test"; // côté serveur uniquement, jamais dans l'app
const dbPath = path.join(__dirname, "../db.json");
const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));

for (const v of db.vehicles) {
  v.hash = crypto.createHash("sha256").update(v.matricule + SECRET).digest("hex");
  console.log(v.matricule, "→", v.hash);
}

fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
console.log("db.json mis à jour");