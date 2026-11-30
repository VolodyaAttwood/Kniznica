const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const path = require("node:path");

const app = express();

app.use(express.json());

const db = mysql.createPool({
  host: "127.0.0.1",
  port: 3306,
  user: "root",
  password: "",
  database: "kniznica_db"
});

// Súbory, ktoré môže prehliadač načítať.
const webFiles = [
  "index.html",
  "knihy.html",
  "knihy.js",
  "table.html",
  "form.html",
  "topbar.html",
  "app.js",
  "style.css",
  "pouzivatelia.html",
  "pouzivatelia.js",
  "prihlasenie.html",
  "prihlasenie.js"
];

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

for (const file of webFiles) {
  app.get("/" + file, (req, res) => {
    res.sendFile(path.join(__dirname, file));
  });
}

// Kontrola údajov knihy.
function udajeKnihy(body) {
  const { nazov, autor, rok } = body || {};

  if (
    typeof nazov !== "string" ||
    typeof autor !== "string" ||
    !nazov.trim() ||
    !autor.trim() ||
    nazov.trim().length > 150 ||
    autor.trim().length > 120 ||
    !Number.isInteger(rok) ||
    rok < 1 ||
    rok > 9999
  ) {
    return null;
  }

  return [nazov.trim(), autor.trim(), rok];
}

function jeSuma(value) {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Math.abs(value) <= 99999.99 &&
    /^-?\d+(\.\d{1,2})?$/.test(String(value))
  );
}

app.param("id", (req, res, next, id) => {
  if (
    !/^\d+$/.test(id) ||
    Number(id) < 1 ||
    Number(id) > 2147483647
  ) {
    return res.status(400).send("Neplatné ID.");
  }

  next();
});

// KNIHY

app.get("/api/knihy", async (req, res) => {
  const hladat =
    typeof req.query.hladat === "string"
      ? req.query.hladat.trim()
      : "";

  const povoleneStlpce = [
    "id",
    "nazov",
    "autor",
    "rok",
    "cena"
  ];

  const stlpec = povoleneStlpce.includes(req.query.zoradit)
    ? req.query.zoradit
    : "id";

  const smer = req.query.smer === "DESC" ? "DESC" : "ASC";

  let sql = "SELECT * FROM knihy";
  const parametre = [];

  if (hladat) {
    sql += " WHERE nazov LIKE ? OR autor LIKE ?";
    parametre.push("%" + hladat + "%", "%" + hladat + "%");
  }

  sql += ` ORDER BY ${stlpec} ${smer}, id ASC`;

  const [knihy] = await db.execute(sql, parametre);
  res.json(knihy);
});

app.post("/api/knihy", async (req, res) => {
  const udaje = udajeKnihy(req.body);
  const cena = req.body?.cena;

  if (!udaje || !jeSuma(cena) || cena < 0) {
    return res.status(400).send("Neplatné údaje knihy.");
  }

  const [vysledok] = await db.execute(
    "INSERT INTO knihy (nazov, autor, rok, cena) VALUES (?, ?, ?, ?)",
    [...udaje, cena.toFixed(2)]
  );

  res.status(201).json({ id: vysledok.insertId });
});

app.put("/api/knihy/:id", async (req, res) => {
  const udaje = udajeKnihy(req.body);

  if (!udaje) {
    return res.status(400).send("Neplatné údaje knihy.");
  }

  const [vysledok] = await db.execute(
    "UPDATE knihy SET nazov = ?, autor = ?, rok = ? WHERE id = ?",
    [...udaje, req.params.id]
  );

  if (!vysledok.affectedRows) {
    return res.status(404).send("Kniha sa nenašla.");
  }

  res.send("Kniha upravená.");
});

app.patch("/api/knihy/:id/cena", async (req, res) => {
  const zmena = req.body?.zmena;

  if (!jeSuma(zmena) || zmena === 0) {
    return res.status(400).send("Neplatná zmena ceny.");
  }

  const suma = zmena.toFixed(2);

  const [vysledok] = await db.execute(
    `UPDATE knihy
     SET cena = cena + CAST(? AS DECIMAL(7,2))
     WHERE id = ?
       AND cena + CAST(? AS DECIMAL(7,2)) BETWEEN 0 AND 99999.99`,
    [suma, req.params.id, suma]
  );

  if (!vysledok.affectedRows) {
    const [knihy] = await db.execute(
      "SELECT id FROM knihy WHERE id = ?",
      [req.params.id]
    );

    if (!knihy.length) {
      return res.status(404).send("Kniha sa nenašla.");
    }

    return res.status(400).send("Výsledná cena je neplatná.");
  }

  res.send("Cena upravená.");
});

