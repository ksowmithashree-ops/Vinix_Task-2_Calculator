# Flask Calculator

A responsive calculator built with Python (Flask), HTML, CSS and JavaScript. Calculations are saved in a SQLite database and shown in a history panel.

## Features

- Add, subtract, multiply, divide and percentage
- Safe evaluation (no `eval()`)
- Handles division by zero and invalid input
- History saved in SQLite (last 10 results)
- Keyboard support
- Responsive dark UI

## Tech Stack

Python, Flask, SQLite, HTML, CSS, JavaScript

## Run Locally

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

