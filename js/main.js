/* ============================================
   DYPCOEI INCUBATION CENTRE — Main JavaScript
   ============================================ */

function initApp() {
  // Hide loader
  setTimeout(() => {
    const loader = document.querySelector('.loader');
    if (loader) loader.classList.add('hidden');
  }, 800);

  initThemeToggle();
  initNavbar();
  initScrollReveal();
  initStatsCounter();
  initCarousel();
  initCustomSelects();
  initBackToTop();
  initParticles();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/* ---- Dark / Light Mode Toggle ---- */
function initThemeToggle() {
  const toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateToggleIcon(toggle, savedTheme);

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateToggleIcon(toggle, next);
  });
}

function updateToggleIcon(btn, theme) {
  btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
  btn.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
}

/* ---- Mobile Navbar ---- */
function initNavbar() {
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('active');
    document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
  });

  // Close menu on link click
  navMenu.querySelectorAll('.nav-link:not(.has-dropdown)').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Mobile dropdown toggle
  navMenu.querySelectorAll('.has-dropdown').forEach(link => {
    link.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        const item = link.closest('.nav-item');
        item.classList.toggle('open');
      }
    });
  });

  // Highlight current page
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
}

/* ---- Scroll Reveal Animations ---- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
  if (!revealElements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

/* ---- Stats Counter with Animation ---- */
function initStatsCounter() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        const suffix = el.getAttribute('data-suffix') || '';
        const prefix = el.getAttribute('data-prefix') || '';
        const duration = 2000;
        const start = performance.now();

        function updateCount(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          // Ease-out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * target);
          el.textContent = prefix + current + suffix;
          if (progress < 1) requestAnimationFrame(updateCount);
        }
        requestAnimationFrame(updateCount);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ---- Hero Carousel ---- */
function initCarousel() {
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dots = document.querySelectorAll('.carousel-dots .dot');
  const slides = document.querySelectorAll('.carousel-slide');

  if (!track || !prevBtn || !nextBtn || slides.length === 0) return;

  let currentIndex = 0;
  let autoplayInterval;

  function updateCarousel() {
    // Update slides
    slides.forEach((slide, index) => {
      slide.classList.toggle('active', index === currentIndex);
    });

    // Update dots
    dots.forEach((dot, index) => {
      dot.classList.toggle('active', index === currentIndex);
    });
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateCarousel();
    resetAutoplay();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateCarousel();
    resetAutoplay();
  }

  function goToSlide(index) {
    currentIndex = index;
    updateCarousel();
    resetAutoplay();
  }

  function startAutoplay() {
    autoplayInterval = setInterval(nextSlide, 5000);
  }

  function resetAutoplay() {
    clearInterval(autoplayInterval);
    startAutoplay();
  }

  // Event listeners
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => goToSlide(index));
  });

  // Initialize
  updateCarousel();
  startAutoplay();

  // Stop autoplay on hover
  const carousel = document.querySelector('.hero-carousel');
  if (carousel) {
    carousel.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
    carousel.addEventListener('mouseleave', startAutoplay);
  }
}

