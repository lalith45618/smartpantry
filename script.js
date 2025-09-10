// script.js

// Get references to DOM elements
const itemForm = document.getElementById('item-form');
const itemNameInput = document.getElementById('item-name');
const expiryDateInput = document.getElementById('expiry-date');
const itemList = document.getElementById('item-list');
const suggestionsArea = document.getElementById('suggestions-area');

// Load items from localStorage or initialize as empty array
let pantryItems = JSON.parse(localStorage.getItem('pantryItems')) || [];

// Function to save items to localStorage
function saveItems() {
  localStorage.setItem('pantryItems', JSON.stringify(pantryItems));
}

// Function to display items in the list
function renderItems() {
  itemList.innerHTML = '';

  if (pantryItems.length === 0) {
    itemList.innerHTML = '<li>No items in your fridge yet.</li>';
    suggestionsArea.innerHTML = '';
    return;
  }

  pantryItems.forEach((item, index) => {
    const li = document.createElement('li');

    const today = new Date().toISOString().split('T')[0];
    const isExpiring = item.expiryDate <= today;

    li.innerHTML = `
      <span>${item.name} - Expires: ${item.expiryDate}</span>
      <button onclick="removeItem(${index})">Remove</button>
    `;

    if (isExpiring) {
      li.classList.add('expiring-soon');
    }

    itemList.appendChild(li);
  });

  showSuggestions();
}

// Function to remove an item by index
function removeItem(index) {
  pantryItems.splice(index, 1);
  saveItems();
  renderItems();
}

// Function to show smart suggestions based on items
function showSuggestions() {
  suggestionsArea.innerHTML = '';

  if (pantryItems.length === 0) {
    suggestionsArea.innerHTML = '<p>Add items to get suggestions!</p>';
    return;
  }

  // Find items expiring within 3 days
  const today = new Date();
  const nearExpiryItems = pantryItems.filter(item => {
    const expiry = new Date(item.expiryDate);
    const diff = (expiry - today) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= 3;
  });

  if (nearExpiryItems.length > 0) {
    suggestionsArea.innerHTML = '<h4>Items expiring soon:</h4>';
    nearExpiryItems.forEach(item => {
      const p = document.createElement('p');
      p.textContent = `${item.name} (expires on ${item.expiryDate})`;
      suggestionsArea.appendChild(p);
    });
  } else {
    suggestionsArea.innerHTML = '<p>All items are in good shape!</p>';
  }
}

// Handle form submission
itemForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = itemNameInput.value.trim();
  const expiryDate = expiryDateInput.value;

  if (!name || !expiryDate) {
    alert('Please fill in all fields.');
    return;
  }

  pantryItems.push({ name, expiryDate });
  saveItems();
  renderItems();

  // Reset form
  itemForm.reset();
});

// Initial render when page loads
renderItems();
