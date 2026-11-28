// Logiku katalógu načítame iba na stránkach s tabuľkou alebo formulárom.
if (document.querySelector("#riadky, #formular")) {
  const skript = document.createElement("script");
  skript.src = "knihy.js";
  document.head.append(skript);
}
