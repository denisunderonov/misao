---
subject: programming-algorithms
section: python-basics
slug: python-common-methods
title: 'Частые методы коллекций и строк'
order: 11
updatedAt: '2026-12-11'
published: true
createdAt: 2026-12-11
authorName: Denis Andronov
authorGithub: denisunderonov
---

Метод — это действие, которое вызывают через точку у значения: `значение.метод()`. Ниже — самые полезные методы для начала работы.

## Списки

```python
numbers = [3, 1, 2]
numbers.append(4)       # добавить в конец
numbers.remove(1)       # удалить первое значение 1
last = numbers.pop()    # удалить и вернуть последний элемент
numbers.sort()          # отсортировать сам список
print(numbers, last)    # [2, 3] 4
```

`remove()` вызовет ошибку, если элемента нет; `pop()` без индекса вызовет ошибку у пустого списка. `sort()` изменяет исходный список и возвращает `None`.

## Строки

```python
text = "  Python, SQL  "
print(text.strip())             # Python, SQL
print("Привет".lower())         # привет
print("привет".upper())         # ПРИВЕТ
print("кот и кот".replace("кот", "пёс"))  # пёс и пёс
words = "яблоко,груша".split(",")
print(words)                    # ['яблоко', 'груша']
print("; ".join(words))         # яблоко; груша
```

Строковые методы возвращают новую строку: исходная строка не изменяется.

## Словари и множества

```python
prices = {"чай": 90, "кофе": 150}
print(prices.get("сок", 0))   # 0, если ключа нет
for name, price in prices.items():
    print(name, price)

visited = set()
visited.add("Москва")
visited.discard("Казань")  # ошибки нет, даже если элемента нет
```

Дополнительно полезны встроенные функции `len()` — количество элементов, `sum()` — сумма чисел, `min()` и `max()` — минимум и максимум. Это функции, поэтому их вызывают без точки: `len(numbers)`.
