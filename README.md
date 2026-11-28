# Knižnica

Webová aplikácia na správu kníh. Umožňuje pridávať, upravovať a mazať knihy,
vyhľadávať podľa názvu alebo autora, triediť záznamy a meniť ceny.
Údaje sa ukladajú do databázy MySQL.

## Spustenie projektu

1. Stiahnite a rozbaľte projekt. Na spustenie potrebujete Node.js a XAMPP.
2. V XAMPP spustite Apache a MySQL.
3. Otvorte [phpMyAdmin](http://localhost/phpmyadmin), vytvorte databázu
   `kniznica_db`, vyberte ju a importujte súbor `knihy.sql` z repozitára.
4. V termináli v priečinku projektu spustite:

   ```bash
   npm install
   node server.js
   ```

5. Otvorte [http://localhost:3000](http://localhost:3000).
   Terminál so spusteným serverom nechajte otvorený.

Server predvolene očakáva lokálnu databázu na porte `3306`,
používateľa `root` a prázdne heslo. Pri inom nastavení upravte
pripojenie k databáze v súbore `server.js`.
