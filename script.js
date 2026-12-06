const FALLBACK_PRODUCTS = [
  {
    image: {
      thumbnail: './assets/images/image-waffle-thumbnail.jpg',
      mobile: './assets/images/image-waffle-mobile.jpg',
      tablet: './assets/images/image-waffle-tablet.jpg',
      desktop: './assets/images/image-waffle-desktop.jpg'
    },
    name: 'Waffle with Berries',
    category: 'Waffle',
    price: 6.5
  },
  {
    image: {
      thumbnail: './assets/images/image-creme-brulee-thumbnail.jpg',
      mobile: './assets/images/image-creme-brulee-mobile.jpg',
      tablet: './assets/images/image-creme-brulee-tablet.jpg',
      desktop: './assets/images/image-creme-brulee-desktop.jpg'
    },
    name: 'Vanilla Bean Crème Brûlée',
    category: 'Crème Brûlée',
    price: 7.0
  },
  {
    image: {
      thumbnail: './assets/images/image-macaron-thumbnail.jpg',
      mobile: './assets/images/image-macaron-mobile.jpg',
      tablet: './assets/images/image-macaron-tablet.jpg',
      desktop: './assets/images/image-macaron-desktop.jpg'
    },
    name: 'Macaron Mix of Five',
    category: 'Macaron',
    price: 8.0
  },
  {
    image: {
      thumbnail: './assets/images/image-tiramisu-thumbnail.jpg',
      mobile: './assets/images/image-tiramisu-mobile.jpg',
      tablet: './assets/images/image-tiramisu-tablet.jpg',
      desktop: './assets/images/image-tiramisu-desktop.jpg'
    },
    name: 'Classic Tiramisu',
    category: 'Tiramisu',
    price: 5.5
  },
  {
    image: {
      thumbnail: './assets/images/image-baklava-thumbnail.jpg',
      mobile: './assets/images/image-baklava-mobile.jpg',
      tablet: './assets/images/image-baklava-tablet.jpg',
      desktop: './assets/images/image-baklava-desktop.jpg'
    },
    name: 'Pistachio Baklava',
    category: 'Baklava',
    price: 4.0
  },
  {
    image: {
      thumbnail: './assets/images/image-meringue-thumbnail.jpg',
      mobile: './assets/images/image-meringue-mobile.jpg',
      tablet: './assets/images/image-meringue-tablet.jpg',
      desktop: './assets/images/image-meringue-desktop.jpg'
    },
    name: 'Lemon Meringue Pie',
    category: 'Pie',
    price: 5.0
  },
  {
    image: {
      thumbnail: './assets/images/image-cake-thumbnail.jpg',
      mobile: './assets/images/image-cake-mobile.jpg',
      tablet: './assets/images/image-cake-tablet.jpg',
      desktop: './assets/images/image-cake-desktop.jpg'
    },
    name: 'Red Velvet Cake',
    category: 'Cake',
    price: 4.5
  },
  {
    image: {
      thumbnail: './assets/images/image-brownie-thumbnail.jpg',
      mobile: './assets/images/image-brownie-mobile.jpg',
      tablet: './assets/images/image-brownie-tablet.jpg',
      desktop: './assets/images/image-brownie-desktop.jpg'
    },
    name: 'Salted Caramel Brownie',
    category: 'Brownie',
    price: 4.5
  },
  {
    image: {
      thumbnail: './assets/images/image-panna-cotta-thumbnail.jpg',
      mobile: './assets/images/image-panna-cotta-mobile.jpg',
      tablet: './assets/images/image-panna-cotta-tablet.jpg',
      desktop: './assets/images/image-panna-cotta-desktop.jpg'
    },
    name: 'Vanilla Panna Cotta',
    category: 'Panna Cotta',
    price: 6.5
  }
];

const productGridEl = document.getElementById('product-grid');
const cartCountEl = document.getElementById('cart-count');
const cartContentEl = document.getElementById('cart-content');
const modalBackdropEl = document.getElementById('order-modal-backdrop');
const modalEl = document.getElementById('order-modal');
const modalItemsListEl = document.getElementById('modal-items-list');
const modalOrderTotalEl = document.getElementById('modal-order-total');
const startNewOrderBtn = document.getElementById('start-new-order-btn');

