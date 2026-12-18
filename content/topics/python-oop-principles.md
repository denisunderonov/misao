---
subject: programming-algorithms
section: python-basics
slug: python-oop-principles
title: 'Четыре принципа ООП'
order: 15
updatedAt: '2026-12-18'
createdAt: '2026-12-18'
authorName: Denis Andronov
authorGithub: denisunderonov
published: true
isNew: true
---

Четыре принципа помогают организовать классы так, чтобы их было проще понимать и использовать: **абстракция, инкапсуляция, наследование и полиморфизм**.

## 1. Абстракция

**Абстракция** — выделение важных для задачи свойств и действий и скрытие лишних подробностей. Например, если программа считает площадь фигур, ей важно знать, как получить площадь; цвет фигуры или способ её рисования для этой задачи могут не понадобиться.

В Python можно описать общий интерфейс с помощью абстрактного класса:

```python
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

rectangle = Rectangle(3, 4)
print(rectangle.area())  # 12
```

`Shape` задаёт требование: у конкретной фигуры должен быть метод `area()`. Сам `Shape` с нереализованным абстрактным методом создать нельзя; `Rectangle` предоставляет свою реализацию.

## 2. Инкапсуляция

**Инкапсуляция** объединяет данные с методами работы с ними и позволяет контролировать изменения. Например, вместо произвольного изменения баланса предоставим метод пополнения с проверкой:

```python
class BankAccount:
    def __init__(self, balance):
        self._balance = balance

    def get_balance(self):
        return self._balance

    def deposit(self, amount):
        if amount > 0:
            self._balance += amount

account = BankAccount(100)
account.deposit(50)
print(account.get_balance())  # 150
```

Подчёркивание в `_balance` — соглашение: атрибут считается внутренним. Python не запрещает обращаться к нему напрямую, но это обходит задуманную проверку. Для контролируемого доступа также можно использовать `@property`.

## 3. Наследование

**Наследование** позволяет создать новый класс на основе существующего. Дочерний класс получает доступные ему атрибуты и методы родителя и может добавлять свои или изменять поведение.

```python
class Person:
    def __init__(self, name):
        self.name = name

    def greet(self):
        return f"Привет, меня зовут {self.name}"

class Student(Person):
    def __init__(self, name, school):
        super().__init__(name)
        self.school = school

student = Student("Аня", "Колледж")
print(student.greet())   # Привет, меня зовут Аня
print(student.school)    # Колледж
```

`Student(Person)` означает, что `Student` наследуется от `Person`. Вызов `super().__init__(name)` обращается к инициализатору родителя, чтобы задать имя.

## 4. Полиморфизм

**Полиморфизм** позволяет использовать единый способ обращения к разным объектам, хотя каждый объект выполняет действие по-своему. Например, у разных животных есть метод `speak()`:

```python
class Dog:
    def speak(self):
        return "Гав!"

class Cat:
    def speak(self):
        return "Мяу!"

animals = [Dog(), Cat()]
for animal in animals:
    print(animal.speak())
# Гав!
# Мяу!
```

Один и тот же вызов `animal.speak()` работает по-разному для разных объектов. Наследование для такого поведения в Python не обязательно: достаточно, чтобы у каждого объекта был нужный метод.

## Кратко

- **Абстракция:** какие действия и свойства важны для задачи?
- **Инкапсуляция:** как защитить правила работы с данными?
- **Наследование:** как расширить существующий класс?
- **Полиморфизм:** как вызывать одно действие у разных объектов?
