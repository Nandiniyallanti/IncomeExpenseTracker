
// Get HTML elements
const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");
const transactionList = document.getElementById("transaction-list");
const errorMessage = document.getElementById("error-message");

// Load saved transactions from localStorage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Set today's date automatically
dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions
const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};

// Display summary
const updateSummary = () => {
    const income = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expenses = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = income - expenses;

    totalIncome.textContent = `₹${income.toFixed(2)}`;
    totalExpenses.textContent = `₹${expenses.toFixed(2)}`;
    balanceElement.textContent = `₹${balance.toFixed(2)}`;
};

// Display transactions
const displayTransactions = () => {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No transactions yet. Add your first transaction!";
        transactionList.appendChild(emptyMessage);
        updateSummary();
        return;
    }

    transactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = `transaction-item ${transaction.type}`;

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent = `${transaction.category} | ${transaction.date}`;

        info.append(title, details);

        const amount = document.createElement("span");
        amount.className = `transaction-amount ${
            transaction.type === "income" ? "income-text" : "expense-text"
        }`;

        const sign = transaction.type === "income" ? "+" : "-";
        amount.textContent = `${sign}₹${transaction.amount.toFixed(2)}`;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        item.append(info, amount, deleteButton);
        transactionList.appendChild(item);
    });

    updateSummary();
};

// Add transaction
transactionForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validate form
    if (!description || !amountInput.value || !type || !category || !date) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be a positive number.";
        return;
    }

    if (date > new Date().toISOString().split("T")[0]) {
        errorMessage.textContent = "Date cannot be in the future.";
        return;
    }

    errorMessage.textContent = "";

    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();
    displayTransactions();

    transactionForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];
});

// Delete transaction
const deleteTransaction = (id) => {
    transactions = transactions.filter(transaction => transaction.id !== id);

    saveTransactions();
    displayTransactions();
};

// Display saved transactions when page loads
displayTransactions();
