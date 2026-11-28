const express = require("express");
const mysql = require("mysql2/promise");
const path = require("node:path");

const app = express();
const db = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: "kniznica_db"
});

app.use(express.json());
// Povolené sú iba súbory používateľského rozhrania.
const web = express.static(__dirname);
app.use((req, res, next) => {
  const subor = req.path;
  if (subor === "/" ||
      (/^\/[\w-]+\.(html|css|js|png|jpe?g|svg|webp|ico)$/i.test(subor) &&
       subor.toLowerCase() !== "/server.js")) {
    return web(req, res, next);
  }
  next();
});

app.get("/api/knihy", async (req, res) => {
  const { hladat, zoradit, smer } = req.query;
  const vyraz = typeof hladat === "string" ? hladat.trim() : "";
  const stlpce = ["id", "nazov", "autor", "rok", "cena"];
  const stlpec = stlpce.includes(zoradit) ? zoradit : "id";
  const poradie = smer === "DESC" ? "DESC" : "ASC";

  let sql = "SELECT id, nazov, autor, rok, cena FROM knihy";
  const parametre = [];
  if (vyraz) {
    sql += " WHERE nazov LIKE ? OR autor LIKE ?";
    parametre.push(`%${vyraz}%`, `%${vyraz}%`);
  }
  sql += ` ORDER BY ${stlpec} ${poradie}, id ASC`;

  const [knihy] = await db.execute(sql, parametre);
  res.json(knihy);
});

function udajeKnihy(body) {
  const { nazov, autor, rok } = body || {};
  if (typeof nazov !== "string" || typeof autor !== "string" ||
      !nazov.trim() || !autor.trim() || nazov.trim().length > 150 ||
      autor.trim().length > 120 || !Number.isInteger(rok) || rok < 1 || rok > 9999) {
    return null;
  }
  return [nazov.trim(), autor.trim(), rok];
}

function jeSuma(hodnota) {
  return typeof hodnota === "number" && Number.isFinite(hodnota) &&
    Math.abs(hodnota) <= 99999.99 && /^-?\d+(\.\d{1,2})?$/.test(String(hodnota));
}

app.param("id", (req, res, next, id) => {
  if (!/^\d+$/.test(id) || Number(id) < 1 || Number(id) > 2147483647) {
    return res.status(400).send("Neplatné ID knihy.");
  }
  next();
});

app.post("/api/knihy", async (req, res) => {
  const udaje = udajeKnihy(req.body);
  const cena = req.body?.cena;
  if (!udaje || !jeSuma(cena) || cena < 0) {
    return res.status(400).send("Neplatné údaje alebo cena.");
  }
  const [vysledok] = await db.execute(
    "INSERT INTO knihy (nazov, autor, rok, cena) VALUES (?, ?, ?, ?)",
    [...udaje, cena.toFixed(2)]
  );
  res.status(201).json({ id: vysledok.insertId });
});

app.put("/api/knihy/:id", async (req, res) => {
  const udaje = udajeKnihy(req.body);
  if (!udaje) return res.status(400).send("Neplatné údaje.");
  const [vysledok] = await db.execute(
    "UPDATE knihy SET nazov = ?, autor = ?, rok = ? WHERE id = ?",
    [...udaje, req.params.id]
  );
  if (!vysledok.affectedRows) return res.status(404).send("Kniha sa nenašla.");
  res.send("Kniha upravená.");
});

app.patch("/api/knihy/:id/cena", async (req, res) => {
  const zmena = req.body?.zmena;
  if (!jeSuma(zmena) || zmena === 0) return res.status(400).send("Neplatná zmena ceny.");
  const suma = zmena.toFixed(2);
  const [vysledok] = await db.execute(
    `UPDATE knihy SET cena = cena + CAST(? AS DECIMAL(7,2))
     WHERE id = ? AND cena + CAST(? AS DECIMAL(7,2)) BETWEEN 0 AND 99999.99`,
    [suma, req.params.id, suma]
  );
  if (!vysledok.affectedRows) {
    const [riadky] = await db.execute("SELECT id FROM knihy WHERE id = ?", [req.params.id]);
    if (!riadky.length) return res.status(404).send("Kniha sa nenašla.");
    return res.status(400).send("Výsledná cena musí byť od 0 do 99 999,99 €.");
  }
  res.send("Cena upravená.");
});

app.delete("/api/knihy/:id", async (req, res) => {
  const [vysledok] = await db.execute("DELETE FROM knihy WHERE id = ?", [req.params.id]);
  if (!vysledok.affectedRows) return res.status(404).send("Kniha sa nenašla.");
  res.send("Kniha vymazaná.");
});

app.use((req, res) => res.status(404).sendFile(path.join(__dirname, "404.html")));

app.use((error, req, res, next) => {
  if (error.status === 400) return res.status(400).send("Neplatná požiadavka.");
  console.error(error.message);
  res.status(500).send("Chyba servera. Skontrolujte pripojenie k databáze.");
});

app.listen(3000, "127.0.0.1", () => console.log("http://localhost:3000"));
