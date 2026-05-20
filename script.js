// Order management system
let cart = []; // Array to store selected items

// Menu items data
const menuItems = [
  { name: "PILAU", price: 450 },
  { name: "Margherita Pizza", price: 800 },
  { name: "Caesar Salad", price: 500 },
  { name: "Classic Cheeseburger", price: 600 },
  { name: "Salmon Sushi Roll", price: 900 },
  { name: "Chicken Tacos", price: 550 },
  { name: "Grilled Salmon", price: 1200 },
  { name: "Tomato Basil Soup", price: 400 },
  { name: "Ribeye Steak", price: 1500 },
  { name: "Chocolate Lava Cake", price: 600 }
];

// Initialize event listeners when page loads
document.addEventListener("DOMContentLoaded", function() {
  // Add click event to all Order Now buttons
  const orderButtons = document.querySelectorAll(".cta-button");
  orderButtons.forEach((button, index) => {
    button.addEventListener("click", function(e) {
      // Only process if this is from menu section
      if (this.closest('.food-card')) {
        e.preventDefault();
        openOrderModal(index);
      }
    });
  });

  // Close orderModal when X button is clicked
  const closeBtn = document.querySelector(".close-modal");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeOrderModal);
  }

  // Close checkoutModal when X button is clicked
  const closeCheckoutBtn = document.querySelector(".close-checkout");
  if (closeCheckoutBtn) {
    closeCheckoutBtn.addEventListener("click", closeCheckoutModal);
  }

  // Contact form submission handling
  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", handleContactSubmit);
  }

  // WhatsApp quick-contact buttons
  const whatsappButtons = document.querySelectorAll(".contact button");
  whatsappButtons.forEach(button => {
    button.addEventListener("click", function() {
      const phoneNumber = this.textContent.trim().replace(/\D/g, "");
      openWhatsApp(phoneNumber);
    });
  });

  // Close modal when clicking outside of it
  window.addEventListener("click", function(event) {
    const orderModal = document.getElementById("orderModal");
    const addAnotherModal = document.getElementById("addAnotherModal");
    const checkoutModal = document.getElementById("checkoutModal");
    
    if (event.target === orderModal) {
      closeOrderModal();
    }
    if (event.target === addAnotherModal) {
      closeAddAnotherModal();
    }
    if (event.target === checkoutModal) {
      closeCheckoutModal();
    }
  });
});

function handleContactSubmit(event) {
  event.preventDefault();

  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();
  const message = document.getElementById("contactMessage").value.trim();

  if (!name || !email || !message) {
    alert("Please complete all required fields before sending your message.");
    return;
  }

  if (!validateEmail(email)) {
    alert("Please enter a valid email address.");
    return;
  }

  // Normally this would submit to a server. For this static page, show a success response.
  alert(`Thank you, ${name}! Your message has been received. We will contact you soon.`);

  event.target.reset();
}

function validateEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

function openWhatsApp(phoneNumber) {
  const text = encodeURIComponent("Hello, I would like to ask about your menu and reservation options.");
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${text}`;
  window.open(whatsappUrl, "_blank");
}

function closeCheckoutModal() {
  document.getElementById("checkoutModal").style.display = "none";
}

// Open the ordering modal
function openOrderModal(itemIndex) {
  const modal = document.getElementById("orderModal");
  const itemName = document.getElementById("itemName");
  const itemPrice = document.getElementById("itemPrice");

  // Set current item details
  itemName.textContent = menuItems[itemIndex].name;
  itemPrice.textContent = "Ksh " + menuItems[itemIndex].price;
  modal.dataset.itemIndex = itemIndex;

  modal.style.display = "block";
}

// Close the ordering modal
function closeOrderModal() {
  const modal = document.getElementById("orderModal");
  modal.style.display = "none";
}

// Add item to cart
function addToCart() {
  const modal = document.getElementById("orderModal");
  const itemIndex = parseInt(modal.dataset.itemIndex);

  const item = menuItems[itemIndex];
  const cartItem = {
    name: item.name,
    price: item.price,
    total: item.price
  };

  // Check if item already exists in cart
  const existingItem = cart.find(cartItem => cartItem.name === item.name);
  if (existingItem) {
    existingItem.quantity += 1;
    existingItem.total = existingItem.price * existingItem.quantity;
  } else {
    cart.push(cartItem);
  }

  closeOrderModal();
  showAddAnotherModal();
}

// Show modal asking if user wants to add another food
function showAddAnotherModal() {
  const addAnotherModal = document.getElementById("addAnotherModal");
  addAnotherModal.style.display = "block";
}

// Close add another modal
function closeAddAnotherModal() {
  const addAnotherModal = document.getElementById("addAnotherModal");
  addAnotherModal.style.display = "none";
}

// User wants to add another food
function addAnother() {
  closeAddAnotherModal();
  // Menu will be visible, user can click another Order Now button
}

// User wants to proceed to checkout
function proceedToCheckout() {
  closeAddAnotherModal();
  showCheckout();
}

// Display checkout modal with all items and total
function showCheckout() {
  if (cart.length === 0) return;

  let cartHTML = "<h3>Your Order</h3><table class='cart-table'><tr><th>Item</th><th>Price</th><th>Qty</th><th>Total</th><th>Action</th></tr>";
  let grandTotal = 0;

  cart.forEach((item, index) => {
    cartHTML += `<tr>
      <td>${item.name}</td>
      <td>Ksh ${item.price}</td>
      <td><input type='number' min='1' value='${item.quantity}' onchange='updateQuantity(${index}, this.value)'></td>
      <td>Ksh ${item.total}</td>
      <td><button onclick='removeFromCart(${index})' class='remove-btn'>Remove</button></td>
    </tr>`;
    grandTotal += item.total;
  });

  cartHTML += `</table><h2 class='grand-total'>Total Price: Ksh ${grandTotal}</h2>`;
  cartHTML += `<button onclick='completeOrder()' class='checkout-btn'>Place Order</button>`;
  cartHTML += `<button onclick='continueShopping()' class='continue-btn'>Continue Shopping</button>`;

  const checkoutModal = document.getElementById("checkoutModal");
  const checkoutContent = document.getElementById("checkoutContent");
  checkoutContent.innerHTML = cartHTML;
  checkoutModal.style.display = "block";
}

// Update item quantity in cart
function updateQuantity(index, newQuantity) {
  const quantity = parseInt(newQuantity) || 1;
  if (quantity > 0) {
    cart[index].quantity = quantity;
    cart[index].total = cart[index].price * quantity;
    showCheckout();
  }
}
// Remove item from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  if (cart.length > 0) {
    showCheckout();
  } else {
    document.getElementById("checkoutModal").style.display = "none";
  }
}

// Complete the order
function completeOrder() {
  let grandTotal = 0;
  let orderSummary = "Order Summary:\n\n";
  
  cart.forEach(item => {
    orderSummary += `${item.name} x${item.quantity} = Ksh ${item.total}\n`;
    grandTotal += item.total;
  });

  orderSummary += `\n===\nTotal: Ksh ${grandTotal}`;

  alert(orderSummary + "\n\nThank you for your order!");
  
  // Reset cart
  cart = [];
  document.getElementById("checkoutModal").style.display = "none";
}

// Continue shopping
function continueShopping() {
  closeCheckoutModal();
} 
      