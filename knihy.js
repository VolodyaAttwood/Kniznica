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
async function poziadavka(url, metoda = "GET", udaje) {
  const nastavenia = {
    method: metoda
  };

  if (udaje !== undefined) {
    nastavenia.headers = {
      "Content-Type": "application/json"
    };

    nastavenia.body = JSON.stringify(udaje);
  }

  const odpoved = await fetch(url, nastavenia);

  if (!odpoved.ok) {
    throw new Error(await odpoved.text());
  }

  return odpoved;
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
    hladat: prvok("hladatInput").value,
    zoradit: prvok("zoraditSelect").value,
    smer: prvok("smerSelect").value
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
if (riadky) {
  prvok("hladatInput").addEventListener("input", () => {
    nacitajKnihy();
  });

  prvok("zoraditSelect").addEventListener("change", () => {
    nacitajKnihy();
  });

  prvok("smerSelect").addEventListener("change", () => {
    nacitajKnihy();
  });

  prvok("resetFilterBtn").addEventListener("click", () => {
    prvok("hladatInput").value = "";
    prvok("zoraditSelect").value = "id";
    prvok("smerSelect").value = "ASC";

    nacitajKnihy();
  });

  nacitajKnihy();
}