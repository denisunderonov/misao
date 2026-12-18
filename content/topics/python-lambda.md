---
subject: programming-algorithms
section: python-basics
slug: python-lambda
title: 'Лямбда-функции'
order: 16
updatedAt: '2026-12-18'
createdAt: '2026-12-18'
authorName: Denis Andronov
authorGithub: denisunderonov
published: true
isNew: true
---

**Лямбда-функция** — короткая функция, которую можно записать прямо там, где она нужна. В отличие от обычной функции, объявленной через `def`, она записывается как одно выражение.

```python
lambda аргументы: выражение
```

Слева от двоеточия находятся параметры, справа — выражение. Его результат возвращается автоматически, без `return`.

```python
def square(x):
    return x * x

square_lambda = lambda x: x * x

print(square(5))         # 25
print(square_lambda(5))  # 25
```

Здесь обе функции вычисляют квадрат числа. Обычно, если функция нужна несколько раз, удобнее дать ей имя через `def`.

## Сортировка: sorted и key

Параметр `key` принимает функцию, которая для каждого элемента возвращает значение для сравнения:

```python
students = [
    {"name": "Alice", "grade": 85},
    {"name": "Bob", "grade": 92},
    {"name": "Charlie", "grade": 78},
]

sorted_by_grade = sorted(students, key=lambda student: student["grade"], reverse=True)
for student in sorted_by_grade:
    print(f"{student['name']}: {student['grade']}")
# Bob: 92
# Alice: 85
# Charlie: 78
```

`reverse=True` задаёт порядок от большей оценки к меньшей. `sorted()` создаёт новый список, не изменяя исходный.

## Преобразование: map

`map()` применяет функцию к каждому элементу. `list()` собирает результаты в список:

```python
numbers = [1, 2, 3, 4, 5]
doubled = list(map(lambda x: x * 2, numbers))
print(doubled)  # [2, 4, 6, 8, 10]
```

Аналогичное преобразование можно записать с помощью генератора списка: `[x * 2 for x in numbers]`.

## Отбор: filter

`filter()` оставляет элементы, для которых функция возвращает истинное значение:

```python
numbers = [1, 2, 3, 4, 5, 6]
even = list(filter(lambda x: x % 2 == 0, numbers))
print(even)  # [2, 4, 6]
```

Здесь условие проверяет, делится ли число на 2 без остатка. Аналогичная запись: `[x for x in numbers if x % 2 == 0]`.

## Когда использовать lambda

Лямбда удобна для короткого одноразового правила — например, в `sorted()`. Если действие состоит из нескольких шагов, требует подробных проверок или используется многократно, обычная функция через `def` обычно понятнее. В `lambda` можно записать только одно выражение; обычные инструкции `for`, `return` и `try` внутри неё не записывают.
