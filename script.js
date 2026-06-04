/* ================================================================
   GLOW — Premium Skincare E-Commerce
   Interactive JavaScript
   ================================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ====== DOM ELEMENTS ======
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const cartBtn = document.getElementById('cartBtn');
  const cartBadge = document.getElementById('cartBadge');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartClose = document.getElementById('cartClose');
  const cartItemsEl = document.getElementById('cartItems');
  const cartFooter = document.getElementById('cartFooter');
  const cartTotalEl = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const productsGrid = document.getElementById('productsGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const categoryCards = document.querySelectorAll('.category-card');
  const contactForm = document.getElementById('contactForm');

  // ====== CART STATE ======
  let cart = [];

  // ====== UTILITIES ======
  function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
  }

  // ====== NAVBAR SCROLL EFFECT ======
  function handleNavScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // ====== MOBILE MENU TOGGLE ======
  hamburgerBtn.addEventListener('click', () => {
    hamburgerBtn.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navMenu.querySelectorAll('.navbar__link').forEach(link => {
    link.addEventListener('click', () => {
      hamburgerBtn.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // ====== SMOOTH SCROLL FOR ANCHOR LINKS ======
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = navbar.offsetHeight;
        const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({ top: targetPos, behavior: 'smooth' });
      }
    });
  });

  // ====== PRODUCT FILTERING ======
  function filterProducts(category) {
    const productCards = productsGrid.querySelectorAll('.product-card');

    productCards.forEach((card, index) => {
      const cardCategory = card.dataset.category;
      const shouldShow = category === 'all' || cardCategory === category;

      if (shouldShow) {
        card.classList.remove('hidden');
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
          card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        }, index * 60);
      } else {
        card.classList.add('hidden');
      }
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterProducts(btn.dataset.filter);
    });
  });

  // ====== CATEGORY CARDS — CLICK TO FILTER ======
  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      const filter = card.dataset.filter;
      const bestsellersSection = document.getElementById('bestsellers');
      const navHeight = navbar.offsetHeight;

      // Scroll to bestsellers
      const targetPos = bestsellersSection.getBoundingClientRect().top + window.scrollY - navHeight - 20;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });

      // Activate corresponding filter button
      setTimeout(() => {
        filterBtns.forEach(btn => {
          btn.classList.remove('active');
          if (btn.dataset.filter === filter) {
            btn.classList.add('active');
          }
        });
        filterProducts(filter);
      }, 500);
    });
  });

  // ====== CART FUNCTIONS ======
  function openCart() {
    cartDrawer.classList.add('active');
    cartBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('active');
    cartBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    cartBadge.textContent = totalItems;
    cartBadge.classList.add('bump');
    setTimeout(() => cartBadge.classList.remove('bump'), 300);
  }

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  }

  function renderCart() {
    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-drawer__empty">
          <span class="cart-drawer__empty-icon">🛒</span>
          <p>Корзина пуста</p>
          <span class="cart-drawer__empty-sub">Добавьте товары из каталога</span>
        </div>
      `;
      cartFooter.style.display = 'none';
    } else {
      cartItemsEl.innerHTML = cart.map((item, index) => `
        <div class="cart-item" data-index="${index}">
          <img src="${item.img}" alt="${item.name}" class="cart-item__img">
          <div class="cart-item__details">
            <div class="cart-item__name">${item.name}</div>
            <div class="cart-item__price">${formatPrice(item.price * item.qty)}</div>
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn" data-action="decrease" data-index="${index}">−</button>
              <span class="cart-item__qty-num">${item.qty}</span>
              <button class="cart-item__qty-btn" data-action="increase" data-index="${index}">+</button>
            </div>
          </div>
          <button class="cart-item__remove" data-index="${index}" aria-label="Удалить">×</button>
        </div>
      `).join('');
      cartFooter.style.display = 'block';
      cartTotalEl.textContent = formatPrice(getCartTotal());
    }

    // Attach event listeners to cart items
    cartItemsEl.querySelectorAll('.cart-item__remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        cart.splice(idx, 1);
        renderCart();
        updateCartBadge();
      });
    });

    cartItemsEl.querySelectorAll('.cart-item__qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.index);
        const action = btn.dataset.action;
        if (action === 'increase') {
          cart[idx].qty++;
        } else if (action === 'decrease') {
          if (cart[idx].qty > 1) {
            cart[idx].qty--;
          } else {
            cart.splice(idx, 1);
          }
        }
        renderCart();
        updateCartBadge();
      });
    });
  }

  function addToCart(name, price, img) {
    const existingIndex = cart.findIndex(item => item.name === name);
    if (existingIndex > -1) {
      cart[existingIndex].qty++;
    } else {
      cart.push({ name, price: parseInt(price), img, qty: 1 });
    }
    updateCartBadge();
    renderCart();
    openCart();
  }

  // Cart button events
  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartBackdrop.addEventListener('click', closeCart);

  // Close cart on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCart();
      if (navMenu.classList.contains('active')) {
        hamburgerBtn.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      }
    }
  });

  // Add to cart buttons
  productsGrid.addEventListener('click', (e) => {
    const addBtn = e.target.closest('.product-card__add-btn');
    if (addBtn) {
      const { name, price, img } = addBtn.dataset;
      addToCart(name, price, img);

      // Button feedback
      addBtn.textContent = '✓ Добавлено';
      addBtn.style.background = 'var(--rose)';
      addBtn.style.color = 'var(--white)';
      setTimeout(() => {
        addBtn.textContent = 'В корзину';
        addBtn.style.background = '';
        addBtn.style.color = '';
      }, 1500);
    }
  });

  // ====== WHATSAPP CHECKOUT ======
  checkoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    let message = '🛍 Новый заказ из GLOW:\n\n';
    cart.forEach((item, i) => {
      message += `${i + 1}. ${item.name} × ${item.qty} — ${formatPrice(item.price * item.qty)}\n`;
    });
    message += `\n💰 Итого: ${formatPrice(getCartTotal())}`;
    message += '\n\nПожалуйста, подтвердите заказ! 🙏';

    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/77765030938?text=${encoded}`, '_blank');
  });

  // ====== SCROLL ANIMATIONS ======
  const scrollElements = document.querySelectorAll('.scroll-animate');

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -60px 0px',
    threshold: 0.1,
  };

  const scrollObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate');
        scrollObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  scrollElements.forEach(el => {
    // Hero elements should always be visible
    if (el.closest('.hero')) {
      el.classList.add('animate');
    } else {
      scrollObserver.observe(el);
    }
  });

  // ====== CONTACT FORM ======
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('formName').value.trim();
    const phone = document.getElementById('formPhone').value.trim();

    if (!name || !phone) {
      alert('Пожалуйста, заполните имя и телефон');
      return;
    }

    // Show success
    const submitBtn = contactForm.querySelector('.form-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '✓ Отправлено!';
    submitBtn.style.background = 'linear-gradient(135deg, #6bcb77, #4caf50)';

    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.style.background = '';
      contactForm.reset();
    }, 3000);

    alert('Спасибо, ' + name + '! Мы свяжемся с вами в ближайшее время 💖');
  });

  // ====== INITIAL RENDER ======
  renderCart();

});
