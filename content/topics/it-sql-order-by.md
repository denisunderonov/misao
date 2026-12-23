---
subject: professional-it
section: databases
slug: sql-order-by
title: 'ORDER BY'
order: 11
createdAt: '2026-12-24'
updatedAt: '2026-12-24'
authorName: Denis Andronov
authorGithub: denisunderonov
isNew: true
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

## Как работает ORDER BY

`ORDER BY` упорядочивает строки результата. `ASC` означает возрастание, `DESC` — убывание. Без `ORDER BY` порядок строк не гарантирован.

### Сортировка рейсов по номеру

```sql
SELECT id, town_from, town_to
FROM Trip
ORDER BY id DESC;
```

Для показанного выше фрагмента первые три строки будут такими:

| id | town_from | town_to |
| --- | --- | --- |
| 1181 | Rostov | Moscow |
| 1145 | Moscow | Rostov |
| 1124 | Vladivostok | Rostov |

На полной таблице появятся и другие рейсы: например, с номерами больше 1181. `DESC` сортирует числа от большего к меньшему. Поменяйте на `ASC`, чтобы увидеть обратный порядок.

### Два столбца сортировки

```sql
SELECT id, company, plane
FROM Trip
WHERE id IN (1100, 1101, 1123, 1124, 1145)
ORDER BY company ASC, id DESC;
```

| id | company | plane |
| --- | --- | --- |
| 1145 | 2 | IL-86 |
| 1124 | 3 | TU-154 |
| 1123 | 3 | TU-154 |
| 1101 | 4 | Boeing |
| 1100 | 4 | Boeing |

Сначала рейсы располагаются по компании, а внутри каждой компании — по номеру рейса от большего к меньшему. `WHERE` задаёт конкретные номера, поэтому результат применим и к полной базе.
