---
subject: programming-algorithms
section: python-basics
slug: python-file-handling
title: 'Работа с файлами'
order: 13
updatedAt: '2026-12-18'
createdAt: '2026-12-18'
authorName: Denis Andronov
authorGithub: denisunderonov
published: true
isNew: true
---

Файлы помогают сохранять данные между запусками программы: например, заметки, настройки или список покупок. В Python можно работать с обычным текстом и структурированными данными в форматах JSON и CSV.

## Открытие файла

Функция `open()` принимает путь и режим работы. Конструкция `with` автоматически закрывает файл после выполнения блока, даже если внутри возникла ошибка.

| Режим | Что делает |
| --- | --- |
| `r` | Читает существующий файл; если файла нет, возникает ошибка. |
| `w` | Записывает данные: создаёт файл или **стирает старое содержимое** существующего файла. |
| `a` | Добавляет данные в конец; создаёт файл, если его нет. |

Для текстовых файлов указывайте `encoding="utf-8"`: так русский текст будет корректно записываться и читаться в этой кодировке.

## Запись и чтение текста

```python
with open("notes.txt", "w", encoding="utf-8") as file:
    file.write("Купить тетрадь\n")
    file.write("Повторить Python\n")

with open("notes.txt", "r", encoding="utf-8") as file:
    text = file.read()
    print(text)
```

`write()` записывает строку, а `read()` читает оставшееся содержимое целиком. Символ `\n` означает переход на новую строку. Если открыть тот же файл в режиме `w` повторно, прежний текст будет стёрт.

Чтобы сохранить старые записи и добавить новую, используйте `a`:

```python
with open("notes.txt", "a", encoding="utf-8") as file:
    file.write("Сдать домашнее задание\n")
```

## Чтение по строкам

Файл можно перебирать в цикле: это удобно и для больших файлов, потому что не нужно читать его целиком в память.

```python
with open("notes.txt", "r", encoding="utf-8") as file:
    for line in file:
        print(line.rstrip("\n"))
```

`rstrip("\n")` убирает перенос строки в конце. Метод `readlines()` возвращает список всех строк, но читает их целиком в память.

## Путь к файлу и ошибки

Если указать только имя файла, например `notes.txt`, Python ищет его в **текущей рабочей папке**, из которой запущена программа. Она не всегда совпадает с папкой скрипта. Проверить её можно через `Path.cwd()`:

```python
from pathlib import Path

print(Path.cwd())
file_path = Path("data") / "notes.txt"
print(file_path.exists())  # True, если файл или папка существуют
```

При чтении отсутствующего файла можно обработать ошибку:

```python
try:
    with open("missing.txt", "r", encoding="utf-8") as file:
        print(file.read())
except FileNotFoundError:
    print("Файл не найден")
```

Если файл записан в одной кодировке, а читается в другой, может возникнуть ошибка `UnicodeDecodeError`. Читайте файл в той же кодировке, в которой он записан.

## JSON: словари и списки

JSON подходит для хранения структурированных данных: объектов, массивов, строк, чисел, логических значений и `null`. В Python для него используется встроенный модуль `json`.

**Запись словаря в файл:**

```python
import json

student = {"name": "Аня", "course": 1, "subjects": ["Python", "Математика"]}

with open("student.json", "w", encoding="utf-8") as file:
    json.dump(student, file, ensure_ascii=False, indent=2)
```

`ensure_ascii=False` сохраняет кириллицу в читаемом виде, а `indent=2` добавляет отступы.

**Чтение файла обратно в Python:**

```python
import json

with open("student.json", "r", encoding="utf-8") as file:
    student = json.load(file)

print(student["name"])      # Аня
print(student["subjects"])  # ['Python', 'Математика']
```

`dump()` и `load()` работают с файлом; `dumps()` и `loads()` — со строкой JSON. В JSON ключи объектов записываются в двойных кавычках; JSON-значения `true`, `false` и `null` при чтении превращаются в `True`, `False` и `None`.

## CSV: данные в виде таблицы

CSV хранит строки таблицы с разделителями. Для записи и чтения используйте встроенный модуль `csv`: он правильно обрабатывает разделители и кавычки внутри значений.

**Запись таблицы:**

```python
import csv

with open("grades.csv", "w", encoding="utf-8", newline="") as file:
    writer = csv.writer(file)
    writer.writerow(["Имя", "Оценка"])
    writer.writerow(["Аня", 5])
    writer.writerow(["Илья", 4])
```

**Чтение таблицы:**

```python
import csv

with open("grades.csv", "r", encoding="utf-8", newline="") as file:
    reader = csv.reader(file)
    next(reader)  # пропускаем строку заголовков
    for name, grade in reader:
        print(name, int(grade))
```

При чтении CSV значения приходят как **строки**: для вычислений оценку нужно преобразовать через `int()` или `float()`. Если в файле разделитель — точка с запятой, укажите `delimiter=";"` при создании `reader` или `writer`. Параметр `newline=""` помогает модулю `csv` правильно обрабатывать переводы строк.
