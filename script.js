gsap.registerPlugin(ScrollTrigger);

/* â”€â”€ Canvas Frame Animation â”€â”€ */
const canvas = document.getElementById('heroCanvas');
const ctx = canvas.getContext('2d');
const totalFrames = 240;
const frames = [];
let currentFrame = 0;
let imagesLoaded = 0;
let animationReady = false;

const collectionCanvas = document.getElementById('collectionCanvas');
const collCtx = collectionCanvas ? collectionCanvas.getContext('2d') : null;
const featuresCanvas = document.getElementById('featuresCanvas');
const featCtx = featuresCanvas ? featuresCanvas.getContext('2d') : null;

function setCanvasSize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (collectionCanvas) {
    collectionCanvas.width = window.innerWidth;
    collectionCanvas.height = window.innerHeight;
  }
  if (featuresCanvas) {
    featuresCanvas.width = window.innerWidth;
    featuresCanvas.height = window.innerHeight;
  }
  if (frames[currentFrame]) {
    drawFrame(currentFrame, ctx, canvas);
    if (collectionCanvas) drawFrame(100, collCtx, collectionCanvas);
    if (featuresCanvas) drawFrame(50, featCtx, featuresCanvas);
  }
}
window.addEventListener('resize', setCanvasSize);
setCanvasSize();

