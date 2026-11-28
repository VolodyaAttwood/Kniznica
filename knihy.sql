-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Ноя 28 2026 г., 17:32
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
  `cena` decimal(7,2) NOT NULL DEFAULT 0.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Дамп данных таблицы `knihy`
--

INSERT INTO `knihy` (`id`, `nazov`, `autor`, `rok`, `cena`) VALUES
(1, 'Hobit', 'Tolkien', 1937, 12.50),
(2, '1984', 'Orwell', 1949, 9.90),
(3, 'Duna', 'Herbert', 1965, 18.00),
(4, 'Harry Potter a Kameň mudrcov', 'J. K. Rowling', 1997, 14.90),
(5, 'Harry Potter a Tajomná komnata', 'J. K. Rowling', 1998, 15.50),
(6, 'Harry Potter a Väzeň z Azkabanu', 'J. K. Rowling', 1999, 16.90),
(7, 'Malý princ', 'Antoine de Saint-Exupéry', 1943, 8.90),
(8, 'Pán prsteňov: Spoločenstvo prsteňa', 'J. R. R. Tolkien', 1954, 19.90),
(9, 'Lev, šatník a čarodejnica', 'C. S. Lewis', 1950, 10.50),
(10, 'Charlie a továreň na čokoládu', 'Roald Dahl', 1964, 9.90),
(11, 'Jurajov tajný kľúč k vesmíru', 'Lucy a Stephen Hawking', 2007, 12.50),
(12, 'Cesta okolo sveta za 80 dní', 'Jules Verne', 1873, 11.90),
(13, 'Ostrov pokladov', 'Robert Louis Stevenson', 1883, 9.50);

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `knihy`
--
ALTER TABLE `knihy`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `knihy`
--
ALTER TABLE `knihy`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
