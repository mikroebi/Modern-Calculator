// A class to manage the calculator's state and operations
class Calculator {
    // DOM Elements - using a more robust type that can be null
    private currentOperandTextElement: HTMLElement | null;
    private previousOperandTextElement: HTMLElement | null;

    // State
    private currentOperand: string = '0';
    private previousOperand: string = '';
    private operation: string | null = null;
    private shouldResetScreen: boolean = false;

    constructor() {
        // Get references to the display elements
        this.currentOperandTextElement = document.querySelector('[data-current-operand]');
        this.previousOperandTextElement = document.querySelector('[data-previous-operand]');

        // **SAFETY CHECK**: Stop if elements are not found
        if (!this.currentOperandTextElement || !this.previousOperandTextElement) {
            console.error(
                "Calculator Error: Display elements not found. " +
                "Make sure your HTML has elements with 'data-current-operand' and 'data-previous-operand' attributes."
            );
            return; // Exit the constructor if setup fails
        }

        // Add event listener to the parent of all buttons
        const buttonsContainer = document.querySelector('.calculator-grid');
        if (buttonsContainer) {
            buttonsContainer.addEventListener('click', (event) => this.handleClick(event));
        } else {
            console.error("Calculator Error: Button grid not found.");
        }

        this.updateDisplay();
    }

    private handleClick(event: MouseEvent) {
        const target = event.target as HTMLButtonElement;
        if (!target.matches('button')) return;

        // Handle different button types
        if (target.dataset.action) {
            this.handleAction(target.dataset.action);
        } else if (target.dataset.value) {
            this.handleValue(target.dataset.value);
        }
    }

    private handleAction(action: string) {
        switch (action) {
            case 'all-clear':
                this.clear();
                break;
            case 'delete':
                this.delete();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'sin':
            case 'cos':
            case 'tan':
            case 'log':
            case 'ln':
            case 'sqrt':
            case 'square':
                this.applyScientificFunction(action);
                break;
            case 'pi':
                this.appendNumber(Math.PI.toString());
                break;
        }
    }

    private handleValue(value: string) {
        if (['+', '-', '*', '/', '%'].includes(value)) {
            this.chooseOperation(value);
        } else if (value === '=') {
            this.compute();
        } else {
            this.appendNumber(value);
        }
    }

    private appendNumber(number: string) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        if (number === '.' && this.currentOperand.includes('.')) return;
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
        this.updateDisplay();
    }

    private chooseOperation(operation: string) {
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.shouldResetScreen = true;
    }

    private compute() {
        let computation: number;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '*':
                computation = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.currentOperand = 'Error';
                    this.updateDisplay();
                    this.shouldResetScreen = true;
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }

        this.currentOperand = this.formatNumber(computation);
        this.operation = null;
        this.previousOperand = '';
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    private applyScientificFunction(func: string) {
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;

        let result: number;
        switch (func) {
            case 'sin':
                result = Math.sin(current * (Math.PI / 180)); // Assume degrees
                break;
            case 'cos':
                result = Math.cos(current * (Math.PI / 180)); // Assume degrees
                break;
            case 'tan':
                result = Math.tan(current * (Math.PI / 180)); // Assume degrees
                break;
            case 'log':
                result = Math.log10(current);
                break;
            case 'ln':
                result = Math.log(current);
                break;
            case 'sqrt':
                result = Math.sqrt(current);
                break;
            case 'square':
                result = Math.pow(current, 2);
                break;
            default:
                return;
        }

        if (isNaN(result)) {
            this.currentOperand = 'Error';
        } else {
            this.currentOperand = this.formatNumber(result);
        }
        
        this.shouldResetScreen = true;
        this.updateDisplay();
    }

    private delete() {
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') this.currentOperand = '0';
        this.updateDisplay();
    }

    private clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = null;
        this.updateDisplay();
    }
    
    private toggleSign() {
        this.currentOperand = (parseFloat(this.currentOperand) * -1).toString();
        this.updateDisplay();
    }

    private formatNumber(number: number): string {
        // Use toLocaleString for better number formatting
        const stringNumber = number.toLocaleString('en');
        // If the number is an integer, don't show decimal places
        return stringNumber;
    }

    private updateDisplay() {
        if (this.currentOperandTextElement) {
            this.currentOperandTextElement.innerText = this.currentOperand;
        }
        if (this.previousOperandTextElement) {
            if (this.operation != null) {
                this.previousOperandTextElement.innerText = 
                    `${this.previousOperand} ${this.getOperatorSymbol(this.operation)}`;
            } else {
                this.previousOperandTextElement.innerText = '';
            }
        }
    }

    private getOperatorSymbol(op: string): string {
        switch (op) {
            case '*': return '×';
            case '/': return '÷';
            case '-': return '−';
            default: return op;
        }
    }
}

// Initialize the calculator when the script loads
new Calculator();