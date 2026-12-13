# Flask Calculator

A responsive calculator built with Python (Flask), HTML, CSS and JavaScript. Every calculation is saved in a SQLite database and shown in a history panel.

## Features
- Add, subtract, multiply, divide and percentage
- Safe expression evaluation (no `eval()`)
- Division-by-zero and invalid input handling
- Calculation history stored in SQLite (last 10, click to reuse, clear button)
- Keyboard support (0-9, + - * / %, Enter, Backspace, Esc)
- Responsive dark UI for mobile and desktop

## Tech Stack
Python, Flask, SQLite, HTML5, CSS3 (Grid/Flexbox), JavaScript

## Run Locally
```bash
git clone <your-repo-url>
cd calculator
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000

## Project Structure
```
calculator/
├── app.py
├── requirements.txt
├── templates/index.html
└── static/ (style.css, script.js)
```

## Screenshots
Add screenshots here.
