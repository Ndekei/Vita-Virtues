/* ═══════════════════════════════════════════════════════════════════
   VITA VIRTUES — Interaction Layer
   Scroll reveals, counters, navigation, tabs, form handling
   ═══════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  // ─── Scroll Progress Bar ───
  const scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (scrollProgress) {
      scrollProgress.style.width = progress + '%';
    }
  }

  // ─── Navbar Scroll Behavior ───
  const navbar = document.getElementById('navbar');
  let lastScrollY = 0;
  let ticking = false;

  function handleNavbarScroll() {
    const currentScrollY = window.scrollY;

    // Add scrolled class after 80px
    if (currentScrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Hide/show on scroll direction (only after 400px)
    if (currentScrollY > 400) {
      if (currentScrollY > lastScrollY + 10) {
        navbar.classList.add('hidden');
      } else if (currentScrollY < lastScrollY - 10) {
        navbar.classList.remove('hidden');
      }
    } else {
      navbar.classList.remove('hidden');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    updateScrollProgress();
    if (!ticking) {
      requestAnimationFrame(handleNavbarScroll);
      ticking = true;
    }
  }, { passive: true });

  // ─── Mobile Menu ───
  const hamburger = document.getElementById('navHamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', function () {
      const isActive = hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
      document.body.classList.toggle('menu-open');

      // Animate links in
      if (isActive) {
        const links = mobileMenu.querySelectorAll('.mobile-nav-links li');
        links.forEach(function (link, i) {
          link.style.opacity = '0';
          link.style.transform = 'translateY(20px)';
          setTimeout(function () {
            link.style.transition = 'opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
            link.style.opacity = '1';
            link.style.transform = 'translateY(0)';
          }, 100 + i * 60);
        });
      }
    });

    // Close mobile menu on link click
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
      });
    });
  }

  // ─── Smooth Scroll ───
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const navHeight = navbar ? navbar.offsetHeight : 0;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ─── Scroll Reveal (IntersectionObserver) ───
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    // Fallback: show all elements
    revealElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  // ─── Counter Animation ───
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');

  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 2000;
    const start = performance.now();

    function easeOutQuart(t) {
      return 1 - Math.pow(1 - t, 4);
    }

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuart(progress);
      el.textContent = Math.round(easedProgress * target);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  if ('IntersectionObserver' in window && statNumbers.length) {
    const counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.5
    });

    statNumbers.forEach(function (el) {
      counterObserver.observe(el);
    });
  }

  // ─── Product Tab Switching ───
  const productTabs = document.querySelectorAll('.product-tab');
  const productPanels = document.querySelectorAll('.product-panel');

  productTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      const product = this.getAttribute('data-product');

      // Update active tab
      productTabs.forEach(function (t) { t.classList.remove('active'); });
      this.classList.add('active');

      // Update active panel
      productPanels.forEach(function (panel) {
        panel.classList.remove('active');
      });

      const targetPanel = document.getElementById('panel-' + product);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });

  // ─── Form Handling ───
  const demoForm = document.getElementById('demoForm');
  if (demoForm) {
    demoForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalHTML = submitBtn.innerHTML;

      // Show loading
      submitBtn.innerHTML = '<span>Sending...</span>';
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';

      // Simulate submission
      setTimeout(function () {
        submitBtn.innerHTML = '<span>✓ Request Sent</span>';
        submitBtn.style.background = '#5B8A72';

        setTimeout(function () {
          submitBtn.innerHTML = originalHTML;
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
          submitBtn.style.background = '';
          demoForm.reset();
        }, 2500);
      }, 1500);
    });
  }

  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = this.querySelector('button');
      const originalText = btn.textContent;
      btn.textContent = '✓ Subscribed';
      btn.style.background = '#5B8A72';

      setTimeout(function () {
        btn.textContent = originalText;
        btn.style.background = '';
        newsletterForm.reset();
      }, 2500);
    });
  }

  // ─── Initial state ───
  updateScrollProgress();

})();