/* ---- Back to Top Button ---- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---- Custom Selects (Contact Form) ---- */
function initCustomSelects() {
  const selects = document.querySelectorAll('.contact-form select');
  if (!selects.length) return;

  const closeAll = (except) => {
    document.querySelectorAll('.custom-select.open').forEach(select => {
      if (select !== except) {
        select.classList.remove('open');
        const trigger = select.querySelector('.custom-select-trigger');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      }
    });
  };

  selects.forEach((select, index) => {
    if (select.dataset.customized === 'true') return;

    select.dataset.customized = 'true';
    select.classList.add('is-customized');

    const wrapper = document.createElement('div');
    wrapper.className = 'custom-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'custom-select-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `${select.id}-listbox`);

    const triggerLabel = document.createElement('span');
    triggerLabel.className = 'custom-select-label';
    trigger.appendChild(triggerLabel);

    const menu = document.createElement('div');
    menu.className = 'custom-select-menu';
    menu.id = `${select.id}-listbox`;
    menu.setAttribute('role', 'listbox');

    const syncLabel = () => {
      const selectedOption = select.options[select.selectedIndex] || select.options[0];
      triggerLabel.textContent = selectedOption ? selectedOption.textContent : '';
      wrapper.classList.toggle('has-value', Boolean(select.value));
    };

    Array.from(select.options).forEach((option, optionIndex) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'custom-select-option';
      item.textContent = option.textContent;
      item.setAttribute('role', 'option');
      item.dataset.value = option.value;

      if (option.disabled) {
        item.disabled = true;
      }

      const syncOptionState = () => {
        const isSelected = select.selectedIndex === optionIndex;
        item.classList.toggle('selected', isSelected);
        item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      };

      item.addEventListener('click', () => {
        if (option.disabled) return;
        select.value = option.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        syncLabel();
        menu.querySelectorAll('.custom-select-option').forEach(optionEl => {
          optionEl.classList.remove('selected');
          optionEl.setAttribute('aria-selected', 'false');
        });
        syncOptionState();
        wrapper.classList.remove('open');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.focus();
      });

      menu.appendChild(item);
      syncOptionState();
    });

    trigger.addEventListener('click', () => {
      const willOpen = !wrapper.classList.contains('open');
      closeAll(wrapper);
      wrapper.classList.toggle('open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    select.addEventListener('change', () => {
      syncLabel();
      menu.querySelectorAll('.custom-select-option').forEach((optionEl, optionIndex) => {
        const isSelected = select.selectedIndex === optionIndex;
        optionEl.classList.toggle('selected', isSelected);
        optionEl.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      });
    });

    const form = select.closest('form');
    if (form && !form.dataset.customSelectResetBound) {
      form.dataset.customSelectResetBound = 'true';
      form.addEventListener('reset', () => {
        setTimeout(() => {
          form.querySelectorAll('select.is-customized').forEach(resetSelect => {
            resetSelect.dispatchEvent(new Event('change', { bubbles: true }));
          });
        }, 0);
      });
    }

    select.insertAdjacentElement('afterend', wrapper);
    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);
    syncLabel();
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.custom-select')) {
      closeAll();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAll();
    }
  });
}

/* ---- Particle Background ---- */
function initParticles() {
  const canvas = document.getElementById('particles-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let particles = [];
  let animationId;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.5;
      this.speedY = (Math.random() - 0.5) * 0.5;
      this.opacity = Math.random() * 0.5 + 0.1;
    }

    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      if (this.x < 0 || this.x > canvas.width) this.speedX *= -1;
      if (this.y < 0 || this.y > canvas.height) this.speedY *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99, 102, 241, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles
  const count = Math.min(80, Math.floor(canvas.width * canvas.height / 15000));
  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }

  function connectParticles() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 150) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.1 * (1 - dist / 150)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    connectParticles();
    animationId = requestAnimationFrame(animate);
  }

  animate();
}

/* ---- Smooth button ripple ---- */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (btn) {
    const rect = btn.getBoundingClientRect();
    btn.style.setProperty('--ripple-x', ((e.clientX - rect.left) / rect.width * 100) + '%');
    btn.style.setProperty('--ripple-y', ((e.clientY - rect.top) / rect.height * 100) + '%');
  }
});

/* ---- Contact Form Handler ---- */
function handleContactForm(e) {
  e.preventDefault();
  const form = e.target;

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  const originalText = btn.textContent;

  btn.textContent = 'Sending...';
  btn.disabled = true;

  // Simulate sending
  setTimeout(() => {
    btn.textContent = '✓ Message Sent!';
    btn.style.background = 'linear-gradient(135deg, #34d399, #06b6d4)';
    form.reset();

    setTimeout(() => {
      btn.textContent = originalText;
      btn.style.background = '';
      btn.disabled = false;
    }, 3000);
  }, 1500);
}

/* ============================================
   AI CHATBOT
   ============================================ */
