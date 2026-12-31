const menuGrid = document.querySelector('#menu-grid');
const menuCards = [...document.querySelectorAll('.menu-card')];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const cartDrawer = document.querySelector('#cart-drawer');
const backdrop = document.querySelector('.drawer-backdrop');
const cartItems = document.querySelector('.cart-items');
const emptyCart = document.querySelector('.empty-cart');
const cartSummary = document.querySelector('.cart-summary');
const cartCount = document.querySelector('.cart-count');
const toast = document.querySelector('.toast');
const cart = new Map();
let toastTimer;
let lastFocusedElement;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2200);
}

function openCart() {
  lastFocusedElement = document.activeElement;
  cartDrawer.inert = false;
  cartDrawer.setAttribute('aria-hidden', 'false');
  backdrop.hidden = false;
  document.body.classList.add('drawer-open');
  requestAnimationFrame(() => cartDrawer.classList.add('is-open'));
  cartDrawer.querySelector('.drawer-close').focus();
}

function closeCart() {
  cartDrawer.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartDrawer.inert = true;
  backdrop.hidden = true;
  document.body.classList.remove('drawer-open');
  lastFocusedElement?.focus();
}

function addToCart(card) {
  const { id, name, price, image } = card.dataset;
  const existing = cart.get(id);
  cart.set(id, existing ? { ...existing, quantity: existing.quantity + 1 } : {
    id, name, price: Number(price), image, quantity: 1,
  });
  renderCart();
  showToast(`${name} added to your order`);
}

function changeQuantity(id, amount) {
  const item = cart.get(id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart.delete(id);
  renderCart();
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function renderCart() {
  const items = [...cart.values()];
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const delivery = itemCount ? 2.5 : 0;
  cartCount.textContent = itemCount;
  cartCount.setAttribute('aria-label', `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in order`);
  emptyCart.hidden = itemCount > 0;
  cartSummary.hidden = itemCount === 0;
  cartItems.innerHTML = items.map((item) => `
    <article class="cart-line">
      <img src="${item.image}" alt="" loading="lazy">
      <div><h3>${item.name}</h3><span class="line-price">${formatCurrency(item.price)} each</span>
        <div class="quantity-control" aria-label="Quantity for ${item.name}">
          <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Remove one ${item.name}">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" data-id="${item.id}" aria-label="Add one ${item.name}">+</button>
        </div>
      </div>
      <span class="line-total">${formatCurrency(item.price * item.quantity)}</span>
    </article>`).join('');
  document.querySelector('.subtotal-value').textContent = formatCurrency(subtotal);
  document.querySelector('.tax-value').textContent = formatCurrency(tax);
  document.querySelector('.delivery-value').textContent = formatCurrency(delivery);
  document.querySelector('.total-value').textContent = formatCurrency(subtotal + tax + delivery);
}

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selected = button.dataset.filter;
    filterButtons.forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle('active', isActive);
      filter.setAttribute('aria-pressed', String(isActive));
    });
    menuCards.forEach((card) => {
      card.hidden = selected !== 'all' && card.dataset.category !== selected;
    });
  });
});

menuGrid.addEventListener('click', (event) => {
  const button = event.target.closest('.quick-add');
  if (button) addToCart(button.closest('.menu-card'));
});

document.querySelector('.cart-trigger').addEventListener('click', openCart);
document.querySelector('.drawer-close').addEventListener('click', closeCart);
backdrop.addEventListener('click', closeCart);
document.querySelector('.browse-menu').addEventListener('click', () => {
  closeCart();
  document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' });
});
cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (button) changeQuantity(button.dataset.id, button.dataset.action === 'increase' ? 1 : -1);
});
document.querySelector('.checkout-button').addEventListener('click', () => {
  showToast('Thanks! Your order preview is ready.');
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && cartDrawer.classList.contains('is-open')) closeCart();
});

const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.primary-nav');
menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  primaryNav.classList.toggle('is-open', !isOpen);
});
primaryNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation');
    primaryNav.classList.remove('is-open');
  });
});
