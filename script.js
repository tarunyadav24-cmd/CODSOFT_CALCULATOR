// Select DOM elements
const displayHistory = document.getElementById('display-history');
const displayCurrent = document.getElementById('display-current');
const calculator = document.getElementById('calculator');
const buttons = document.querySelectorAll('.btn');

// Calculator state variables
let currentOperand = '0';
let previousOperand = '';
let operator = null;
let shouldResetCurrent = false;

// Format operator for visual history display
const operatorSymbols = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷'
};

// Keyboard mappings to button IDs
const keyboardMap = {
  '0': 'btn-0',
  '1': 'btn-1',
  '2': 'btn-2',
  '3': 'btn-3',
  '4': 'btn-4',
  '5': 'btn-5',
  '6': 'btn-6',
  '7': 'btn-7',
  '8': 'btn-8',
  '9': 'btn-9',
  '.': 'btn-decimal',
  '+': 'btn-add',
  '-': 'btn-subtract',
  '*': 'btn-multiply',
  '/': 'btn-divide',
  '%': 'btn-percent',
  'Enter': 'btn-equals',
  '=': 'btn-equals',
  'Backspace': 'btn-delete',
  'Escape': 'btn-clear'
};

// Initialize event listeners using a loop (as requested)
buttons.forEach(button => {
  button.addEventListener('click', () => {
    handleButtonInput(button);
  });
});

// Window event listener for keyboard support
window.addEventListener('keydown', (e) => {
  const buttonId = keyboardMap[e.key];
  if (buttonId) {
    e.preventDefault(); // Prevent default browser actions (like scrolling with space/arrow keys)
    const button = document.getElementById(buttonId);
    if (button) {
      // Trigger visual active states
      button.classList.add('keyboard-active');
      setTimeout(() => button.classList.remove('keyboard-active'), 100);
      handleButtonInput(button);
    }
  }
});

// Central input controller utilizing branching logic (if-else statements)
function handleButtonInput(button) {
  const value = button.getAttribute('data-value');
  const action = button.getAttribute('data-action');

  if (action === 'clear') {
    clearAll();
  } else if (action === 'delete') {
    deleteLast();
  } else if (action === 'percent') {
    applyPercent();
  } else if (action === 'operator') {
    chooseOperator(value);
  } else if (action === 'equals') {
    computeResult();
  } else {
    // It's a number or decimal point
    appendNumber(value);
  }
  updateDisplay();
}

// Append digits or decimal point to the current operand
function appendNumber(number) {
  // If calculator has error on screen, clear it first
  if (currentOperand === 'Error') {
    clearAll();
  }

  // Handle post-calculation input reset
  if (shouldResetCurrent) {
    currentOperand = number === '.' ? '0.' : number;
    shouldResetCurrent = false;
    displayHistory.innerText = '';
    return;
  }

  // Prevent multiple decimal points
  if (number === '.' && currentOperand.includes('.')) {
    return;
  }

  // Handle leading zeros replacement
  if (currentOperand === '0' && number !== '.') {
    currentOperand = number;
  } else {
    // Limit standard input length to 15 digits to avoid display overflow
    if (currentOperand.replace('.', '').length < 15) {
      currentOperand += number;
    }
  }
}

// Configure calculation operator state
function chooseOperator(selectedOperator) {
  if (currentOperand === 'Error') return;

  if (operator !== null && !shouldResetCurrent) {
    // Intermediate computation if user chaining operators (e.g. 5 + 3 - 2)
    const result = calculate(previousOperand, currentOperand, operator);
    
    if (result === 'Error') {
      triggerError();
      return;
    }
    
    currentOperand = result;
    previousOperand = result;
  } else {
    previousOperand = currentOperand;
  }

  operator = selectedOperator;
  shouldResetCurrent = true;
}

// Compute percentage
function applyPercent() {
  if (currentOperand === 'Error') return;

  const currentVal = parseFloat(currentOperand);
  if (isNaN(currentVal)) return;

  if (operator !== null && previousOperand !== '') {
    // Calculate percentage relative to previous operand (e.g., 200 + 10% calculates 10% of 200 = 20)
    const prevVal = parseFloat(previousOperand);
    currentOperand = formatResult((prevVal * currentVal) / 100);
  } else {
    // Simple division by 100
    currentOperand = formatResult(currentVal / 100);
  }
}

// Execute logic checks and compute final value
function computeResult() {
  if (operator === null || shouldResetCurrent) return;

  const result = calculate(previousOperand, currentOperand, operator);
  
  if (result === 'Error') {
    triggerError();
    return;
  }

  // Display full calculation formula in history
  displayHistory.innerText = `${previousOperand} ${operatorSymbols[operator]} ${currentOperand} =`;
  currentOperand = result;
  previousOperand = '';
  operator = null;
  shouldResetCurrent = true;
}

// Math calculation engine using standard operators
function calculate(prev, current, op) {
  const num1 = parseFloat(prev);
  const num2 = parseFloat(current);
  
  if (isNaN(num1) || !isFinite(num1) || isNaN(num2) || !isFinite(num2)) {
    return 'Error';
  }

  let result;
  if (op === '+') {
    result = num1 + num2;
  } else if (op === '-') {
    result = num1 - num2;
  } else if (op === '*') {
    result = num1 * num2;
  } else if (op === '/') {
    if (num2 === 0) {
      return 'Error'; // Safe check for division by zero
    }
    result = num1 / num2;
  } else {
    return 'Error';
  }

  return formatResult(result);
}

// Helper to format float output properly and prevent binary representation rounding bugs
function formatResult(value) {
  if (isNaN(value) || !isFinite(value)) return 'Error';
  
  // Format float precision to fit within display width correctly
  const rounded = parseFloat(value.toPrecision(12));
  return rounded.toString();
}

// Handle errors visually by shaking the card
function triggerError() {
  currentOperand = 'Error';
  previousOperand = '';
  operator = null;
  shouldResetCurrent = true;

  calculator.classList.add('shake');
  calculator.addEventListener('animationend', () => {
    calculator.classList.remove('shake');
  }, { once: true });
}

// Clear display state back to initial value
function clearAll() {
  currentOperand = '0';
  previousOperand = '';
  operator = null;
  shouldResetCurrent = false;
  displayHistory.innerText = '';
}

// Delete last entered character (Backspace)
function deleteLast() {
  if (shouldResetCurrent) {
    displayHistory.innerText = '';
    return;
  }
  
  if (currentOperand === 'Error') {
    clearAll();
    return;
  }

  if (currentOperand.length > 1) {
    currentOperand = currentOperand.slice(0, -1);
  } else {
    currentOperand = '0';
  }
}

// Update text sizes and display components inside the UI
function updateDisplay() {
  displayCurrent.innerText = currentOperand;

  // Manage history expression display
  if (operator !== null && previousOperand !== '') {
    displayHistory.innerText = `${previousOperand} ${operatorSymbols[operator]}`;
  }

  // Adjust font size dynamically to avoid display layout breaks (long inputs formatting)
  const length = currentOperand.length;
  if (length > 12) {
    displayCurrent.style.fontSize = '1.5rem';
  } else if (length > 8) {
    displayCurrent.style.fontSize = '1.9rem';
  } else {
    displayCurrent.style.fontSize = '2.5rem';
  }
}