function initChatbot() {
  // Inject HTML
  const chatbotHTML = `
    <div id="ai-chatbot-container">
      <div id="ai-chatbot-window">
        <div class="chatbot-header">
          <h3><span>🤖</span> DYPCOEI AI</h3>
          <button class="chatbot-close" id="chatbot-close">&times;</button>
        </div>
        <div class="chatbot-messages" id="chatbot-messages">
          <div class="chatbot-message bot">Hello! I am the DYPCOEI Incubation Centre AI assistant. How can I help you today?</div>
        </div>
        <div class="chatbot-input-container">
          <input type="text" class="chatbot-input" id="chatbot-input" placeholder="Type your message...">
          <button class="chatbot-send" id="chatbot-send">➤</button>
        </div>
      </div>
      <button id="ai-chatbot-toggle" aria-label="Toggle AI Chatbot">🤖</button>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', chatbotHTML);

  const toggleBtn = document.getElementById('ai-chatbot-toggle');
  const closeBtn = document.getElementById('chatbot-close');
  const chatWindow = document.getElementById('ai-chatbot-window');
  const sendBtn = document.getElementById('chatbot-send');
  const inputField = document.getElementById('chatbot-input');
  const messagesContainer = document.getElementById('chatbot-messages');

  let isOpen = false;

  function toggleChat() {
    isOpen = !isOpen;
    if (isOpen) {
      chatWindow.classList.add('open');
      toggleBtn.innerHTML = '✕';
      setTimeout(() => inputField.focus(), 300);
    } else {
      chatWindow.classList.remove('open');
      toggleBtn.innerHTML = '🤖';
    }
  }

  toggleBtn.addEventListener('click', toggleChat);
  closeBtn.addEventListener('click', toggleChat);

  function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('chatbot-message', sender);
    msgDiv.textContent = text;
    messagesContainer.appendChild(msgDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  function getBotResponse(userMsg) {
    const lowerMsg = userMsg.toLowerCase();

    if (lowerMsg.includes('hello') || lowerMsg.includes('hi ') || lowerMsg === 'hi') {
      return "Hello there! How can I assist you with our incubation centre services?";
    } else if (lowerMsg.includes('service') || lowerMsg.includes('what do you do') || lowerMsg.includes('offer')) {
      return "We offer Website Development, App Development, Cloud Hosting, UI/UX Design, and Custom Software solutions! Check our Services page for more details.";
    } else if (lowerMsg.includes('contact') || lowerMsg.includes('email') || lowerMsg.includes('phone') || lowerMsg.includes('reach')) {
      return "You can reach us through the Contact page, or directly via WhatsApp by clicking the WhatsApp button on your screen!";
    } else if (lowerMsg.includes('cost') || lowerMsg.includes('price') || lowerMsg.includes('fee') || lowerMsg.includes('charge')) {
      return "Our pricing depends on the project scope and requirements. Since we are a student-run company, our rates are very competitive! Please contact us for a quote.";
    } else if (lowerMsg.includes('about') || lowerMsg.includes('who are you')) {
      return "We are the DYPCOEI Incubation Centre, a student-run software company with 80+ Academic Developers building digital solutions.";
    } else if (lowerMsg.includes('thank')) {
      return "You're very welcome! Let me know if you need anything else.";
    } else if (lowerMsg.includes('location') || lowerMsg.includes('where')) {
      return "We are located at DYPCOEI INCUBATION CENTRE, Varale, Talegaon, Pune - 410 507.";
    } else {
      return "I'm a AI Assistant of DYPCOEI Incubation Center! 🤖 I can help you about your queries related to services, contact info, location, and who we are. How else can I help?";
    }
  }

  function handleSend() {
    const text = inputField.value.trim();
    if (!text) return;

    // User message
    addMessage(text, 'user');
    inputField.value = '';

    // Bot typing simulation
    setTimeout(() => {
      const response = getBotResponse(text);
      addMessage(response, 'bot');
    }, 600);
  }

  sendBtn.addEventListener('click', handleSend);
  inputField.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSend();
  });
}

// Initialize the chatbot when the DOM is fully loaded or right now if it already is
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChatbot);
} else {
  initChatbot();
}
