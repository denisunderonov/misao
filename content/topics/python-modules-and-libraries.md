---
subject: programming-algorithms
section: python-basics
slug: python-modules-and-libraries
title: 'Модули и библиотеки в Python'
order: 12
updatedAt: '2026-12-18'
published: true
isNew: true
createdAt: 2026-12-18
authorName: Denis Andronov
authorGithub: denisunderonov
---

**Модуль** — это файл с кодом, который можно подключить к другой программе. **Библиотека** — готовый набор инструментов для определённых задач: например, математических вычислений или работы с таблицами. Используя их, не нужно каждый раз писать всё с нуля.

## Как подключить модуль

Команда `import` подключает модуль. Для обращения к его функциям и значениям используют имя модуля и точку:

```python
import math

radius = 5
circle_area = math.pi * radius ** 2
print(f"Площадь круга радиусом {radius} равна {circle_area:.2f}")
# Площадь круга радиусом 5 равна 78.54
```

Можно импортировать только нужные имена:

```python
from math import sqrt, floor

x = 16
result = sqrt(x)
print(f"Квадратный корень из {x} равен {result}")  # 4.0
print(f"Округление 3.7 вниз: {floor(3.7)}")      # 3
```

Или задать короткое имя модулю через `as`:

```python
import math as m

angle = 45
sin_value = m.sin(m.radians(angle))
print(f"Синус {angle} градусов равен {sin_value:.4f}")  # 0.7071
```

## Свой модуль

Поместите два файла в одну папку. Например, в `prices.py` опишем расчёты:

```python
# prices.py
VAT = 0.2

def with_vat(price):
    return price * (1 + VAT)

def discount(price, percent):
    return price * (1 - percent / 100)
```

В `main.py` подключим модуль по имени файла **без `.py`**:

```python
# main.py
import prices

print(prices.with_vat(100))       # 120.0
print(prices.discount(1000, 15))  # 850.0
print(prices.VAT)                 # 0.2
```

При первом импорте код модуля верхнего уровня выполняется. Чтобы пример запуска не выполнялся при импорте, его помещают под проверку:

```python
if __name__ == "__main__":
    print(with_vat(100))
```

Этот блок выполняется при прямом запуске файла и не выполняется при обычном импорте. Не называйте свой файл `random.py` или `math.py`: он может помешать подключению стандартного модуля с тем же именем.

## Стандартная библиотека

Стандартные модули поставляются вместе с Python, поэтому отдельно устанавливать их обычно не нужно.

**`math`** — математические функции:

```python
import math

print(math.factorial(5))  # 120
print(math.gcd(12, 18))   # 6 — наибольший общий делитель
```

**`random`** — случайный выбор и числа:

```python
import random

print(random.randint(1, 10))  # случайное целое от 1 до 10 включительно
fruits = ["яблоко", "банан", "апельсин", "груша"]
print(random.choice(fruits))   # случайный элемент списка
```

Результат при каждом запуске может отличаться. Для паролей и токенов используйте модуль `secrets`, а не `random`.

**`datetime`** — работа с датами:

```python
from datetime import datetime, timedelta

d = datetime.strptime("31.12.2022", "%d.%m.%Y")
new_d = d + timedelta(days=5)
print(new_d.strftime("%d.%m.%Y"))  # 05.01.2023
```

**`collections.Counter`** — подсчёт элементов:

```python
from collections import Counter

orders = ["яблоко", "банан", "яблоко", "вишня", "яблоко", "банан"]
counts = Counter(orders)
print(counts.most_common())
# [('яблоко', 3), ('банан', 2), ('вишня', 1)]
```

## Сторонние библиотеки и pip

Сторонние библиотеки создают другие разработчики. Например, `pandas` помогает работать с таблицами. Перед использованием такую библиотеку обычно нужно установить. `pip` — инструмент установки пакетов Python.

Для каждого проекта удобно создавать **виртуальное окружение** — отдельное место для его пакетов. Команды вводятся в терминале, а не в файле Python.

**Windows:**

```text
py -m venv myenv
myenv\Scripts\activate
python -m pip install pandas
```

В PowerShell команда активации выглядит так: `myenv\Scripts\Activate.ps1`.

**macOS / Linux:**

```text
python3 -m venv myenv
source myenv/bin/activate
python -m pip install pandas
```

После активации название окружения обычно отображается в начале строки терминала. В VS Code выберите интерпретатор Python из этого окружения. Если `python` или `py` недоступен, используйте команду Python, работающую на вашем компьютере.

После установки библиотеку можно импортировать:

```python
import pandas as pd

sales = [
    {"товар": "Кофе", "количество": 3, "цена": 150},
    {"товар": "Хлеб", "количество": 2, "цена": 60},
    {"товар": "Кофе", "количество": 1, "цена": 150},
    {"товар": "Молоко", "количество": 4, "цена": 45},
    {"товар": "Хлеб", "количество": 2, "цена": 60},
]

table = pd.DataFrame(sales)
table["сумма"] = table["количество"] * table["цена"]
print(table.groupby("товар")["сумма"].sum().to_string())
# Кофе — 600, Молоко — 180, Хлеб — 240
```

Полезные команды в активированном окружении:

```text
python -m pip list                        # список установленных пакетов
python -m pip freeze > requirements.txt   # сохранить список зависимостей
python -m pip install -r requirements.txt # установить зависимости из файла
deactivate                                # выйти из окружения
```

В репозиторий обычно добавляют `requirements.txt`, а папку `myenv` — нет. Если видите `ModuleNotFoundError`, проверьте установку пакета и выбранный интерпретатор: они должны относиться к одному окружению.
