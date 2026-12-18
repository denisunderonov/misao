---
subject: programming-algorithms
section: python-basics
slug: python-lists
title: 'Списки: list'
order: 7
updatedAt: '2026-12-11'
published: true
createdAt: 2026-12-11
authorName: Denis Andronov
authorGithub: denisunderonov
---

Список `list` хранит несколько значений в определённом порядке. Его можно изменять: добавлять, заменять и удалять элементы. Значения могут повторяться.

```python
fruits = ["яблоко", "груша", "яблоко"]
print(fruits[0])  # яблоко
print(fruits[-1])  # яблоко — последний элемент
fruits[1] = "банан"
fruits.append("слива")
print(fruits)  # ['яблоко', 'банан', 'яблоко', 'слива']
```

Нумерация начинается с нуля. Обращение к несуществующему индексу вызовет ошибку `IndexError`. Для пустого списка используйте `[]`.

```python
for fruit in fruits:
    print(fruit)

print(len(fruits))  # количество элементов
print("банан" in fruits)  # True
```

Срез `fruits[0:2]` возвращает первые два элемента: правая граница не включается.
