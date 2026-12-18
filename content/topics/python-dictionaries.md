---
subject: programming-algorithms
section: python-basics
slug: python-dictionaries
title: 'Словари: dict'
order: 10
updatedAt: '2026-12-11'
published: true
createdAt: 2026-12-11
authorName: Denis Andronov
authorGithub: denisunderonov
---

Словарь `dict` хранит пары **ключ: значение**. По ключу удобно быстро находить нужное значение, например цену товара.

```python
prices = {"яблоко": 50, "банан": 80}
print(prices["яблоко"])  # 50
prices["груша"] = 70      # добавление
prices["банан"] = 85       # изменение
```

Ключи уникальны и должны быть неизменяемыми, например строками или числами. Значения могут повторяться. Пустой словарь — `{}`.

```python
print(prices.get("слива"))      # None: такого ключа нет
print(prices.get("слива", 0))   # 0: значение по умолчанию

for product, price in prices.items():
    print(product, price)
```

Обращение `prices["слива"]` к отсутствующему ключу вызовет `KeyError`. Если ключ может отсутствовать, используйте `get()` или сначала проверьте `"слива" in prices`.
