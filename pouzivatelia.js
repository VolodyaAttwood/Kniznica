const registraciaForm =
  document.getElementById("registraciaForm");

const registraciaSprava =
  document.getElementById("registraciaSprava");

const zoznamSprava =
  document.getElementById("zoznamSprava");

const pouzivateliaBody =
  document.getElementById("pouzivateliaBody");

async function nacitajPouzivatelov() {
  zoznamSprava.textContent = "Načítavam používateľov…";

  try {
    const odpoved = await fetch("/api/pouzivatelia");

    if (!odpoved.ok) {
      throw new Error(await odpoved.text());
    }

    const pouzivatelia = await odpoved.json();

    pouzivateliaBody.replaceChildren();

    for (const pouzivatel of pouzivatelia) {
      const riadok = pouzivateliaBody.insertRow();

      riadok.insertCell().textContent = pouzivatel.id;
      riadok.insertCell().textContent = pouzivatel.meno;
      riadok.insertCell().textContent = pouzivatel.email;

      const tlacidlo = document.createElement("button");

      tlacidlo.type = "button";
      tlacidlo.textContent = "Vymazať";

      tlacidlo.addEventListener("click", async () => {
        const potvrdene = confirm(
          `Vymazať používateľa ${pouzivatel.meno}?`
        );

        if (!potvrdene) return;

        tlacidlo.disabled = true;

        try {
          const odpoved = await fetch(
            "/api/pouzivatelia/" + pouzivatel.id,
            { method: "DELETE" }
          );

          if (!odpoved.ok) {
            throw new Error(await odpoved.text());
          }

          await nacitajPouzivatelov();
        } catch (error) {
          zoznamSprava.textContent = error.message;
        } finally {
          tlacidlo.disabled = false;
        }
      });

      riadok.insertCell().append(tlacidlo);
    }

    zoznamSprava.textContent =
      "Počet používateľov: " + pouzivatelia.length;
  } catch (error) {
    zoznamSprava.textContent = error.message;
  }
}

registraciaForm.addEventListener("submit", async event => {
  event.preventDefault();

  const tlacidlo =
    registraciaForm.querySelector('button[type="submit"]');

  tlacidlo.disabled = true;
  registraciaSprava.textContent = "";

  const udaje = {
    meno: document.getElementById("meno").value.trim(),
    email: document.getElementById("email").value.trim(),
    heslo: document.getElementById("heslo").value
  };

  try {
    const odpoved = await fetch("/api/pouzivatelia", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(udaje)
    });

    const sprava = await odpoved.text();

    if (!odpoved.ok) {
      throw new Error(sprava);
    }

    registraciaSprava.textContent = sprava;
    registraciaForm.reset();

    await nacitajPouzivatelov();
  } catch (error) {
    registraciaSprava.textContent = error.message;
  } finally {
    tlacidlo.disabled = false;
  }
});

nacitajPouzivatelov();