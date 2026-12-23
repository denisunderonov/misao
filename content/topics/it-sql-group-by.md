---
subject: professional-it
section: databases
slug: sql-group-by
title: 'GROUP BY'
order: 12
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

## Зачем группировать строки

`GROUP BY` объединяет строки с одинаковыми значениями выбранного поля в группы. После этого агрегатные функции вычисляют показатель для каждой группы: `COUNT` считает записи, `SUM` суммирует числа, а `AVG` находит среднее.

### Сколько записей у каждого пассажира

```sql
SELECT passenger, COUNT(*) AS flight_count
FROM Pass_in_trip
WHERE id BETWEEN 1 AND 6
GROUP BY passenger
ORDER BY passenger;
```

| passenger | flight_count |
| --- | --- |
| 1 | 2 |
| 2 | 1 |
| 3 | 2 |
| 6 | 1 |

`WHERE` сначала оставляет записи 1–6. `GROUP BY passenger` собирает строки по номеру пассажира. `COUNT(*)` считает строки каждой группы, а `ORDER BY` упорядочивает результат.

### Имена пассажиров и количество перелётов

```sql
SELECT p.id, p.name, COUNT(pt.id) AS flight_count
FROM Passenger AS p
JOIN Pass_in_trip AS pt ON p.id = pt.passenger
WHERE pt.id BETWEEN 1 AND 6
GROUP BY p.id, p.name
ORDER BY p.id;
```

| id | name | flight_count |
| --- | --- | --- |
| 1 | Bruce Willis | 2 |
| 2 | George Clooney | 1 |
| 3 | Kevin Costner | 2 |
| 6 | Ray Liotta | 1 |

`JOIN` добавляет имя по идентификатору. Группировка по `id` и `name` не объединяет разные записи с одинаковым именем.

### Фильтрация групп с HAVING

```sql
SELECT passenger, COUNT(*) AS flight_count
FROM Pass_in_trip
WHERE id BETWEEN 1 AND 6
GROUP BY passenger
HAVING COUNT(*) >= 2
ORDER BY passenger;
```

| passenger | flight_count |
| --- | --- |
| 1 | 2 |
| 3 | 2 |

`WHERE` отбирает исходные строки до группировки, а `HAVING` оставляет только готовые группы, удовлетворяющие условию. Здесь остались пассажиры с двумя и более записями.
