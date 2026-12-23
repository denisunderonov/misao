---
subject: professional-it
section: databases
slug: sql-join
title: 'Соединение таблиц через JOIN'
order: 10
updatedAt: '2026-12-23'
createdAt: '2026-12-23'
authorName: Denis Andronov
authorGithub: denisunderonov
published: true
---

## Данные для примеров

Ниже приведён небольшой **фрагмент** базы авиарейсов со скриншотов. Таблицы содержат исходные значения, а результаты запросов ниже показаны для этих строк. В полной базе строк больше, поэтому результат запроса без дополнительных условий может отличаться.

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
| 6 | Ray Liotta |
| 15 | Angelina Jolie |
| 31 | Bruce Willis |

**Trip — рейсы**

| id | company | plane | town_from | town_to | time_out | time_in |
| --- | --- | --- | --- | --- | --- | --- |
| 1100 | 4 | Boeing | Rostov | Paris | 1900-01-01 14:30 | 1900-01-01 17:50 |
| 1101 | 4 | Boeing | Paris | Rostov | 1900-01-01 08:12 | 1900-01-01 11:45 |
| 1123 | 3 | TU-154 | Rostov | Vladivostok | 1900-01-01 16:20 | 1900-01-02 03:40 |
| 1124 | 3 | TU-154 | Vladivostok | Rostov | 1900-01-01 09:00 | 1900-01-01 19:50 |
| 1145 | 2 | IL-86 | Moscow | Rostov | 1900-01-01 09:35 | 1900-01-01 11:23 |

**Pass_in_trip — места пассажиров на рейсах**

| id | trip | passenger | place |
| --- | --- | --- | --- |
| 1 | 1100 | 1 | 1a |
| 2 | 1123 | 3 | 2a |
| 3 | 1123 | 1 | 4c |
| 4 | 1123 | 6 | 4b |
| 5 | 1124 | 2 | 2d |
| 6 | 1145 | 3 | 2c |

Каждая строка в `Trip` содержит номер авиакомпании в поле `company`. Он ссылается на `Company.id`. Поле `Pass_in_trip.trip` содержит номер рейса из `Trip.id`, а `Pass_in_trip.passenger` — номер пассажира из `Passenger.id`.

## Зачем соединять таблицы

В таблице `Trip` хранится номер авиакомпании, но не её название. В таблице `Company`, наоборот, указан номер и название компании. `JOIN` позволяет сопоставить строки по этим номерам и получить данные из обеих таблиц в одном результате.

В SQL сочетание `INNER JOIN` и просто `JOIN` означает внутреннее соединение. Условие после `ON` говорит, какие строки нужно сопоставить.

```sql
SELECT t.id, t.town_from, t.town_to, c.name
FROM Trip AS t
JOIN Company AS c ON t.company = c.id
WHERE t.id IN (1100, 1123)
ORDER BY t.id;
```

Запрос сопоставляет `Trip.company` с `Company.id` и выводит два выбранных рейса:

| id | town_from | town_to | name |
| --- | --- | --- | --- |
| 1100 | Rostov | Paris | Air_France |
| 1123 | Rostov | Vladivostok | Dale_avia |

Разберём рейс 1100. В `Trip.company` стоит число 4. SQL находит строку `Company` с `id = 4` и добавляет к данным рейса название `Air_France`.

`AS t` и `AS c` задают короткие имена — **псевдонимы** таблиц. Запись `t.id` означает поле `id` из `Trip`. Псевдонимы особенно полезны, когда в обеих таблицах есть столбец с одинаковым именем, например `id`. `ORDER BY` здесь задаёт порядок результата по номеру рейса. Без него SQL не гарантирует порядок строк.

## INNER JOIN: только совпавшие строки

`INNER JOIN` оставляет сочетания строк, для которых условие в `ON` истинно. Получим пассажиров рейса 1123 и их места. Все три строки есть в показанном фрагменте `Pass_in_trip`.

```sql
SELECT p.name, pt.place
FROM Pass_in_trip AS pt
INNER JOIN Passenger AS p ON pt.passenger = p.id
WHERE pt.trip = 1123
ORDER BY pt.id;
```

| name | place |
| --- | --- |
| Kevin Costner | 2a |
| Bruce Willis | 4c |
| Ray Liotta | 4b |

Например, у записи с местом `2a` значение `passenger` равно 3. С ним соединяется пассажир, у которого `Passenger.id = 3`, — Kevin Costner. Если соответствующего пассажира не окажется, `INNER JOIN` не включит такую запись в результат.

## Соединение трёх таблиц

Чтобы одновременно показать имя пассажира и направление полёта, нужно пройти через `Pass_in_trip`: она связывает рейсы и пассажиров.

```sql
SELECT p.name, t.town_from, t.town_to, pt.place
FROM Pass_in_trip AS pt
JOIN Passenger AS p ON pt.passenger = p.id
JOIN Trip AS t ON pt.trip = t.id
WHERE pt.id IN (1, 2, 5)
ORDER BY pt.id;
```

| name | town_from | town_to | place |
| --- | --- | --- | --- |
| Bruce Willis | Rostov | Paris | 1a |
| Kevin Costner | Rostov | Vladivostok | 2a |
| George Clooney | Vladivostok | Rostov | 2d |

Для каждой записи SQL находит пассажира по `pt.passenger = p.id`, а рейс — по `pt.trip = t.id`. У одного пассажира может быть несколько строк в `Pass_in_trip`, поэтому в результате его имя может встретиться несколько раз: по одной строке на каждую подходящую запись.

## LEFT JOIN: сохраняем левую таблицу

`LEFT JOIN` возвращает все строки левой таблицы, даже если справа нет подходящей записи. На месте отсутствующих значений правой таблицы будет `NULL`.

```sql
SELECT p.id, p.name, pt.trip
FROM Passenger AS p
LEFT JOIN Pass_in_trip AS pt ON p.id = pt.passenger
WHERE p.id IN (1, 15, 31)
ORDER BY p.id, pt.trip;
```

**Для показанного выше фрагмента** результат будет таким:

| id | name | trip |
| --- | --- | --- |
| 1 | Bruce Willis | 1100 |
| 1 | Bruce Willis | 1123 |
| 15 | Angelina Jolie | NULL |
| 31 | Bruce Willis | NULL |

У пассажира с `id = 1` во фрагменте две записи о полётах, поэтому он представлен двумя строками. Для пассажиров 15 и 31 в этом фрагменте записей нет. В полной таблице они могут быть, поэтому делать вывод обо всех их полётах только по фрагменту нельзя. Одинаковое имя у пассажиров 1 и 31 не делает их одной записью: связь строится по `id`.

## Где размещать условие для LEFT JOIN

Если нужно сохранить всех выбранных пассажиров, но показать только их записи о рейсе 1123, условие на рейс помещают в `ON`:

```sql
SELECT p.id, p.name, pt.trip
FROM Passenger AS p
LEFT JOIN Pass_in_trip AS pt
  ON p.id = pt.passenger AND pt.trip = 1123
WHERE p.id IN (1, 2, 3)
ORDER BY p.id;
```

| id | name | trip |
| --- | --- | --- |
| 1 | Bruce Willis | 1123 |
| 2 | George Clooney | NULL |
| 3 | Kevin Costner | 1123 |

Для George Clooney подходящей записи именно на рейс 1123 нет, но строка пассажира остаётся. Если перенести `pt.trip = 1123` в `WHERE`, строки с `NULL` будут отфильтрованы: сравнение `NULL = 1123` не истинно.
