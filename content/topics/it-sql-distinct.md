---
subject: professional-it
section: databases
slug: sql-distinct
title: 'DISTINCT'
order: 8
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

## Для чего нужен DISTINCT

`DISTINCT` оставляет только различные строки **выбранного набора столбцов**. Это удобно, когда нужно узнать, какие значения вообще встречаются в данных.

Например, у пассажиров с `id` 1 и 31 записано имя `Bruce Willis`. Обычный запрос выдаёт две строки:

```sql
SELECT name
FROM Passenger
WHERE name = 'Bruce Willis'
ORDER BY id;
```

| name |
| --- |
| Bruce Willis |
| Bruce Willis |

Теперь добавим `DISTINCT`:

```sql
SELECT DISTINCT name
FROM Passenger
WHERE name = 'Bruce Willis';
```

| name |
| --- |
| Bruce Willis |

В результате одинаковое имя показано один раз. Записи в исходной таблице не удаляются: это две записи с разными `id`.

## Уникальные типы самолётов

В показанном фрагменте `Trip` Boeing и TU-154 встречаются в нескольких строках. Чтобы получить типы по одному разу, выбираем только `plane`:

```sql
SELECT DISTINCT plane
FROM Trip
ORDER BY plane;
```

| plane |
| --- |
| Boeing |
| IL-86 |
| TU-134 |
| TU-154 |

При выполнении на полной базе возможны дополнительные значения. `ORDER BY` задаёт порядок результата.

## Уникальные пары значений

Если выбрать два столбца, `DISTINCT` сравнивает **всю пару**, а не каждый столбец отдельно:

```sql
SELECT DISTINCT company, plane
FROM Trip
WHERE company IN (3, 4)
ORDER BY company, plane;
```

| company | plane |
| --- | --- |
| 3 | TU-154 |
| 4 | Boeing |

В исходном фрагменте есть два рейса для пары `(3, TU-154)` и два для `(4, Boeing)`. Каждая пара в результате представлена один раз. На полной базе могут быть и другие сочетания указанных компаний.

## Почему DISTINCT вместе с id может не убрать одинаковые имена

```sql
SELECT DISTINCT id, name
FROM Passenger
WHERE name = 'Bruce Willis'
ORDER BY id;
```

| id | name |
| --- | --- |
| 1 | Bruce Willis |
| 31 | Bruce Willis |

Строки отличаются по `id`, поэтому обе остаются. Если нужна уникальность только по имени, выбирайте только `name`.

## Полезно помнить

- `DISTINCT` ставят один раз после `SELECT`, до списка столбцов: `SELECT DISTINCT town_from, town_to`.
- При сравнении строк результата повторяющиеся `NULL` в одном и том же выбранном поле сводятся к одной строке, если остальные выбранные значения тоже совпадают.
- `DISTINCT` не задаёт порядок вывода. Используйте `ORDER BY`, когда порядок важен.