function drawFrame(index, context, targetCanvas) {
  const img = frames[index];
  if (!img || !img.complete) return;
  context.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
  const scale = Math.max(targetCanvas.width / img.naturalWidth, targetCanvas.height / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const x = (targetCanvas.width - w) / 2;
  const y = (targetCanvas.height - h) / 2;
  context.drawImage(img, x, y, w, h);
}

function padNum(n) { return String(n).padStart(3, '0'); }

// Preload all frames
for (let i = 1; i <= totalFrames; i++) {
  const img = new Image();
  img.src = `./ezgif-8d7849e24155ebae-jpg/ezgif-frame-${padNum(i)}.jpg`;
  img.onload = () => {
    imagesLoaded++;
    if (imagesLoaded === totalFrames) {
      animationReady = true;
      drawFrame(0, ctx, canvas);
      if (collectionCanvas) drawFrame(100, collCtx, collectionCanvas);
      if (featuresCanvas) drawFrame(50, featCtx, featuresCanvas);
    } else if (i === 1) {
      drawFrame(0, ctx, canvas);
    }
  };
  frames.push(img);
}

// ScrollTrigger for hero frames
ScrollTrigger.create({
  trigger: '.hero-section',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: (self) => {
    const idx = Math.min(Math.floor(self.progress * (totalFrames - 1)), totalFrames - 1);
    if (idx !== currentFrame) {
      currentFrame = idx;
      drawFrame(currentFrame, ctx, canvas);
    }
  }
});

// Auto-play background for collection section
if (collectionCanvas) {
  let collFrame = 100;
  let isCollVisible = false;

  ScrollTrigger.create({
    trigger: '.collection-section',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => isCollVisible = self.isActive
  });

  gsap.ticker.add(() => {
    if (isCollVisible && animationReady) {
      collFrame += 0.25;
      if (collFrame >= totalFrames) collFrame = 0;
      drawFrame(Math.floor(collFrame), collCtx, collectionCanvas);
    }
  });
}

// Auto-play background for features section
if (featuresCanvas) {
  let featFrame = 40;
  let isFeatVisible = false;

  ScrollTrigger.create({
    trigger: '.features-section',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => isFeatVisible = self.isActive
  });

  gsap.ticker.add(() => {
    if (isFeatVisible && animationReady) {
      featFrame += 0.2;
      if (featFrame >= totalFrames) featFrame = 0;
      drawFrame(Math.floor(featFrame), featCtx, featuresCanvas);
    }
  });
}

/* â”€â”€ Navbar Scroll â”€â”€ */
ScrollTrigger.create({
  start: 'top -80',
  onUpdate: (self) => {
    document.getElementById('navbar').classList.toggle('scrolled', self.scroll() > 80);
  }
});

/* â”€â”€ Hero Text Entrance â”€â”€ */
gsap.timeline({ delay: 0.3 })
  .to('#heroSub', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
  .to('#heroTitle .line', { opacity: 1, y: 0, duration: 1.1, stagger: 0.18, ease: 'power3.out' }, '-=0.6')
  .to('#heroDesc', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.6')
  .to('#scrollHint', { opacity: 1, duration: 0.8, ease: 'power2.out' }, '-=0.3');

/* â”€â”€ Scroll-triggered text fade on hero â”€â”€ */
gsap.to('.hero-overlay', {
  opacity: 0,
  scrollTrigger: {
    trigger: '.hero-section',
    start: '10% top',
    end: '25% top',
    scrub: true,
  }
});
gsap.to('#scrollHint', {
  opacity: 0,
  scrollTrigger: {
    trigger: '.hero-section',
    start: '5% top',
    end: '12% top',
    scrub: true,
  }
});

/* â”€â”€ Statement Section â”€â”€ */
function animateIn(el, opts = {}) {
  const defaults = { opacity: 0, y: 50, duration: 1, ease: 'power3.out' };
  const finalOpts = { ...defaults, ...opts, opacity: 1, y: 0 };
  return gsap.fromTo(el, { opacity: 0, y: opts.fromY || 50 }, {
    ...finalOpts,
    scrollTrigger: {
      trigger: el,
      start: 'top 85%',
      toggleActions: 'play none none none',
      ...(opts.scrub ? { scrub: opts.scrub } : {}),
    }
  });
}

animateIn('.statement-label', { duration: 0.8 });
animateIn('.statement-headline', { fromY: 60, duration: 1.2, delay: 0.1 });
animateIn('.statement-body', { fromY: 40, duration: 1, delay: 0.2 });

gsap.fromTo('.stat-item', { opacity: 0, y: 30 }, {
  opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out',
  scrollTrigger: { trigger: '.statement-stat-row', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.fromTo('.stat-divider', { scaleY: 0 }, {
  scaleY: 1, duration: 0.6, stagger: 0.1, ease: 'power3.out',
  scrollTrigger: { trigger: '.statement-stat-row', start: 'top 85%', toggleActions: 'play none none none' }
});

/* â”€â”€ Collection Section â”€â”€ */
animateIn('.collection-header', { duration: 1 });
document.querySelectorAll('.collection-item').forEach((item) => {
  const delay = parseFloat(item.dataset.delay || 0) / 1000;
  gsap.fromTo(item, { opacity: 0, y: 40 }, {
    opacity: 1, y: 0, duration: 0.9, delay, ease: 'power3.out',
    scrollTrigger: { trigger: item, start: 'top 88%', toggleActions: 'play none none none' }
  });
});

/* â”€â”€ Features Section â”€â”€ */
animateIn('.features-header', { duration: 1 });

document.querySelectorAll('.feature-card').forEach((card) => {
  const delay = parseFloat(card.dataset.delay || 0) / 1000;
  gsap.fromTo(card, { opacity: 0, y: 50 }, {
    opacity: 1, y: 0, duration: 0.9, delay, ease: 'power3.out',
    scrollTrigger: { trigger: card, start: 'top 88%', toggleActions: 'play none none none' }
  });
});

/* â”€â”€ Deep Dive â”€â”€ */
animateIn('.section-eyebrow', { duration: 0.8 });
gsap.fromTo('.deep-dive-title', { opacity: 0, y: 60 }, {
  opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
  scrollTrigger: { trigger: '.deep-dive-title', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.fromTo('.deep-dive-body', { opacity: 0, y: 40 }, {
  opacity: 1, y: 0, duration: 1, stagger: 0.2, ease: 'power3.out',
  scrollTrigger: { trigger: '.deep-dive-body', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.fromTo('.spec-row', { opacity: 0, x: -30 }, {
  opacity: 1, x: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out',
  scrollTrigger: { trigger: '.deep-dive-specs', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.fromTo('.deep-dive-img-wrap', { opacity: 0, scale: 0.92 }, {
  opacity: 1, scale: 1, duration: 1.3, ease: 'power3.out',
  scrollTrigger: { trigger: '.deep-dive-visual', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.to('.deep-dive-annotation', {
  opacity: 1, duration: 0.8, stagger: 0.4, delay: 0.6,
  scrollTrigger: { trigger: '.deep-dive-visual', start: 'top 75%', toggleActions: 'play none none none' }
});

/* â”€â”€ Materials â”€â”€ */
animateIn('.materials-header', { duration: 1 });
gsap.fromTo('.material-item', { opacity: 0, y: 30 }, {
  opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out',
  scrollTrigger: { trigger: '.materials-grid', start: 'top 85%', toggleActions: 'play none none none' }
});

/* â”€â”€ Contact Section â”€â”€ */
animateIn('.contact-header', { duration: 1 });
gsap.fromTo('.contact-form', { opacity: 0, y: 40 }, {
  opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
  scrollTrigger: { trigger: '.contact-form', start: 'top 85%', toggleActions: 'play none none none' }
});

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fName = document.getElementById('firstName').value;
    const lName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const interest = document.getElementById('interest').options[document.getElementById('interest').selectedIndex].text;
    const message = document.getElementById('message').value;

    const waNumber = "919207972537";
    const waText = `Hello, I'm interested in an Emporio Armani watch.%0A%0A*Name:* ${encodeURIComponent(fName + ' ' + lName)}%0A*Email:* ${encodeURIComponent(email)}%0A*Interested Edition:* ${encodeURIComponent(interest)}%0A*Message:* ${encodeURIComponent(message)}`;
    const waUrl = `https://wa.me/${waNumber}?text=${waText}`;

    const btn = contactForm.querySelector('.contact-submit');
    const originalText = btn.textContent;

    btn.textContent = 'Redirecting...';
    btn.style.opacity = '0.7';
    btn.disabled = true;

    setTimeout(() => {
      window.open(waUrl, '_blank');

      btn.textContent = 'Inquiry Sent';
      btn.style.background = 'var(--gold)';
      btn.style.color = 'var(--dark)';
      btn.style.opacity = '1';

      contactForm.reset();

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = 'transparent';
        btn.style.color = 'var(--gold)';
        btn.disabled = false;
      }, 3000);
    }, 800);
  });
}

/* â”€â”€ Pricing â”€â”€ */
animateIn('.pricing-header', { duration: 1 });
gsap.fromTo('.pricing-card', { opacity: 0, y: 40 }, {
  opacity: 1, y: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out',
  scrollTrigger: { trigger: '.pricing-cards', start: 'top 85%', toggleActions: 'play none none none' }
});

/* â”€â”€ Quote â”€â”€ */
gsap.fromTo('.quote-mark', { opacity: 0, scale: 0.8 }, {
  opacity: 1, scale: 1, duration: 1, ease: 'power3.out',
  scrollTrigger: { trigger: '.quote-section', start: 'top 80%', toggleActions: 'play none none none' }
});
gsap.fromTo('.quote-text', { opacity: 0, y: 40 }, {
  opacity: 1, y: 0, duration: 1.2, ease: 'power3.out',
  scrollTrigger: { trigger: '.quote-text', start: 'top 85%', toggleActions: 'play none none none' }
});
gsap.fromTo('.quote-author', { opacity: 0 }, {
  opacity: 1, duration: 1, delay: 0.3, ease: 'power3.out',
  scrollTrigger: { trigger: '.quote-author', start: 'top 90%', toggleActions: 'play none none none' }
});

/* â”€â”€ Parallax on deep-dive image â”€â”€ */
gsap.to('.deep-dive-img', {
  yPercent: -8,
  ease: 'none',
  scrollTrigger: {
    trigger: '.deep-dive-section',
    start: 'top bottom',
    end: 'bottom top',
    scrub: true,
  }
});

/* â”€â”€ Cart Functionality â”€â”€ */
let cartCount = 0;
let cartItems = [];
const cartBadge = document.querySelector('.cart-badge');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const navCart = document.querySelector('.nav-cart');
const cartItemsList = document.getElementById('cartItemsList');
const cartTotalAmount = document.getElementById('cartTotalAmount');

function toggleCart(open = true) {
  cartSidebar.classList.toggle('active', open);
  cartOverlay.classList.toggle('active', open);
}

if (navCart) navCart.addEventListener('click', (e) => { e.preventDefault(); toggleCart(true); });
if (cartClose) cartClose.addEventListener('click', () => toggleCart(false));
if (cartOverlay) cartOverlay.addEventListener('click', () => toggleCart(false));

function updateCartUI() {
  if (cartBadge) cartBadge.textContent = cartCount;

  if (cartItems.length === 0) {
    cartItemsList.innerHTML = '<div class="cart-empty-msg">Your collection is empty.</div>';
    cartTotalAmount.textContent = '$0';
  } else {
    cartItemsList.innerHTML = cartItems.map((item, index) => `
      <div class="cart-item" style="display: flex; justify-content: space-between; margin-bottom: 20px; align-items: center; background: rgba(255,255,255,0.03); padding: 15px; border-radius: 10px;">
        <div>
          <div style="font-size: 14px; color: var(--white); margin-bottom: 4px;">${item.name}</div>
          <div style="font-size: 12px; color: var(--gold);">$${item.price}</div>
        </div>
        <button onclick="removeFromCart(${index})" style="background: none; border: none; color: var(--grey); cursor: pointer; font-size: 18px;">&times;</button>
      </div>
    `).join('');

    const total = cartItems.reduce((sum, item) => sum + item.price, 0);
    cartTotalAmount.textContent = `$${total.toLocaleString()}`;
  }
}

window.removeFromCart = (index) => {
  cartItems.splice(index, 1);
  cartCount = cartItems.length;
  updateCartUI();
};

document.querySelectorAll('.pricing-cta, .collection-add-cart').forEach(btn => {
  btn.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') e.preventDefault();

    // Find item info
    let name = "Meccanico DX";
    let price = 800;

    const card = btn.closest('.pricing-card');
    const collectionItem = btn.closest('.collection-item');

    if (card) {
      name = card.querySelector('.pricing-tier').textContent + " Edition";
      price = parseInt(card.querySelector('.pricing-value').textContent.replace(/,/g, ''));
    } else if (collectionItem) {
      name = collectionItem.querySelector('.collection-name').textContent;
      price = parseInt(collectionItem.querySelector('.collection-price').textContent.replace(/[$,]/g, ''));
    }

    cartItems.push({ name, price });
    cartCount = cartItems.length;

    updateCartUI();
    toggleCart(true); // Open cart when item is added

    if (cartBadge) {
      gsap.fromTo(cartBadge, { scale: 0.8 }, { scale: 1.3, duration: 0.2, yoyo: true, repeat: 1 });
    }
  });
});

// Checkout to WhatsApp
const checkoutBtn = document.querySelector('.cart-checkout-btn');
if (checkoutBtn) {
  checkoutBtn.addEventListener('click', () => {
    if (cartItems.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    const waNumber = "919207972537";
    let itemsText = cartItems.map(item => `- ${item.name}: $${item.price.toLocaleString()}`).join('%0A');
    const total = cartItems.reduce((sum, item) => sum + item.price, 0);

    const waText = `Hello, I'd like to proceed with the following acquisition:%0A%0A${itemsText}%0A%0A*Total Amount:* $${total.toLocaleString()}%0A%0APlease let me know the next steps for payment and delivery.`;
    const waUrl = `https://wa.me/${waNumber}?text=${waText}`;

    window.open(waUrl, '_blank');
  });
}

/* â”€â”€ Magnetic cursor effect â”€â”€ */
document.querySelectorAll('.pricing-cta, .nav-links a').forEach(el => {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) * 0.25;
    const dy = (e.clientY - cy) * 0.25;
    gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,0.5)' });
  });
});


/* ── Mobile Menu Toggle ── */
const navHamburger = document.getElementById("navHamburger");
const mobileMenu = document.getElementById("mobileMenu");
const mobileLinks = document.querySelectorAll(".mobile-nav-links a");

if (navHamburger && mobileMenu) {
  navHamburger.addEventListener("click", () => {
    const isActive = navHamburger.classList.toggle("active");
    mobileMenu.classList.toggle("active", isActive);
    document.body.style.overflow = isActive ? "hidden" : "";
  });

  mobileLinks.forEach((link, idx) => {
    link.style.setProperty("--idx", idx);
    link.addEventListener("click", () => {
      navHamburger.classList.remove("active");
      mobileMenu.classList.remove("active");
      document.body.style.overflow = "";
    });
  });
}

