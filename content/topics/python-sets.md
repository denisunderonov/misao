---
subject: programming-algorithms
section: python-basics
slug: python-sets
title: 'Множества: set'
order: 8
updatedAt: '2026-12-11'
published: true
createdAt: 2026-12-11
authorName: Denis Andronov
authorGithub: denisunderonov
---

Множество `set` хранит **уникальные** значения. Оно удобно, когда нужно убрать повторы или проверить наличие элемента. На порядок вывода множества рассчитывать не стоит.

```python
colors = {"синий", "красный", "синий"}
print(len(colors))  # 2
colors.add("зелёный")
print("красный" in colors)  # True
colors.discard("синий")
```

Для пустого множества используйте `set()`: запись `{}` создаёт пустой словарь.

```python
first = {1, 2, 3}
second = {3, 4}
print(first & second)  # {3} — общие элементы
print(first | second)  # {1, 2, 3, 4} — объединение
```

В множестве нет доступа по индексу. Его элементы должны быть неизменяемыми: например, числа и строки подходят, а списки — нет.
