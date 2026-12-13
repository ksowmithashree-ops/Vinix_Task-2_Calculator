import ast
import operator
import sqlite3

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)
DB = "calculator.db"

BIN_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Mod: operator.mod,
}
UNARY_OPS = {ast.USub: operator.neg, ast.UAdd: operator.pos}


def safe_eval(node):
    """Evaluate only numbers and + - * / % (no eval(), so it's safe)."""
    if isinstance(node, ast.Expression):
        return safe_eval(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) \
            and not isinstance(node.value, bool):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in BIN_OPS:
        return BIN_OPS[type(node.op)](safe_eval(node.left), safe_eval(node.right))
    if isinstance(node, ast.UnaryOp) and type(node.op) in UNARY_OPS:
        return UNARY_OPS[type(node.op)](safe_eval(node.operand))
    raise ValueError("Invalid expression")


def format_result(value):
    value = round(value, 10)
    if value == int(value) and abs(value) < 1e15:
        return str(int(value))
    return str(value)


def get_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute(
            """CREATE TABLE IF NOT EXISTS history (
                   id INTEGER PRIMARY KEY AUTOINCREMENT,
                   expression TEXT NOT NULL,
                   result TEXT NOT NULL,
                   created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
               )"""
        )


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/calculate", methods=["POST"])
def calculate():
    data = request.get_json(silent=True) or {}
    expression = str(data.get("expression", "")).strip()

    if not expression or len(expression) > 100:
        return jsonify(error="Invalid input"), 400

    try:
        tree = ast.parse(expression.replace("×", "*").replace("÷", "/"), mode="eval")
        result = format_result(safe_eval(tree))
    except ZeroDivisionError:
        return jsonify(error="Cannot divide by zero"), 400
    except (ValueError, SyntaxError, OverflowError):
        return jsonify(error="Invalid expression"), 400

    with get_db() as conn:
        conn.execute(
            "INSERT INTO history (expression, result) VALUES (?, ?)",
            (expression, result),
        )
    return jsonify(result=result)


@app.route("/history", methods=["GET"])
def history():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT expression, result FROM history ORDER BY id DESC LIMIT 10"
        ).fetchall()
    return jsonify([dict(r) for r in rows])


@app.route("/history", methods=["DELETE"])
def clear_history():
    with get_db() as conn:
        conn.execute("DELETE FROM history")
    return jsonify(ok=True)


init_db()

if __name__ == "__main__":
    app.run(debug=True)
