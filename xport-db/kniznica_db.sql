-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Ноя 30 2026 г., 22:12
-- Версия сервера: 10.4.32-MariaDB
-- Версия PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `kniznica_db`
--

-- --------------------------------------------------------

--
-- Структура таблицы `knihy`
--

CREATE TABLE `knihy` (
  `id` int(11) NOT NULL,
  `nazov` varchar(150) NOT NULL,
  `autor` varchar(120) NOT NULL,
  `rok` int(11) NOT NULL,
  `cena` decimal(7,2) NOT NULL DEFAULT 0.00,
  `pocet_kusov` int(11) NOT NULL DEFAULT 3,
  `kategoria` varchar(50) NOT NULL DEFAULT 'Beletria'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `knihy`
--

INSERT INTO `knihy` (`id`, `nazov`, `autor`, `rok`, `cena`, `pocet_kusov`, `kategoria`) VALUES
(1, 'Hobit', 'Tolkien', 1937, 12.50, 4, 'Fantasy'),
(2, '1984', 'Orwell', 1949, 9.90, 2, 'Sci-Fi'),
(3, 'Duna', 'Herbert', 1965, 18.00, 2, 'Sci-Fi'),
(4, 'Harry Potter a Kameň mudrcov', 'J. K. Rowling', 1997, 19.90, 4, 'Fantasy'),
(5, 'Harry Potter a Tajomná komnata', 'J. K. Rowling', 1998, 15.50, 4, 'Fantasy'),
(6, 'Harry Potter a Väzeň z Azkabanu', 'J. K. Rowling', 1999, 16.90, 4, 'Fantasy'),
(7, 'Malý princ', 'Antoine de Saint-Exupéry', 1943, 8.90, 3, 'Beletria'),
(8, 'Pán prsteňov: Spoločenstvo prsteňa', 'J. R. R. Tolkien', 1954, 19.90, 4, 'Fantasy'),
(9, 'Lev, šatník a čarodejnica', 'C. S. Lewis', 1950, 10.50, 3, 'Beletria'),
(10, 'Charlie a továreň na čokoládu', 'Roald Dahl', 1964, 9.90, 3, 'Beletria'),
(11, 'Jurajov tajný kľúč k vesmíru', 'Lucy a Stephen Hawking', 2007, 12.50, 3, 'Beletria'),
(12, 'Cesta okolo sveta za 80 dní', 'Jules Verne', 1873, 11.90, 3, 'Beletria'),
(13, 'Ostrov pokladov', 'Robert Louis Stevenson', 1883, 9.50, 3, 'Beletria');

-- --------------------------------------------------------

--
-- Структура таблицы `pouzivatelia`
--

CREATE TABLE `pouzivatelia` (
  `id` int(11) NOT NULL,
  `meno` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `heslo_hash` varchar(255) NOT NULL,
  `vytvoreny` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `pouzivatelia`
--

INSERT INTO `pouzivatelia` (`id`, `meno`, `email`, `heslo_hash`, `vytvoreny`) VALUES
(2, 'Test Jeden', 'test1@example.com', '$2b$10$mJDBF2F7BWqn/ME8skkBsOkLa0ZN1mYOhAuwj6HZ4XHkax1lCAXfq', '2026-11-30 21:07:55'),
(3, 'Test Dva', 'test2@example.com', '$2b$10$n4gWkJe1V2jfGqTky5Q./uTk.pHCKfJCF77cQlh9YNNEl5HoGuwuW', '2026-11-30 21:08:20');

-- --------------------------------------------------------

--
-- Структура таблицы `vypozicky`
--

CREATE TABLE `vypozicky` (
  `id` int(11) NOT NULL,
  `pouzivatel_id` int(11) NOT NULL,
  `kniha_id` int(11) NOT NULL,
  `datum_vypozicky` date NOT NULL,
  `vratena` tinyint(1) NOT NULL DEFAULT 0,
  `poznamka` varchar(200) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `knihy`
--
ALTER TABLE `knihy`
  ADD PRIMARY KEY (`id`);

--
-- Индексы таблицы `pouzivatelia`
--
ALTER TABLE `pouzivatelia`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Индексы таблицы `vypozicky`
--
ALTER TABLE `vypozicky`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `knihy`
--
ALTER TABLE `knihy`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT для таблицы `pouzivatelia`
--
ALTER TABLE `pouzivatelia`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT для таблицы `vypozicky`
--
ALTER TABLE `vypozicky`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
