let expenses = [];

document.addEventListener("DOMContentLoaded", function () {
    const nameInput = document.getElementById("name");
    const amountInput = document.getElementById("amount");

    // Move to Amount field when Enter is pressed in the Name field
    nameInput.addEventListener("keypress", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            amountInput.focus();
        }
    });

    // Add Expense when Enter is pressed in the Amount field
    amountInput.addEventListener("keypress", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            addExpense();
        }
    });
});

function addExpense() {
    let name = document.getElementById('name').value.trim();
    let amount = parseFloat(document.getElementById('amount').value);

    if (name === "" || isNaN(amount) || amount <= 0) {
        alert("Please enter valid details!");
        return;
    }

    let existingPerson = expenses.find(exp => exp.name === name);
    if (existingPerson) {
        existingPerson.amount += amount;
    } else {
        expenses.push({ name, amount });
    }

    document.getElementById('name').value = "";
    document.getElementById('amount').value = "";
    document.getElementById('name').focus();

    displayExpenses();
}

function displayExpenses() {
    let expenseList = document.getElementById('expense-list');
    expenseList.innerHTML = "";

    expenses.forEach((expense, index) => {
        let li = document.createElement('li');
        li.innerHTML = `${expense.name} - ₹${expense.amount.toFixed(2)}
                        <button onclick="removeExpense(${index})">❌</button>`;
        expenseList.appendChild(li);
    });
}

function removeExpense(index) {
    expenses.splice(index, 1);
    displayExpenses();
}

function calculateSplit() {
    if (expenses.length === 0) {
        alert("No expenses to split!");
        return;
    }

    let totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    let perPerson = totalAmount / expenses.length;
    let balances = {};

    expenses.forEach(exp => {
        balances[exp.name] = (balances[exp.name] || 0) + (exp.amount - perPerson);
    });

    let transactions = [];
    let payers = Object.entries(balances).filter(([_, bal]) => bal < 0);
    let receivers = Object.entries(balances).filter(([_, bal]) => bal > 0);

    payers.forEach(([payer, amountOwed]) => {
        receivers.forEach(([receiver, amountToReceive]) => {
            if (amountToReceive > 0) {
                let amount = Math.min(Math.abs(amountOwed), amountToReceive);
                transactions.push({
                    payer: payer,
                    receiver: receiver,
                    amount: amount.toFixed(2)
                });
                balances[payer] += amount;
                balances[receiver] -= amount;
            }
        });
    });

    let history = JSON.parse(localStorage.getItem("transactionHistory")) || [];
    transactions.forEach(t => {
        history.push(`${t.payer} ➡️ ${t.receiver}: ₹${t.amount}`);
    });

    localStorage.setItem("transactionHistory", JSON.stringify(history));
    localStorage.setItem("splitResults", JSON.stringify(transactions));
    window.location.href = "result.html";
}
