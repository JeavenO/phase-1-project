// Get references to HTML elements
const form = document.getElementById('transaction-form');
const list = document.getElementById('transaction-list');
const incomeTotal = document.getElementById('income-total');
const expenseTotal = document.getElementById('expense-total');
const balance = document.getElementById('balance');

// API endpoint for JSON Server
const API_URL = 'http://localhost:3000/transactions';

// Handle form submission to add a new transaction
// Default form behavior
form.addEventListener('submit', async (e) => {
  e.preventDefault();


  // Create a new transaction object
  const transaction = {
    type: document.getElementById('type').value,
    amount: parseFloat(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    note: document.getElementById('note').value,
    date: new Date().toISOString().split('T')[0]
  };

   // Send transaction to backend
  await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(transaction)
  });

  // Reset form and reload transactions
  form.reset();
  form.onsubmit = defaultSubmit;
  loadTransactions();
});

// Load and display transactions
async function loadTransactions(filter = 'all') {
  const res = await fetch(API_URL);
  const data = await res.json();

  list.innerHTML = '';
  let income = 0;
  let expense = 0;

   // Filter transactions if needed
  const filtered = data.filter(tx => {
    if (filter === 'income') return tx.type === 'income';
    if (filter === 'expense') return tx.type === 'expense';
    return true;
  });

  
  // Loop through transactions and display them
  filtered.forEach(tx => {
    // Debug log to verify each transaction
    console.log(`Type: ${tx.type}, Amount: ${tx.amount}`);

    const li = document.createElement('li');
    li.textContent = `${tx.date} - ${tx.type.toUpperCase()}: ${tx.category} - ${tx.amount} KES (${tx.note})`;

    
        // Edit button
    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => editTransaction(tx);

    
     // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = async () => {
      await fetch(`${API_URL}/${tx.id}`, { method: 'DELETE' });
      loadTransactions(filter);
    };

    li.append(editBtn, deleteBtn);
    list.appendChild(li);

    
    // Add to totals
    if (tx.type === 'income') {
      income += tx.amount;
    } else if (tx.type === 'expense') {
      expense += tx.amount;
    }
  });

  
  // Update summary totals
  incomeTotal.textContent = income;
  expenseTotal.textContent = expense;
  balance.textContent = income - expense;
}


// Edit an existing transaction
function editTransaction(tx) {
  document.getElementById('type').value = tx.type;
  document.getElementById('amount').value = tx.amount;
  document.getElementById('category').value = tx.category;
  document.getElementById('note').value = tx.note;

  form.onsubmit = async (e) => {
    e.preventDefault();

    const updated = {
      type: document.getElementById('type').value,
      amount: parseFloat(document.getElementById('amount').value),
      category: document.getElementById('category').value,
      note: document.getElementById('note').value,
      date: tx.date
    };

    await fetch(`${API_URL}/${tx.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated)
    });

    form.reset();
    form.onsubmit = defaultSubmit;
    loadTransactions();
  };
}

const defaultSubmit = form.onsubmit;

// Filter buttons
document.getElementById('show-all').addEventListener('click', () => loadTransactions('all'));
document.getElementById('show-income').addEventListener('click', () => loadTransactions('income'));
document.getElementById('show-expense').addEventListener('click', () => loadTransactions('expense'));

// Dark mode toggle
document.getElementById('toggle-theme').addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
});

loadTransactions();
