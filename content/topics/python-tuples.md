---
subject: programming-algorithms
section: python-basics
slug: python-tuples
title: 'Кортежи: tuple'
order: 9
updatedAt: '2026-12-11'
published: true
createdAt: 2026-12-11
authorName: Denis Andronov
authorGithub: denisunderonov
---

Кортеж `tuple` — упорядоченная коллекция, которую нельзя изменить после создания. Он подходит для набора значений, который должен оставаться неизменным.

```python
point = (3, 5)
print(point[0])  # 3
x, y = point    # распаковка
print(x, y)     # 3 5
```

Элементы кортежа нельзя заменить через индекс: `point[0] = 7` вызовет ошибку. При этом внутри кортежа могут находиться изменяемые объекты.

```python
sizes = ("S", "M", "L")
for size in sizes:
    print(size)
print(len(sizes))  # 3
```

Для кортежа из одного элемента нужна запятая: `single = (5,)`. Без неё `(5)` — просто число в скобках.
