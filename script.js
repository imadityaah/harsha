const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const themeToggle = document.querySelector("#themeToggle");

let current = "0";
let stored = null;
let operator = null;
let waitingForOperand = false;
let justCalculated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";

  const rounded = Math.abs(value) < 1e12 ? Number.parseFloat(value.toPrecision(12)) : value;
  return rounded.toLocaleString("en-US", {
    useGrouping: true,
    maximumFractionDigits: 10
  });
}

function toNumber(value) {
  return Number(String(value).replace(/,/g, ""));
}

function updateDisplay() {
  display.textContent = current;

  if (stored !== null && operator) {
    const symbol = { add: "+", subtract: "−", multiply: "×", divide: "÷" }[operator];
    expression.textContent = `${formatNumber(stored)} ${symbol}`;
  } else if (justCalculated) {
    expression.innerHTML = "&nbsp;";
  } else {
    expression.innerHTML = "&nbsp;";
  }
}

function inputDigit(digit) {
  if (justCalculated) {
    current = "0";
    stored = null;
    operator = null;
    justCalculated = false;
  }

  if (waitingForOperand) {
    current = digit;
    waitingForOperand = false;
  } else {
    current = current === "0" ? digit : current + digit;
  }

  current = current.replace(/^0+(\d)/, "$1");
  updateDisplay();
}

function inputDecimal() {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
  }

  if (waitingForOperand) {
    current = "0.";
    waitingForOperand = false;
  } else if (!current.includes(".")) {
    current += ".";
  }

  updateDisplay();
}

function calculate(first, second, operation) {
  switch (operation) {
    case "add":
      return first + second;
    case "subtract":
      return first - second;
    case "multiply":
      return first * second;
    case "divide":
      return second === 0 ? NaN : first / second;
    default:
      return second;
  }
}

function chooseOperator(nextOperator) {
  const inputValue = toNumber(current);

  if (operator && waitingForOperand) {
    operator = nextOperator;
    updateDisplay();
    setActiveOperator(nextOperator);
    return;
  }

  if (stored === null) {
    stored = inputValue;
  } else if (operator) {
    const result = calculate(stored, inputValue, operator);
    if (!Number.isFinite(result)) {
      current = "Error";
      stored = null;
      operator = null;
      waitingForOperand = false;
      justCalculated = true;
      updateDisplay();
      return;
    }
    stored = result;
    current = formatNumber(result);
  }

  waitingForOperand = true;
  justCalculated = false;
  operator = nextOperator;
  setActiveOperator(nextOperator);
  updateDisplay();
}

function equals() {
  if (operator === null || stored === null) return;

  const inputValue = toNumber(current);
  const firstValue = stored;
  const result = calculate(firstValue, inputValue, operator);

  expression.textContent = `${formatNumber(firstValue)} ${operatorSymbol(operator)} ${formatNumber(inputValue)} =`;

  if (!Number.isFinite(result)) {
    current = "Error";
  } else {
    current = formatNumber(result);
  }

  stored = null;
  operator = null;
  waitingForOperand = true;
  justCalculated = true;
  setActiveOperator(null);
  display.textContent = current;
}

function operatorSymbol(operation) {
  return { add: "+", subtract: "−", multiply: "×", divide: "÷" }[operation];
}

function setActiveOperator(operation) {
  document.querySelectorAll("[data-action]").forEach((button) => {
    button.classList.toggle("active", button.dataset.action === operation);
  });
}

function clear() {
  current = "0";
  stored = null;
  operator = null;
  waitingForOperand = false;
  justCalculated = false;
  setActiveOperator(null);
  updateDisplay();
}

function toggleSign() {
  if (current === "0" || current === "Error") return;
  current = current.startsWith("-") ? current.slice(1) : `-${current}`;
  updateDisplay();
}

function percent() {
  if (current === "Error") return;
  current = formatNumber(toNumber(current) / 100);
  updateDisplay();
}

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => inputDigit(button.dataset.number));
});

document.querySelector("[data-action='decimal']").addEventListener("click", inputDecimal);
document.querySelector("[data-action='clear']").addEventListener("click", clear);
document.querySelector("[data-action='sign']").addEventListener("click", toggleSign);
document.querySelector("[data-action='percent']").addEventListener("click", percent);
document.querySelector("[data-action='equals']").addEventListener("click", equals);

document.querySelector("[data-action='add']").addEventListener("click", () => chooseOperator("add"));
document.querySelector("[data-action='subtract']").addEventListener("click", () => chooseOperator("subtract"));
document.querySelector("[data-action='multiply']").addEventListener("click", () => chooseOperator("multiply"));
document.querySelector("[data-action='divide']").addEventListener("click", () => chooseOperator("divide"));

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
});

document.addEventListener("keydown", (event) => {
  const key = event.key;
  let button = null;

  if (/^\d$/.test(key)) {
    inputDigit(key);
    button = document.querySelector(`[data-number="${key}"]`);
  } else if (key === ".") {
    inputDecimal();
    button = document.querySelector("[data-action='decimal']");
  } else if (key === "+" || key === "-") {
    chooseOperator(key === "+" ? "add" : "subtract");
    button = document.querySelector(`[data-action="${key === "+" ? "add" : "subtract"}"]`);
  } else if (key === "*" || key === "/") {
    chooseOperator(key === "*" ? "multiply" : "divide");
    button = document.querySelector(`[data-action="${key === "*" ? "multiply" : "divide"}"]`);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    equals();
    button = document.querySelector("[data-action='equals']");
  } else if (key === "Escape" || key === "Backspace") {
    if (key === "Escape") clear();
    else {
      current = current.length > 1 ? current.slice(0, -1) : "0";
      updateDisplay();
    }
    button = document.querySelector("[data-action='clear']");
  } else if (key === "%") {
    percent();
    button = document.querySelector("[data-action='percent']");
  }

  if (button) {
    button.classList.add("pressed");
    window.setTimeout(() => button.classList.remove("pressed"), 90);
  }
});
