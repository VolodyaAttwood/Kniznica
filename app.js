async function nacitajMenu() {
  const hlavicka = document.querySelector("header.topbar");

  if (!hlavicka) return;

  try {
    const odpoved = await fetch("/topbar.html");

    if (!odpoved.ok) {
      throw new Error("Menu sa nepodarilo načítať.");
    }

    const html = await odpoved.text();
    const dokument = new DOMParser().parseFromString(
      html,
      "text/html"
    );

    const noveMenu = dokument.querySelector("header.topbar");

    if (!noveMenu) {
      throw new Error("Súbor topbar.html neobsahuje menu.");
    }

    hlavicka.replaceWith(noveMenu);

    const aktualnaStranka =
      location.pathname.split("/").pop() || "index.html";

    for (const odkaz of noveMenu.querySelectorAll("nav a")) {
      if (odkaz.getAttribute("href") === aktualnaStranka) {
        odkaz.setAttribute("aria-current", "page");
      }
    }
  } catch (error) {
    console.error(error.message);
  }
}

nacitajMenu();

// Načítanie logiky katalógu a formulára knihy.
if (document.querySelector("#riadky, #formular")) {
  const skript = document.createElement("script");
  skript.src = "/knihy.js";
  document.head.append(skript);
}