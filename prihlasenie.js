const prihlasenieForm =
  document.getElementById("prihlasenieForm");

const prihlasenieSprava =
  document.getElementById("prihlasenieSprava");

const klucPrihlasenia = "prihlasenyPouzivatel";

function zobrazStavPrihlasenia() {
  const ulozeny = sessionStorage.getItem(klucPrihlasenia);

  prihlasenieSprava.replaceChildren();

  if (!ulozeny) return;

  let pouzivatel;

  try {
    pouzivatel = JSON.parse(ulozeny);
  } catch {
    sessionStorage.removeItem(klucPrihlasenia);
    return;
  }

  const info = document.createElement("span");

  info.textContent =
    `Prihlásený používateľ: ${pouzivatel.meno} (${pouzivatel.email}) `;

  const odhlasitBtn = document.createElement("button");

  odhlasitBtn.type = "button";
  odhlasitBtn.textContent = "Odhlásiť sa";

  odhlasitBtn.addEventListener("click", () => {
    sessionStorage.removeItem(klucPrihlasenia);

    prihlasenieSprava.textContent =
      "Boli ste odhlásený.";
  });

  prihlasenieSprava.append(info, odhlasitBtn);
}

prihlasenieForm.addEventListener("submit", async event => {
  event.preventDefault();

  const tlacidlo =
    prihlasenieForm.querySelector('button[type="submit"]');

  tlacidlo.disabled = true;

  const udaje = {
    email: document.getElementById("email").value.trim(),
    heslo: document.getElementById("heslo").value
  };

  try {
    const odpoved = await fetch("/api/prihlasenie", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(udaje)
    });

    const text = await odpoved.text();

    let data;

    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(
        text || "Server nevrátil platnú odpoveď."
      );
    }

    if (!odpoved.ok) {
      throw new Error(data.sprava);
    }

    sessionStorage.setItem(
      klucPrihlasenia,
      JSON.stringify(data.pouzivatel)
    );

    prihlasenieForm.reset();
    zobrazStavPrihlasenia();
  } catch (error) {
    prihlasenieSprava.textContent = error.message;
  } finally {
    tlacidlo.disabled = false;
  }
});

zobrazStavPrihlasenia();