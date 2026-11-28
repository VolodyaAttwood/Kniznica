const api = "/api/knihy";
const prvok = id => document.getElementById(id);
const formular = prvok("formular");
const riadky = prvok("riadky");
const cena = prvok("cena");
const formatCeny = new Intl.NumberFormat("sk-SK", {
  minimumFractionDigits: 2, maximumFractionDigits: 2
});
let upravovaneId = null;
let prebiehaUlozenie = false;
let cisloNacitania = 0;

function oznam(text, chyba = false) {
  const sprava = prvok("sprava");
  sprava.textContent = text;
  sprava.classList.toggle("chyba", chyba);
}

// Údaje sú uložené v prehliadači.
const kluc = "cvicenie-kniznica";
const ukazkoveKnihy = [
  {
    "id": 1,
    "nazov": "Hobit",
    "autor": "J. R. R. Tolkien",
    "rok": 1937,
    "cena": 12.5
  },
  {
    "id": 2,
    "nazov": "1984",
    "autor": "George Orwell",
    "rok": 1949,
    "cena": 9.9
  },
  {
    "id": 3,
    "nazov": "Duna",
    "autor": "Frank Herbert",
    "rok": 1965,
    "cena": 18.0
  },
  {
    "id": 4,
    "nazov": "Malý princ",
    "autor": "Antoine de Saint-Exupéry",
    "rok": 1943,
    "cena": 8.9
  },
  {
    "id": 5,
    "nazov": "Farma zvierat",
    "autor": "George Orwell",
    "rok": 1945,
    "cena": 7.5
  },
  {
    "id": 6,
    "nazov": "451 stupňov Fahrenheita",
    "autor": "Ray Bradbury",
    "rok": 1953,
    "cena": 10.9
  },
  {
    "id": 7,
    "nazov": "Frankenstein",
    "autor": "Mary Shelley",
    "rok": 1818,
    "cena": 9.5
  },
  {
    "id": 8,
    "nazov": "Dracula",
    "autor": "Bram Stoker",
    "rok": 1897,
    "cena": 11.9
  },
  {
    "id": 9,
    "nazov": "Pýcha a predsudok",
    "autor": "Jane Austen",
    "rok": 1813,
    "cena": 12.9
  },
  {
    "id": 10,
    "nazov": "Proces",
    "autor": "Franz Kafka",
    "rok": 1925,
    "cena": 9.9
  },
  {
    "id": 11,
    "nazov": "Cudzinec",
    "autor": "Albert Camus",
    "rok": 1942,
    "cena": 8.5
  },
  {
    "id": 12,
    "nazov": "Veľký Gatsby",
    "autor": "F. Scott Fitzgerald",
    "rok": 1925,
    "cena": 10.5
  },
  {
    "id": 13,
    "nazov": "O myšiach a ľuďoch",
    "autor": "John Steinbeck",
    "rok": 1937,
    "cena": 8.0
  }
];

async function poziadavka(url, metoda = "GET", udaje) {
  const adresa = new URL(url, "http://localhost");
  const knihy = JSON.parse(localStorage.getItem(kluc) ?? JSON.stringify(ukazkoveKnihy));
  if (metoda === "GET") {
    const parametre = adresa.searchParams;
    const vyraz = (parametre.get("hladat") ?? "").trim().toLocaleLowerCase("sk");
    const stlpec = parametre.get("zoradit") ?? "id";
    const smer = parametre.get("smer") === "DESC" ? -1 : 1;
    const vysledky = knihy.filter(kniha => [kniha.nazov, kniha.autor]
      .some(text => text.toLocaleLowerCase("sk").includes(vyraz)));
    vysledky.sort((a, b) => {
      const rozdiel = typeof a[stlpec] === "number"
        ? a[stlpec] - b[stlpec]
        : a[stlpec].localeCompare(b[stlpec], "sk");
      return smer * rozdiel || a.id - b.id;
    });
    return { json: async () => vysledky };
  }

  if (metoda === "POST" || metoda === "PUT") {
    if (!udaje.nazov || !udaje.autor) throw new Error("Vyplňte názov aj autora.");
  }
  if (metoda === "POST") {
    const id = Math.max(0, ...knihy.map(kniha => kniha.id)) + 1;
    knihy.push({ id, ...udaje });
  } else {
    const id = Number(adresa.pathname.split("/")[3]);
    const index = knihy.findIndex(kniha => kniha.id === id);
    if (index < 0) throw new Error("Kniha sa nenašla.");
    if (metoda === "DELETE") knihy.splice(index, 1);
    if (metoda === "PUT") Object.assign(knihy[index], udaje);
    if (metoda === "PATCH") {
      const centy = Math.round(knihy[index].cena * 100) + Math.round(udaje.zmena * 100);
      if (centy < 0 || centy > 9999999) throw new Error("Výsledná cena musí byť od 0 do 99 999,99 €.");
      knihy[index].cena = centy / 100;
    }
  }
  localStorage.setItem(kluc, JSON.stringify(knihy));
}

