const display = document.getElementById("display");
const historyDisplay = document.getElementById("history");
const keypad = document.querySelector(".keypad");

const state = {
  currentValue: "0",
  previousValue: null,
  operator: null,
  historyText: null,
  overwrite: false,
};

const formatNumber = (value) => {
  if (value === "Error") {
    return value;
  }

  const number = Number(value);
  if (!Number.isFinite(number)) {
    return "Error";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 10,
  }).format(number);
};

const updateDisplay = () => {
  display.textContent = formatNumber(state.currentValue);

  if (state.historyText) {
    historyDisplay.textContent = state.historyText;
    return;
  }

  if (state.operator && state.previousValue !== null) {
    historyDisplay.textContent = `${formatNumber(state.previousValue)} ${state.operator}`;
    return;
  }

  historyDisplay.textContent = state.currentValue === "Error" ? "Calculation error" : "0";
};

const resetState = () => {
  state.currentValue = "0";
  state.previousValue = null;
  state.operator = null;
  state.historyText = null;
  state.overwrite = false;
};

const clearHistoryText = () => {
  state.historyText = null;
};

const inputDigit = (digit) => {
  if (state.currentValue === "Error") {
    resetState();
  }

  if (state.overwrite) {
    clearHistoryText();
    state.currentValue = digit;
    state.overwrite = false;
    updateDisplay();
    return;
  }

  clearHistoryText();
  state.currentValue = state.currentValue === "0" ? digit : `${state.currentValue}${digit}`;
  updateDisplay();
};

const inputDecimal = () => {
  if (state.currentValue === "Error") {
    resetState();
  }

  if (state.overwrite) {
    clearHistoryText();
    state.currentValue = "0.";
    state.overwrite = false;
    updateDisplay();
    return;
  }

  if (!state.currentValue.includes(".")) {
    clearHistoryText();
    state.currentValue = `${state.currentValue}.`;
    updateDisplay();
  }
};

const deleteDigit = () => {
  if (state.overwrite || state.currentValue === "Error") {
    resetState();
    updateDisplay();
    return;
  }

  clearHistoryText();
  state.currentValue = state.currentValue.length > 1 ? state.currentValue.slice(0, -1) : "0";
  updateDisplay();
};

const calculate = (first, second, operator) => {
  const a = Number(first);
  const b = Number(second);

  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    return "Error";
  }

  switch (operator) {
    case "+":
      return String(a + b);
    case "-":
      return String(a - b);
    case "*":
      return String(a * b);
    case "/":
      return b === 0 ? "Error" : String(a / b);
    case "^":
      return String(a ** b);
    default:
      return second;
  }
};

const applyOperator = (nextOperator) => {
  if (state.currentValue === "Error") {
    resetState();
  }

  clearHistoryText();
  if (state.operator && !state.overwrite) {
    state.currentValue = calculate(state.previousValue, state.currentValue, state.operator);
    state.previousValue = state.currentValue;
  } else {
    state.previousValue = state.currentValue;
  }

  state.operator = nextOperator;
  state.overwrite = true;
  updateDisplay();
};

const evaluate = () => {
  if (!state.operator || state.previousValue === null) {
    return;
  }

  const result = calculate(state.previousValue, state.currentValue, state.operator);
  state.historyText = `${formatNumber(state.previousValue)} ${state.operator} ${formatNumber(state.currentValue)} =`;
  state.currentValue = result;
  state.previousValue = null;
  state.operator = null;
  state.overwrite = true;
  updateDisplay();
};

const applyPercent = () => {
  if (state.currentValue === "Error") {
    resetState();
  }

  clearHistoryText();
  state.currentValue = String(Number(state.currentValue) / 100);
  updateDisplay();
};

const applySquareRoot = () => {
  if (state.currentValue === "Error") {
    resetState();
  }

  const value = Number(state.currentValue);
  if (value < 0 || !Number.isFinite(value)) {
    state.currentValue = "Error";
    state.previousValue = null;
    state.operator = null;
    state.historyText = "Calculation error";
    state.overwrite = true;
    updateDisplay();
    return;
  }

  state.currentValue = String(Math.sqrt(value));
  state.previousValue = null;
  state.operator = null;
  state.historyText = `√(${formatNumber(value)})`;
  state.overwrite = true;
  updateDisplay();
};

const handleAction = (action, value) => {
  switch (action) {
    case "digit":
      inputDigit(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      applyOperator(value);
      break;
    case "equals":
      evaluate();
      break;
    case "clear":
      resetState();
      updateDisplay();
      break;
    case "delete":
      deleteDigit();
      break;
    case "percent":
      applyPercent();
      break;
    case "sqrt":
      applySquareRoot();
      break;
    default:
      break;
  }
};

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  handleAction(button.dataset.action, button.dataset.value);
});

const keyboardMap = new Map([
  ["Enter", { action: "equals" }],
  ["=", { action: "equals" }],
  ["Backspace", { action: "delete" }],
  ["Delete", { action: "clear" }],
  ["Escape", { action: "clear" }],
  [".", { action: "decimal" }],
  ["%", { action: "percent" }],
  ["^", { action: "operator", value: "^" }],
  ["+", { action: "operator", value: "+" }],
  ["-", { action: "operator", value: "-" }],
  ["*", { action: "operator", value: "*" }],
  ["/", { action: "operator", value: "/" }],
  ["r", { action: "sqrt" }],
  ["R", { action: "sqrt" }],
]);

for (let digit = 0; digit <= 9; digit += 1) {
  keyboardMap.set(String(digit), { action: "digit", value: String(digit) });
}

const pressKey = (eventKey) => {
  const mapping = keyboardMap.get(eventKey);
  if (!mapping) {
    return;
  }

  const selector = mapping.value
    ? `[data-action="${mapping.action}"][data-value="${mapping.value}"]`
    : `[data-action="${mapping.action}"]`;
  const button = document.querySelector(selector);
  if (!button) {
    return;
  }

  button.classList.add("is-pressed");
  window.setTimeout(() => button.classList.remove("is-pressed"), 120);
};

document.addEventListener("keydown", (event) => {
  const mapping = keyboardMap.get(event.key);
  if (!mapping) {
    return;
  }

  event.preventDefault();
  handleAction(mapping.action, mapping.value);
  pressKey(event.key);
});

updateDisplay();
