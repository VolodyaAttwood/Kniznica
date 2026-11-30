# Knižnica

Projekt k predmetu Databázy a internet.

## Funkcie

- Pridávanie, úprava a mazanie kníh.
- Zvyšovanie a znižovanie ceny.
- Vyhľadávanie podľa názvu alebo autora.
- Zoraďovanie kníh a zrušenie filtra.
- Registrácia a mazanie používateľov.
- Hashovanie hesiel pomocou bcryptjs.
- Overenie prihlasovacích údajov.
- Uloženie prihláseného používateľa do sessionStorage a odhlásenie.

## Požiadavky

- Node.js 18 alebo novší.
- MySQL, napríklad cez XAMPP.

## Spustenie

1. V XAMPP spustite Apache a MySQL.
2. V phpMyAdmin vytvorte databázu kniznica_db.
3. Vyberte túto databázu a importujte export-db/kniznica_db.sql.
4. V termináli v priečinku projektu spustite:

   ```bash
   npm install
   node server.js
   ```

5. Otvorte http://localhost:3000.

Predvolené pripojenie k databáze používa adresu 127.0.0.1,
port 3306, používateľa root a prázdne heslo.
Pri inom nastavení upravte pripojenie v server.js.

## Testovacie účty

- test1@example.com
- test2@example.com

Heslo oboch testovacích účtov je tajne123.