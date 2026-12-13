const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const historyList = document.getElementById("history-list");

let expression = "";
let justCalculated = false;

const OPERATORS = ["+", "-", "×", "÷", "%"];

function render() {
  exprEl.textContent = expression;
  if (!justCalculated) {
    resultEl.classList.remove("error");
    resultEl.textContent = expression || "0";
  }
}

function append(value) {
  const last = expression.slice(-1);

  if (justCalculated) {
    // Start fresh on a number, continue on an operator
    if (!OPERATORS.includes(value)) expression = "";
    justCalculated = false;
  }
  if (expression.length >= 50) return;

  if (OPERATORS.includes(value)) {
    if (expression === "" && value !== "-") return;
    if (OPERATORS.includes(last)) expression = expression.slice(0, -1);
  }

  if (value === ".") {
    const currentNumber = expression.split(/[+\-×÷%]/).pop();
    if (currentNumber.includes(".")) return;
    if (currentNumber === "") value = "0.";
  }

  expression += value;
  render();
}

function clearAll() {
  expression = "";
  justCalculated = false;
  render();
}

function del() {
  if (justCalculated) return clearAll();
  expression = expression.slice(0, -1);
  render();
}

async function calculate() {
  if (!expression || OPERATORS.includes(expression.slice(-1))) return;
  try {
    const res = await fetch("/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression }),
    });
    const data = await res.json();
    justCalculated = true;
    if (!res.ok) {
      resultEl.classList.add("error");
      resultEl.textContent = data.error || "Error";
      expression = "";
      return;
    }
    exprEl.textContent = expression + " =";
    resultEl.classList.remove("error");
    resultEl.textContent = data.result;
    expression = data.result;
    loadHistory();
  } catch (e) {
    resultEl.classList.add("error");
    resultEl.textContent = "Server error";
  }
}

async function loadHistory() {
  const res = await fetch("/history");
  const items = await res.json();
  historyList.innerHTML = "";
  if (!items.length) {
    historyList.innerHTML = '<li class="empty">No calculations yet</li>';
    return;
  }
  items.forEach((item) => {
    const li = document.createElement("li");
    const exp = document.createElement("div");
    exp.className = "h-exp";
    exp.textContent = item.expression + " =";
    const r = document.createElement("div");
    r.className = "h-res";
    r.textContent = item.result;
    li.append(exp, r);
    li.addEventListener("click", () => {
      expression = item.result;
      justCalculated = false;
      render();
    });
    historyList.appendChild(li);
  });
}

document.querySelectorAll(".key").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.action;
    if (action === "clear") clearAll();
    else if (action === "delete") del();
    else if (action === "equals") calculate();
    else append(btn.dataset.value);
  });
});

document.getElementById("clear-history").addEventListener("click", async () => {
  await fetch("/history", { method: "DELETE" });
  loadHistory();
});

document.addEventListener("keydown", (e) => {
  if (/^[0-9.]$/.test(e.key)) append(e.key);
  else if (["+", "-", "%"].includes(e.key)) append(e.key);
  else if (e.key === "*") append("×");
  else if (e.key === "/") { e.preventDefault(); append("÷"); }
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); calculate(); }
  else if (e.key === "Backspace") del();
  else if (e.key === "Escape" || e.key.toLowerCase() === "c") clearAll();
});

render();
loadHistory();