let products = [];
// Map of productIndex -> quantity
const cart = new Map();
let lastFocusedElement = null;

function formatCurrency(value) {
  return `$${Number(value).toFixed(2)}`;
}

async function loadProducts() {
  try {
    const response = await fetch('./data.json');
    if (!response.ok) throw new Error('Network response was not ok');
    products = await response.json();
  } catch {
    // Fallback if opened via file:// protocol without a local server
    products = FALLBACK_PRODUCTS;
  }
  renderProducts();
  renderCart();
}

function getQuantity(index) {
  return cart.get(index) || 0;
}

function setQuantity(index, nextQty, focusTarget = null) {
  if (nextQty <= 0) {
    cart.delete(index);
  } else {
    cart.set(index, nextQty);
  }
  renderProducts();
  renderCart();

  if (focusTarget) {
    const targetEl = productGridEl.querySelector(focusTarget);
    if (targetEl) targetEl.focus();
  }
}

function renderProducts() {
  productGridEl.innerHTML = '';

  products.forEach((product, index) => {
    const qty = getQuantity(index);
    const isSelected = qty > 0;

    const card = document.createElement('article');
    card.className = `product-card${isSelected ? ' is-selected' : ''}`;
    card.setAttribute('role', 'listitem');

    const actionHtml = isSelected
      ? `
        <div class="quantity-stepper" role="group" aria-label="Quantity controls for ${product.name}">
          <button
            type="button"
            class="qty-btn"
            data-action="decrement"
            data-index="${index}"
            aria-label="Decrease quantity of ${product.name}"
          >
            <img src="./assets/images/icon-decrement-quantity.svg" alt="">
          </button>
          <span class="qty-value" aria-live="polite">${qty}</span>
          <button
            type="button"
            class="qty-btn"
            data-action="increment"
            data-index="${index}"
            aria-label="Increase quantity of ${product.name}"
          >
            <img src="./assets/images/icon-increment-quantity.svg" alt="">
          </button>
        </div>
      `
      : `
        <button
          type="button"
          class="add-to-cart-btn"
          data-action="add"
          data-index="${index}"
          aria-label="Add ${product.name} to cart"
        >
          <img src="./assets/images/icon-add-to-cart.svg" alt="" width="20" height="20">
          <span>Add to Cart</span>
        </button>
      `;

    card.innerHTML = `
      <div class="product-media">
        <picture class="product-picture">
          <source media="(min-width: 64rem)" srcset="${product.image.desktop}">
          <source media="(min-width: 40rem)" srcset="${product.image.tablet}">
          <img
            src="${product.image.mobile}"
            alt="${product.name}"
            class="product-image"
            loading="lazy"
          >
        </picture>
        <div class="product-action-wrapper">
          ${actionHtml}
        </div>
      </div>
      <p class="product-category">${product.category}</p>
      <h2 class="product-name">${product.name}</h2>
      <p class="product-price">${formatCurrency(product.price)}</p>
    `;

    productGridEl.appendChild(card);
  });
}

function getCartSummary() {
  let totalItems = 0;
  let totalPrice = 0;
  const items = [];

  cart.forEach((qty, index) => {
    const product = products[index];
    if (!product) return;
    const subtotal = product.price * qty;
    totalItems += qty;
    totalPrice += subtotal;
    items.push({ index, product, qty, subtotal });
  });

  return { totalItems, totalPrice, items };
}

