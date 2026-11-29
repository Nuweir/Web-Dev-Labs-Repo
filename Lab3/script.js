// 1. DOM Element
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const keypadElement = document.getElementById('keypad');
const operatorButtons = document.querySelectorAll('.btn-blue[data-action="operator"]');

let currentOperand = '0';
let previousOperand = '';
let currentOperator = null;
let shouldResetScreen = false;

// Calculator Logic 
function updateDisplay() {
    currentOperandElement.textContent = currentOperand;
    previousOperandElement.textContent = currentOperator ? `${previousOperand} ${currentOperator}`: previousOperand;

    // Shrink font size if the number is long
    if (currentOperand.length > 9) {
        currentOperandElement.style.fontSize = '28px';
    } else if (currentOperand.length > 6) {
        currentOperandElement.style.fontSize = '38px';
    } else {
        currentOperandElement.style.fontSize = '48px';
    }

    // Highlight the active operator button while waiting for the second number
    operatorButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.value === currentOperator && shouldResetScreen);
    });
}

function appendNumber(number) {
    if (currentOperand === '0' || shouldResetScreen) {
        currentOperand = number;
        shouldResetScreen = false;
    } else if (currentOperand.length < 12) {
        currentOperand += number;
    }
    updateDisplay();
}

function appendDecimal() {
    if (shouldResetScreen) {
        currentOperand = '0.';
        shouldResetScreen = false;
    } else if (!currentOperand.includes('.')) {
        currentOperand += '.';
    }
    updateDisplay();
}

function clearAll() {
    currentOperand = '0';
    previousOperand = '';
    currentOperator = null;
    shouldResetScreen = false;
    updateDisplay();
}

function deleteDigit() {
    if (currentOperand === 'Error' || shouldResetScreen) return;
    if (currentOperand.length === 1 || (currentOperand.length === 2 && currentOperand.startsWith('-'))) {
        currentOperand = '0';
    } else {
        currentOperand = currentOperand.slice(0, -1);
    }
    updateDisplay();
}

function toggleSign() {
    if (currentOperand === '0' || currentOperand === 'Error') return;
    currentOperand = currentOperand.startsWith('-')
        ? currentOperand.slice(1)
        : '-' + currentOperand;
    updateDisplay();
}

function calculatePercent() {
    if (currentOperand === 'Error') return;
    currentOperand = (Number(currentOperand) / 100).toString();
    updateDisplay();
}

function setOperator(operator) {
    if (currentOperand === 'Error') return;
    if (currentOperator !== null && !shouldResetScreen) {
        evaluate();
    }
    previousOperand = currentOperand;
    currentOperator = operator;
    shouldResetScreen = true;
    updateDisplay();
}

function evaluate() {
    if (currentOperator === null || shouldResetScreen) return;

    const a = Number(previousOperand);
    const b = Number(currentOperand);
    let result = null;

    if (currentOperator === '+') result = a + b;
    else if (currentOperator === '−') result = a - b;
    else if (currentOperator === '×') result = a * b;
    else if (currentOperator === '÷') result = b === 0 ? null : a / b;

    if (result === null) {
        currentOperand = 'Error';
        previousOperand = '';
    } else {
        previousOperand = `${previousOperand} ${currentOperator} ${currentOperand} =`;
        currentOperand = (Math.round(result * 1e9) / 1e9).toString();
    }

    currentOperator = null;
    shouldResetScreen = true;
    updateDisplay();
}

// Event Listeners (Keypad Clicks & Keyboard)
keypadElement.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    const { action, value } = button.dataset;

    if (!action) appendNumber(value);
    else if (action === 'decimal') appendDecimal();
    else if (action === 'clear') clearAll();
    else if (action === 'delete') deleteDigit();
    else if (action === 'negate') toggleSign();
    else if (action === 'percent') calculatePercent();
    else if (action === 'operator') setOperator(value);
    else if (action === 'calculate') evaluate();
});

window.addEventListener('keydown', (event) => {
    const key = event.key;
    const keyOperators = { '+': '+', '-': '−', '*': '×', '/': '÷' };

    if (key >= '0' && key <= '9') appendNumber(key);
    else if (key === '.') appendDecimal();
    else if (key === 'Enter' || key === '=') { event.preventDefault(); evaluate(); }
    else if (key === 'Backspace') deleteDigit();
    else if (key === 'Escape' || key.toLowerCase() === 'c') clearAll();
    else if (key === '%') calculatePercent();
    else if (keyOperators[key]) { event.preventDefault(); setOperator(keyOperators[key]); }
});