app.delete("/api/knihy/:id", async (req, res) => {
  const [vysledok] = await db.execute(
    "DELETE FROM knihy WHERE id = ?",
    [req.params.id]
  );

  if (!vysledok.affectedRows) {
    return res.status(404).send("Kniha sa nenašla.");
  }

  res.send("Kniha vymazaná.");
});

// POUŽÍVATELIA

app.get("/api/pouzivatelia", async (req, res) => {
  const [pouzivatelia] = await db.execute(
    "SELECT id, meno, email FROM pouzivatelia ORDER BY id ASC"
  );

  res.json(pouzivatelia);
});

app.post("/api/pouzivatelia", async (req, res) => {
  const { meno, email, heslo } = req.body || {};

  if (
    typeof meno !== "string" ||
    typeof email !== "string" ||
    typeof heslo !== "string"
  ) {
    return res.status(400).send("Vyplňte všetky údaje.");
  }

  const upraveneMeno = meno.trim();
  const upravenyEmail = email.trim().toLowerCase();

  if (
    !upraveneMeno ||
    upraveneMeno.length > 100 ||
    upravenyEmail.length > 150 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(upravenyEmail) ||
    heslo.length < 6 ||
    Buffer.byteLength(heslo, "utf8") > 72
  ) {
    return res.status(400).send(
      "Skontrolujte meno a e-mail. Heslo musí mať aspoň 6 znakov a najviac 72 bajtov."
    );
  }

  const hesloHash = await bcrypt.hash(heslo, 10);

  try {
    await db.execute(
      "INSERT INTO pouzivatelia (meno, email, heslo_hash) VALUES (?, ?, ?)",
      [upraveneMeno, upravenyEmail, hesloHash]
    );
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).send("Tento e-mail už existuje.");
    }

    throw error;
  }

  res.status(201).send("Používateľ bol zaregistrovaný.");
});

app.delete("/api/pouzivatelia/:id", async (req, res) => {
  const [vysledok] = await db.execute(
    "DELETE FROM pouzivatelia WHERE id = ?",
    [req.params.id]
  );

  if (!vysledok.affectedRows) {
    return res.status(404).send("Používateľ sa nenašiel.");
  }

  res.send("Používateľ bol vymazaný.");
});

// PRIHLÁSENIE

app.post("/api/prihlasenie", async (req, res) => {
  const { email, heslo } = req.body || {};

  if (
    typeof email !== "string" ||
    typeof heslo !== "string" ||
    !email.trim() ||
    !heslo ||
    Buffer.byteLength(heslo, "utf8") > 72
  ) {
    return res.status(400).json({
      sprava: "Zadajte platný e-mail aj heslo."
    });
  }

  const [pouzivatelia] = await db.execute(
    "SELECT id, meno, email, heslo_hash FROM pouzivatelia WHERE email = ?",
    [email.trim().toLowerCase()]
  );

  const pouzivatel = pouzivatelia[0];

  if (!pouzivatel) {
    return res.status(401).json({
      sprava: "Nesprávny e-mail alebo heslo."
    });
  }

  const zhoda = await bcrypt.compare(
    heslo,
    pouzivatel.heslo_hash
  );

  if (!zhoda) {
    return res.status(401).json({
      sprava: "Nesprávny e-mail alebo heslo."
    });
  }

  res.json({
    sprava: "Prihlásenie úspešné.",
    pouzivatel: {
      id: pouzivatel.id,
      meno: pouzivatel.meno,
      email: pouzivatel.email
    }
  });
});

// STRÁNKA 404 A CHYBY

app.use((req, res) => {
  res.status(404).sendFile(
    path.join(__dirname, "404.html")
  );
});

app.use((error, req, res, next) => {
  console.error(error.message);

  if (error.status === 400) {
    return res.status(400).send("Neplatná požiadavka.");
  }

  res.status(500).send(
    "Chyba servera. Skontrolujte databázu a terminál."
  );
});

app.listen(3000, "127.0.0.1", () => {
  console.log("http://localhost:3000");
});