function renderCart() {
  const { totalItems, totalPrice, items } = getCartSummary();
  cartCountEl.textContent = totalItems;

  if (items.length === 0) {
    cartContentEl.innerHTML = `
      <div class="cart-empty">
        <img
          src="./assets/images/illustration-empty-cart.svg"
          alt=""
          width="128"
          height="128"
        >
        <p class="cart-empty-text">Your added items will appear here</p>
      </div>
    `;
    return;
  }

  const listItemsHtml = items
    .map(
      ({ index, product, qty, subtotal }) => `
      <li class="cart-item">
        <div class="cart-item-info">
          <p class="cart-item-name">${product.name}</p>
          <div class="cart-item-meta">
            <span class="cart-item-qty">${qty}x</span>
            <span class="cart-item-unit">@ ${formatCurrency(product.price)}</span>
            <span class="cart-item-subtotal">${formatCurrency(subtotal)}</span>
          </div>
        </div>
        <button
          type="button"
          class="remove-item-btn"
          data-action="remove"
          data-index="${index}"
          aria-label="Remove ${product.name} from cart"
        >
          <img src="./assets/images/icon-remove-item.svg" alt="">
        </button>
      </li>
    `
    )
    .join('');

  cartContentEl.innerHTML = `
    <ul class="cart-items">${listItemsHtml}</ul>
    <div class="cart-total-row">
      <span class="cart-total-label">Order Total</span>
      <strong class="cart-total-amount">${formatCurrency(totalPrice)}</strong>
    </div>
    <div class="carbon-banner">
      <img src="./assets/images/icon-carbon-neutral.svg" alt="" width="20" height="20">
      <span>This is a <strong>carbon-neutral</strong> delivery</span>
    </div>
    <button type="button" id="confirm-order-btn" class="btn-primary btn-full">
      Confirm Order
    </button>
  `;
}

function openConfirmationModal() {
  const { totalPrice, items } = getCartSummary();
  if (items.length === 0) return;

  lastFocusedElement = document.activeElement;

  modalItemsListEl.innerHTML = items
    .map(
      ({ product, qty, subtotal }) => `
      <li class="modal-item">
        <div class="modal-item-left">
          <img
            src="${product.image.thumbnail}"
            alt="${product.name}"
            class="modal-item-thumb"
          >
          <div class="modal-item-details">
            <p class="modal-item-name">${product.name}</p>
            <div class="modal-item-pricing">
              <span class="modal-item-qty">${qty}x</span>
              <span class="modal-item-unit">@ ${formatCurrency(product.price)}</span>
            </div>
          </div>
        </div>
        <span class="modal-item-subtotal">${formatCurrency(subtotal)}</span>
      </li>
    `
    )
    .join('');

  modalOrderTotalEl.textContent = formatCurrency(totalPrice);
  modalBackdropEl.hidden = false;
  document.body.style.overflow = 'hidden';
  startNewOrderBtn.focus();
}

function closeConfirmationModal({ resetCart = false } = {}) {
  modalBackdropEl.hidden = true;
  document.body.style.overflow = '';

  if (resetCart) {
    cart.clear();
    renderProducts();
    renderCart();
    const firstAddBtn = productGridEl.querySelector('.add-to-cart-btn');
    if (firstAddBtn) {
      firstAddBtn.focus();
    }
  } else if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

// Product grid clicks (Add, Increment, Decrement)
productGridEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const index = Number(button.dataset.index);
  const action = button.dataset.action;
  const currentQty = getQuantity(index);

  if (action === 'add') {
    setQuantity(index, 1, `.qty-btn[data-action="increment"][data-index="${index}"]`);
  } else if (action === 'increment') {
    setQuantity(index, currentQty + 1, `.qty-btn[data-action="increment"][data-index="${index}"]`);
  } else if (action === 'decrement') {
    const nextQty = currentQty - 1;
    const focusSelector =
      nextQty > 0
        ? `.qty-btn[data-action="decrement"][data-index="${index}"]`
        : `.add-to-cart-btn[data-index="${index}"]`;
    setQuantity(index, nextQty, focusSelector);
  }
});

// Cart panel clicks (Remove item, Confirm Order)
cartContentEl.addEventListener('click', (event) => {
  const removeBtn = event.target.closest('button[data-action="remove"]');
  if (removeBtn) {
    const index = Number(removeBtn.dataset.index);
    setQuantity(index, 0, `.add-to-cart-btn[data-index="${index}"]`);
    return;
  }

  const confirmBtn = event.target.closest('#confirm-order-btn');
  if (confirmBtn) {
    openConfirmationModal();
  }
});

// Start New Order button
startNewOrderBtn.addEventListener('click', () => {
  closeConfirmationModal({ resetCart: true });
});

// Keyboard navigation: Escape closes modal, Tab traps inside modal
document.addEventListener('keydown', (event) => {
  if (modalBackdropEl.hidden) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeConfirmationModal({ resetCart: false });
    return;
  }

  if (event.key === 'Tab') {
    const focusable = modalEl.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

loadProducts();