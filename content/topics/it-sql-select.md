---
subject: professional-it
section: databases
slug: sql-select
title: 'SELECT'
order: 7
updatedAt: '2026-12-23'
createdAt: '2026-12-23'
authorName: Denis Andronov
authorGithub: denisunderonov
published: true
---

## Данные для примеров

Ниже — **фрагменты** четырёх связанных таблиц с рейсами из исходной базы. Запросы можно выполнять и на полной базе. Показанные далее результаты относятся к этим фрагментам, если не указано иначе.

**Company — авиакомпании**

| id | name |
| --- | --- |
| 1 | Don_avia |
| 2 | Aeroflot |
| 3 | Dale_avia |
| 4 | Air_France |
| 5 | British_AW |

**Passenger — пассажиры**

| id | name |
| --- | --- |
| 1 | Bruce Willis |
| 2 | George Clooney |
| 3 | Kevin Costner |
| 5 | Jennifer Lopez |
| 6 | Ray Liotta |
| 8 | Nikole Kidman |
| 31 | Bruce Willis |

**Trip — рейсы**

| id | company | plane | town_from | town_to | time_out | time_in |
| --- | --- | --- | --- | --- | --- | --- |
| 1100 | 4 | Boeing | Rostov | Paris | 1900-01-01 14:30 | 1900-01-01 17:50 |
| 1101 | 4 | Boeing | Paris | Rostov | 1900-01-01 08:12 | 1900-01-01 11:45 |
| 1123 | 3 | TU-154 | Rostov | Vladivostok | 1900-01-01 16:20 | 1900-01-02 03:40 |
| 1124 | 3 | TU-154 | Vladivostok | Rostov | 1900-01-01 09:00 | 1900-01-01 19:50 |
| 1145 | 2 | IL-86 | Moscow | Rostov | 1900-01-01 09:35 | 1900-01-01 11:23 |
| 1181 | 1 | TU-134 | Rostov | Moscow | 1900-01-01 06:12 | 1900-01-01 08:01 |

**Pass_in_trip — места пассажиров на рейсах**

| id | trip | passenger | place |
| --- | --- | --- | --- |
| 1 | 1100 | 1 | 1a |
| 2 | 1123 | 3 | 2a |
| 3 | 1123 | 1 | 4c |
| 4 | 1123 | 6 | 4b |
| 5 | 1124 | 2 | 2d |
| 6 | 1145 | 3 | 2c |
| 7 | 1181 | 1 | 1a |
| 8 | 1181 | 6 | 1b |
| 9 | 1181 | 8 | 3c |
| 10 | 1181 | 5 | 1b |

В таблице `Trip` поле `company` хранит `id` авиакомпании из `Company`. В `Pass_in_trip` поле `trip` ссылается на `Trip.id`, а `passenger` — на `Passenger.id`. Значения времени показаны с точностью до минуты.

## Для чего нужен SELECT

`SELECT` выбирает данные из базы. Вместе с `FROM` он указывает, какие столбцы и из какой таблицы нужно вывести. Запрос на чтение показывает результат и сам по себе не изменяет записи в таблице.

```sql
SELECT столбец_1, столбец_2
FROM имя_таблицы;
```

## Все столбцы

Звёздочка означает «все столбцы таблицы». Например, выведем сведения об авиакомпаниях и расположим их по номеру:

```sql
SELECT *
FROM Company
ORDER BY id;
```

| id | name |
| --- | --- |
| 1 | Don_avia |
| 2 | Aeroflot |
| 3 | Dale_avia |
| 4 | Air_France |
| 5 | British_AW |

`FROM Company` выбирает таблицу, `*` — все её столбцы, а `ORDER BY id` задаёт порядок по возрастанию `id`. Без `ORDER BY` порядок строк не гарантирован.

## Выбор нескольких столбцов

Посмотрим номер рейса и маршрут. Запрос отсортирован по `id` и ограничен первыми тремя строками для наглядности:

```sql
SELECT id, town_from, town_to
FROM Trip
ORDER BY id
LIMIT 3;
```

| id | town_from | town_to |
| --- | --- | --- |
| 1100 | Rostov | Paris |
| 1101 | Paris | Rostov |
| 1123 | Rostov | Vladivostok |

`SELECT` задаёт столбцы результата и их порядок, `ORDER BY` упорядочивает строки, а `LIMIT 3` оставляет первые три. В исходной таблице остаются и остальные столбцы, и остальные рейсы.

## Название столбца в результате

Через `AS` можно задать удобное имя столбцу в выводе:

```sql
SELECT id AS flight_id, town_from AS departure_city, town_to AS arrival_city
FROM Trip
ORDER BY id
LIMIT 2;
```

| flight_id | departure_city | arrival_city |
| --- | --- | --- |
| 1100 | Rostov | Paris |
| 1101 | Paris | Rostov |

Такие имена называют **псевдонимами**. Они действуют для результата запроса, а названия полей в самой базе остаются прежними.

## Полезно помнить

- Названия столбцов в `SELECT` разделяются запятыми, а список столбцов находится перед `FROM`.
- `SELECT name FROM Passenger` выводит по строке на запись пассажира. Даже одинаковые имена могут встретиться дважды, как у пассажиров с `id` 1 и 31.
- `LIMIT` здесь записан в синтаксисе PostgreSQL и SQLite. Конкретный способ ограничения числа строк зависит от СУБД.
- Для повторного получения одинакового порядка указывайте `ORDER BY`. Если сортировка идёт по неуникальному полю, добавьте второй ключ, например `ORDER BY name, id`.
