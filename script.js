// ===================================================================
// Simple Calculator
// ===================================================================

// ---------- 1. Grab elements from the page ----------
const currentEl = document.getElementById("current");   // big number
const historyEl = document.getElementById("history");   // small line above

// ---------- 2. Calculator state (what the calculator "remembers") ----------
let currentInput = "0";      // the number being typed, stored as text
let previousValue = null;    // the first number, saved when an operator is pressed
let operator = null;         // "+", "-", "×" or "÷"
let startNewNumber = false;  // true right after an operator or "=", so the next digit replaces the display
let hasError = false;        // true while an error message is showing

// ---------- 3. Update what the user sees ----------
function updateDisplay() {
  currentEl.textContent = currentInput;
  currentEl.classList.toggle("error", hasError);

  // Show "12 +" above the main number while waiting for the second number
  historyEl.textContent = operator ? previousValue + " " + operator : "";
}

// ---------- 4. Button actions ----------

// A digit (0-9) was pressed
function inputNumber(digit) {
  if (hasError) clearAll();

  if (startNewNumber || currentInput === "0") {
    currentInput = digit;           // replace the display
    startNewNumber = false;
  } else {
    if (currentInput.length >= 12) return;  // limit the length so it fits on screen
    currentInput += digit;          // add the digit to the end
  }
  updateDisplay();
}

// The decimal point was pressed
function inputDecimal() {
  if (hasError) clearAll();

  if (startNewNumber) {             // e.g. "5 + ." -> start "0."
    currentInput = "0.";
    startNewNumber = false;
  } else if (!currentInput.includes(".")) {   // only one "." allowed per number
    currentInput += ".";
  }
  updateDisplay();
}

// An operator (+ - × ÷) was pressed
function inputOperator(nextOperator) {
  if (hasError) return;

  // If an operator is already waiting and a second number was typed,
  // calculate first so "2 + 3 +" works like a normal calculator.
  if (operator && !startNewNumber) {
    const ok = calculate();
    if (!ok) return;                // stop if there was an error
  }

  previousValue = currentInput;
  operator = nextOperator;
  startNewNumber = true;
  updateDisplay();
}

// Do the math and put the result in currentInput.
// Returns true if it worked, false if there was an error.
function calculate() {
  const a = parseFloat(previousValue);
  const b = parseFloat(currentInput);
  let result;

  switch (operator) {
    case "+": result = a + b; break;
    case "-": result = a - b; break;
    case "×": result = a * b; break;
    case "÷":
      // Prevent division by zero
      if (b === 0) {
        showError("Cannot divide by zero");
        return false;
      }
      result = a / b;
      break;
    default:
      return true;                  // no operator yet: nothing to calculate
  }

  // Computers store decimals imprecisely (0.1 + 0.2 = 0.30000000000000004).
  // Rounding to 10 decimals and converting back fixes that.
  result = parseFloat(result.toFixed(10));

  currentInput = String(result);
  return true;
}

// The equals button was pressed
function handleEquals() {
  if (hasError || !operator || startNewNumber) return;

  const expression = previousValue + " " + operator + " " + currentInput + " =";
  const ok = calculate();
  if (!ok) return;

  operator = null;
  previousValue = null;
  startNewNumber = true;            // typing a digit now starts a fresh number
  updateDisplay();
  historyEl.textContent = expression;   // show what was just calculated
}

// Show an error message and reset the calculator's memory
function showError(message) {
  currentInput = message;
  hasError = true;
  previousValue = null;
  operator = null;
  startNewNumber = true;
  updateDisplay();
}

// The C button: reset everything
function clearAll() {
  currentInput = "0";
  previousValue = null;
  operator = null;
  startNewNumber = false;
  hasError = false;
  updateDisplay();
}

// ---------- 5. Connect buttons to the functions above ----------
// Number buttons
document.querySelectorAll("[data-number]").forEach(function (button) {
  button.addEventListener("click", function () {
    inputNumber(button.dataset.number);
  });
});

// Operator buttons
document.querySelectorAll("[data-operator]").forEach(function (button) {
  button.addEventListener("click", function () {
    inputOperator(button.dataset.operator);
  });
});

// Special buttons (clear, decimal, equals)
document.querySelector('[data-action="clear"]').addEventListener("click", clearAll);
document.querySelector('[data-action="decimal"]').addEventListener("click", inputDecimal);
document.querySelector('[data-action="equals"]').addEventListener("click", handleEquals);

// ---------- 6. Bonus: keyboard support ----------
document.addEventListener("keydown", function (event) {
  const key = event.key;

  if (key >= "0" && key <= "9") inputNumber(key);
  else if (key === ".") inputDecimal();
  else if (key === "+") inputOperator("+");
  else if (key === "-") inputOperator("-");
  else if (key === "*") inputOperator("×");
  else if (key === "/") {
    event.preventDefault();         // stops the browser's quick-find shortcut
    inputOperator("÷");
  }
  else if (key === "Enter" || key === "=") {
    event.preventDefault();         // stops Enter from re-clicking a focused button
    handleEquals();
  }
  else if (key === "Escape" || key.toLowerCase() === "c") clearAll();
});

// Show the starting "0"
updateDisplay();