function pridajTlacidlo(rodic, text, akcia) {
  const tlacidlo = document.createElement("button");
  tlacidlo.type = "button";
  tlacidlo.textContent = text;
  tlacidlo.addEventListener("click", akcia);
  rodic.append(tlacidlo);
}

function zobrazKnihy(knihy) {
  riadky.replaceChildren();
  prvok("pocet").textContent = `(${knihy.length})`;
  if (!knihy.length) {
    const bunka = riadky.insertRow().insertCell();
    bunka.colSpan = formular ? 6 : 5;
    bunka.textContent = "Nenašli sa žiadne knihy.";
    return;
  }

  for (const kniha of knihy) {
    const riadok = riadky.insertRow();
    for (const hodnota of [kniha.id, kniha.nazov, kniha.autor, kniha.rok, formatCeny.format(kniha.cena)]) {
      riadok.insertCell().textContent = hodnota;
    }
    if (!formular) continue;
    const akcie = document.createElement("div");
    akcie.className = "actions";
    const url = `${api}/${kniha.id}`;
    pridajTlacidlo(akcie, "Upraviť", () => {
      if (!prebiehaUlozenie) nastavFormular(kniha);
    });
    pridajTlacidlo(akcie, "+5 €", () => uloz(`${url}/cena`, "PATCH", { zmena: 5 }, "Cena zvýšená o 5 €."));
    pridajTlacidlo(akcie, "−2 €", () => uloz(`${url}/cena`, "PATCH", { zmena: -2 }, "Cena znížená o 2 €."));
    pridajTlacidlo(akcie, "Vymazať", () => {
      if (!prebiehaUlozenie && confirm(`Vymazať knihu „${kniha.nazov}“?`)) {
        uloz(url, "DELETE", undefined, "Kniha vymazaná.", () => {
          if (upravovaneId === kniha.id) nastavFormular();
        });
      }
    });
    riadok.insertCell().append(akcie);
  }
}

async function nacitajKnihy(sprava = "") {
  if (!riadky) {
    oznam(sprava);
    return;
  }
  const aktualneNacitanie = ++cisloNacitania;
  const parametre = new URLSearchParams({
    hladat: prvok("hladat").value,
    zoradit: prvok("zoradit").value,
    smer: prvok("smer").value
  });
  try {
    const odpoved = await poziadavka(`${api}?${parametre}`);
    const knihy = await odpoved.json();
    if (aktualneNacitanie === cisloNacitania) {
      zobrazKnihy(knihy);
      oznam(sprava);
    }
  } catch (error) {
    if (aktualneNacitanie === cisloNacitania) oznam(error.message, true);
  }
}

function nastavFormular(kniha) {
  formular.reset();
  upravovaneId = kniha?.id ?? null;
  prvok("poleCeny").hidden = Boolean(kniha);
  cena.disabled = Boolean(kniha);
  prvok("zrusit").hidden = !kniha;
  prvok("nadpisFormulara").textContent = kniha ? "Upraviť knihu" : "Pridať knihu";
  prvok("ulozit").textContent = kniha ? "Uložiť zmeny" : "Pridať knihu";
  if (kniha) {
    prvok("nazov").value = kniha.nazov;
    prvok("autor").value = kniha.autor;
    prvok("rok").value = kniha.rok;
    prvok("nazov").focus();
  }
}

async function uloz(url, metoda, udaje, sprava, poUlozeni) {
  if (prebiehaUlozenie) return;
  prebiehaUlozenie = true;
  prvok("ulozit").disabled = true;
  prvok("zrusit").disabled = true;
  try {
    await poziadavka(url, metoda, udaje);
    poUlozeni?.();
    await nacitajKnihy(sprava);
  } catch (error) {
    oznam(error.message, true);
  } finally {
    prebiehaUlozenie = false;
    prvok("ulozit").disabled = false;
    prvok("zrusit").disabled = false;
  }
}

formular?.addEventListener("submit", event => {
  event.preventDefault();
  const udaje = {
    nazov: prvok("nazov").value.trim(),
    autor: prvok("autor").value.trim(),
    rok: prvok("rok").valueAsNumber
  };
  if (upravovaneId === null) {
    udaje.cena = cena.valueAsNumber;
    uloz(api, "POST", udaje, "Kniha pridaná.", nastavFormular);
  } else {
    uloz(`${api}/${upravovaneId}`, "PUT", udaje, "Kniha upravená.", nastavFormular);
  }
});
prvok("zrusit")?.addEventListener("click", () => nastavFormular());
prvok("filtre")?.addEventListener("submit", event => {
  event.preventDefault();
  nacitajKnihy();
});
if (riadky) nacitajKnihy();
