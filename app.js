// ─── Cart State ───────────────────────────────────────────────────────────────

const PRODUCTS = {
  classic: {
    id: 'classic',
    name: 'Baklas Classic',
    sub: 'Unisex / Men\'s — Matte Black',
    price: 29.99,
    color: 'classic',
  },
  rosa: {
    id: 'rosa',
    name: 'Baklas Rosa',
    sub: 'Women\'s — Dusty Pink',
    price: 29.99,
    color: 'rosa',
  },
};

let cart = {};

// ─── DOM refs ─────────────────────────────────────────────────────────────────

const cartOverlay   = document.getElementById('cart-overlay');
const cartDrawer    = document.getElementById('cart-drawer');
const cartCountEl   = document.getElementById('cart-count');
const cartBodyEl    = document.getElementById('cart-body');
const cartTotalEl   = document.getElementById('cart-total');
const subtotalEl    = document.getElementById('cart-subtotal');
const shippingEl    = document.getElementById('cart-shipping');
const checkoutBtn   = document.getElementById('checkout-btn');
const toast         = document.getElementById('toast');
const modalOverlay  = document.getElementById('modal-overlay');

// ─── Snow particles ───────────────────────────────────────────────────────────

function initSnow() {
  const container = document.querySelector('.snow-particles');
  if (!container) return;
  for (let i = 0; i < 28; i++) {
    const flake = document.createElement('div');
    flake.classList.add('flake');
    const size = Math.random() * 3 + 1;
    flake.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 12 + 8}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    container.appendChild(flake);
  }
}

// ─── Cart render ──────────────────────────────────────────────────────────────

function getCartCount() {
  return Object.values(cart).reduce((sum, q) => sum + q, 0);
}

function getCartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    return sum + (PRODUCTS[id].price * qty);
  }, 0);
}

function renderCart() {
  const count = getCartCount();
  const total = getCartTotal();

  // Nav badge
  cartCountEl.textContent = count;
  cartCountEl.classList.toggle('visible', count > 0);

  // Checkout button
  checkoutBtn.disabled = count === 0;

  // Totals
  const shipping = count > 0 ? 0 : 0;
  if (subtotalEl) subtotalEl.textContent = `$${total.toFixed(2)}`;
  if (shippingEl) shippingEl.textContent = count > 0 ? 'FREE' : '$0.00';
  if (cartTotalEl) cartTotalEl.textContent = `$${(total + shipping).toFixed(2)}`;

  // Items
  if (!cartBodyEl) return;

  if (count === 0) {
    cartBodyEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🏔️</div>
        <p>Your cart is empty.<br>Gear up for the mountain.</p>
      </div>`;
    return;
  }

  const itemsHtml = Object.entries(cart)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const p = PRODUCTS[id];
      return `
        <div class="cart-item">
          <div class="cart-item-thumb ${p.color}">
            ${p.color === 'rosa'
              ? `<svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="52" rx="38" ry="30" fill="#e8547a" opacity="0.9"/><rect x="18" y="30" width="64" height="14" rx="7" fill="#c93d62"/><circle cx="35" cy="48" r="8" fill="rgba(0,0,0,0.25)"/><circle cx="65" cy="48" r="8" fill="rgba(0,0,0,0.25)"/><rect x="44" y="44" width="12" height="10" rx="2" fill="rgba(0,0,0,0.2)"/></svg>`
              : `<svg width="32" height="32" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="50" cy="52" rx="38" ry="30" fill="#243b55" opacity="0.9"/><rect x="18" y="30" width="64" height="14" rx="7" fill="#1a2e42"/><circle cx="35" cy="48" r="8" fill="rgba(0,0,0,0.3)"/><circle cx="65" cy="48" r="8" fill="rgba(0,0,0,0.3)"/><rect x="44" y="44" width="12" height="10" rx="2" fill="rgba(0,0,0,0.25)"/></svg>`
            }
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name">${p.name}</div>
            <div class="cart-item-sub">${p.sub}</div>
          </div>
          <div class="cart-item-right">
            <div class="cart-item-price">$${(p.price * qty).toFixed(2)}</div>
            <div class="cart-item-controls">
              <button class="qty-btn" onclick="updateQty('${id}', -1)">−</button>
              <span class="qty-display">${qty}</span>
              <button class="qty-btn" onclick="updateQty('${id}', 1)">+</button>
            </div>
          </div>
        </div>`;
    }).join('');

  cartBodyEl.innerHTML = `<div class="cart-items">${itemsHtml}</div>`;
}

// ─── Cart actions ─────────────────────────────────────────────────────────────

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  showToast(id);
}

function updateQty(id, delta) {
  const newQty = (cart[id] || 0) + delta;
  if (newQty <= 0) {
    delete cart[id];
  } else {
    cart[id] = newQty;
  }
  renderCart();
}

window.updateQty = updateQty;

// ─── Cart drawer ──────────────────────────────────────────────────────────────

function openCart() {
  cartOverlay.classList.add('open');
  cartDrawer.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartOverlay.classList.remove('open');
  cartDrawer.classList.remove('open');
  document.body.style.overflow = '';
}

// ─── Toast ────────────────────────────────────────────────────────────────────

let toastTimer;

function showToast(id) {
  const p = PRODUCTS[id];
  toast.textContent = `${p.name} added to cart`;
  toast.className = 'toast show' + (id === 'rosa' ? ' pink' : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

// ─── Checkout / Stripe ────────────────────────────────────────────────────────

// Stripe publishable key — replace with your own test key
// Get yours at https://dashboard.stripe.com/test/apikeys
const STRIPE_PUBLISHABLE_KEY = 'pk_test_51PLACEHOLDER_replace_with_your_stripe_test_key';

let stripe = null;
let cardElement = null;

function openCheckoutModal() {
  if (getCartCount() === 0) return;

  // Populate order summary
  const summaryEl = document.getElementById('modal-order-items');
  if (summaryEl) {
    summaryEl.innerHTML = Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const p = PRODUCTS[id];
        return `<div class="modal-row"><span>${p.name} × ${qty}</span><span>$${(p.price * qty).toFixed(2)}</span></div>`;
      }).join('');
  }

  const modalTotalEl = document.getElementById('modal-total');
  if (modalTotalEl) {
    modalTotalEl.textContent = `$${getCartTotal().toFixed(2)}`;
  }

  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Init Stripe Elements
  if (!stripe && window.Stripe) {
    try {
      stripe = window.Stripe(STRIPE_PUBLISHABLE_KEY);
      const elements = stripe.elements({
        appearance: {
          theme: 'night',
          variables: {
            colorPrimary: '#e8547a',
            colorBackground: '#0d1b2a',
            colorText: '#f4f7fb',
            colorDanger: '#ff6b6b',
            fontFamily: 'Inter, system-ui, sans-serif',
            borderRadius: '8px',
          },
        },
      });
      cardElement = elements.create('card', {
        style: {
          base: {
            color: '#f4f7fb',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: '15px',
            '::placeholder': { color: '#5a7494' },
          },
          invalid: { color: '#ff6b6b' },
        },
      });
      cardElement.mount('#card-element');
      cardElement.on('change', (e) => {
        const errEl = document.getElementById('card-error');
        if (errEl) {
          errEl.style.display = e.error ? 'block' : 'none';
          errEl.textContent = e.error ? e.error.message : '';
        }
      });
    } catch (err) {
      showStripeUnavailable();
    }
  } else if (!window.Stripe) {
    showStripeUnavailable();
  }
}

function showStripeUnavailable() {
  const cardEl = document.getElementById('card-element');
  if (cardEl) {
    cardEl.innerHTML = `
      <div style="color: var(--slate-light); font-size: 0.82rem; line-height: 1.6; padding: 0.25rem 0;">
        <strong style="color: var(--white);">Stripe test mode demo</strong><br>
        Add your Stripe publishable key to <code style="color: var(--pink); font-size: 0.78rem;">app.js</code>
        to enable payments. Get a free test key at
        <code style="color: var(--slate-light); font-size: 0.78rem;">dashboard.stripe.com/test/apikeys</code>
      </div>`;
  }
}

function closeCheckoutModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

async function handlePayment(e) {
  e.preventDefault();

  if (!stripe || !cardElement) {
    showStripeUnavailable();
    return;
  }

  const payBtn = document.getElementById('pay-btn');
  const errEl  = document.getElementById('card-error');
  const nameEl = document.getElementById('card-name');

  payBtn.disabled = true;
  payBtn.innerHTML = '<span class="spinner"></span> Processing…';

  const { paymentMethod, error } = await stripe.createPaymentMethod({
    type: 'card',
    card: cardElement,
    billing_details: { name: nameEl?.value || 'Test User' },
  });

  if (error) {
    if (errEl) {
      errEl.textContent = error.message;
      errEl.style.display = 'block';
    }
    payBtn.disabled = false;
    payBtn.textContent = `Pay $${getCartTotal().toFixed(2)}`;
    return;
  }

  // In a real app, send paymentMethod.id to your server to complete charge.
  // For demo purposes, we show a success state.
  console.log('Stripe PaymentMethod created:', paymentMethod.id);
  showOrderSuccess();
}

function showOrderSuccess() {
  const modal = document.querySelector('.modal');
  if (!modal) return;
  modal.innerHTML = `
    <div style="text-align: center; padding: 1rem 0;">
      <div style="font-size: 3rem; margin-bottom: 1rem;">🎿</div>
      <h2 style="font-size: 1.3rem; font-weight: 800; margin-bottom: 0.75rem;">Order confirmed!</h2>
      <p style="color: var(--slate-light); font-size: 0.9rem; margin-bottom: 2rem; line-height: 1.6;">
        Your Baklas are on their way to the mountain.<br>
        Stay warm out there.
      </p>
      <button onclick="resetAfterOrder()" style="
        padding: 0.85rem 2rem;
        background: var(--pink);
        color: white;
        border: none;
        border-radius: 8px;
        font-size: 0.9rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        cursor: pointer;
        text-transform: uppercase;
      ">Back to shop</button>
    </div>`;
}

function resetAfterOrder() {
  cart = {};
  stripe = null;
  cardElement = null;
  renderCart();
  closeCheckoutModal();
  closeCart();
  // Reset modal html for next time
  setTimeout(() => {
    location.reload();
  }, 300);
}

window.resetAfterOrder = resetAfterOrder;

// ─── Event listeners ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  initSnow();
  renderCart();

  // Nav cart button
  document.getElementById('nav-cart-btn')?.addEventListener('click', openCart);

  // Cart overlay click
  cartOverlay?.addEventListener('click', closeCart);

  // Cart close button
  document.getElementById('cart-close-btn')?.addEventListener('click', closeCart);

  // Checkout button
  checkoutBtn?.addEventListener('click', () => {
    closeCart();
    setTimeout(openCheckoutModal, 350);
  });

  // Modal close
  document.getElementById('modal-cancel')?.addEventListener('click', closeCheckoutModal);
  modalOverlay?.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeCheckoutModal();
  });

  // Payment form
  document.getElementById('stripe-form')?.addEventListener('submit', handlePayment);

  // Add to cart buttons
  document.querySelectorAll('[data-product]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.product;
      addToCart(id);
    });
  });

  // Hero CTA scroll
  document.getElementById('shop-now-btn')?.addEventListener('click', () => {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
  });

  // Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      closeCheckoutModal();
    }
  });
});
