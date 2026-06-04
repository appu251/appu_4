/**
 * Aparna's Nail Parlour – script.js
 * Features: smooth scrolling, scroll animations, navbar highlighting,
 * gallery lightbox, form validation, particles, back-to-top
 */

'use strict';

/* ─────────────────────────────────────────
   1. DOM READY
───────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initGalleryLightbox();
  initBookingForm();
  initBackToTop();
  initParticles();
  setMinBookingDate();
});

/* ─────────────────────────────────────────
   2. NAVBAR – scroll class + active links
───────────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('mainNavbar');
  const navLinks = document.querySelectorAll('#navbarNav .nav-link:not(.btn-book)');

  // Add scrolled class
  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    updateActiveLink();
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  // Active link highlighting based on scroll position
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id], div[id="home"]');
    let current = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  // Smooth scroll on nav link click + close mobile menu
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const collapse = document.getElementById('navbarNav');
      const bsCollapse = bootstrap.Collapse.getInstance(collapse);
      if (bsCollapse) bsCollapse.hide();
    });
  });

  // Also handle book button
  const bookBtn = document.querySelector('.btn-book');
  if (bookBtn) {
    bookBtn.addEventListener('click', () => {
      const collapse = document.getElementById('navbarNav');
      const bsCollapse = bootstrap.Collapse.getInstance(collapse);
      if (bsCollapse) bsCollapse.hide();
    });
  }
}

/* ─────────────────────────────────────────
   3. SMOOTH SCROLL for all anchor links
───────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navHeight = document.getElementById('mainNavbar')?.offsetHeight || 80;
      const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    }
  });
});

/* ─────────────────────────────────────────
   4. SCROLL ANIMATIONS (Intersection Observer)
───────────────────────────────────────── */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.animate-on-scroll');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Unobserve after animation to improve performance
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ─────────────────────────────────────────
   5. GALLERY LIGHTBOX
───────────────────────────────────────── */
function initGalleryLightbox() {
  const items = document.querySelectorAll('.gallery-item');
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  let currentIndex = 0;
  const galleryData = [];

  // Build gallery data array
  items.forEach(item => {
    galleryData.push({
      src: item.dataset.src,
      caption: item.dataset.caption || ''
    });
  });

  function openLightbox(index) {
    currentIndex = index;
    img.src = galleryData[index].src;
    img.alt = galleryData[index].caption;
    caption.textContent = galleryData[index].caption;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
    img.src = '';
  }

  function showPrev() {
    currentIndex = (currentIndex - 1 + galleryData.length) % galleryData.length;
    img.src = galleryData[currentIndex].src;
    caption.textContent = galleryData[currentIndex].caption;
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % galleryData.length;
    img.src = galleryData[currentIndex].src;
    caption.textContent = galleryData[currentIndex].caption;
  }

  // Event listeners
  items.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', showPrev);
  nextBtn.addEventListener('click', showNext);

  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  // Touch/swipe support
  let touchStartX = 0;
  modal.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
  modal.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? showNext() : showPrev();
    }
  });
}

/* ─────────────────────────────────────────
   6. BOOKING FORM VALIDATION
───────────────────────────────────────── */
function initBookingForm() {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  const successMsg = document.getElementById('bookingSuccess');

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Get fields
    const name = document.getElementById('bookName');
    const phone = document.getElementById('bookPhone');
    const email = document.getElementById('bookEmail');
    const service = document.getElementById('bookService');
    const date = document.getElementById('bookDate');
    const time = document.getElementById('bookTime');

    let valid = true;

    // Validate Name
    if (!name.value.trim() || name.value.trim().length < 2) {
      setInvalid(name, 'Please enter your full name (at least 2 characters).');
      valid = false;
    } else {
      setValid(name);
    }

    // Validate Phone
    const phonePattern = /^[6-9]\d{9}$|^\+91\s?[6-9]\d{9}$/;
    const cleanPhone = phone.value.replace(/\s/g, '');
    if (!phonePattern.test(cleanPhone)) {
      setInvalid(phone, 'Please enter a valid 10-digit Indian phone number.');
      valid = false;
    } else {
      setValid(phone);
    }

    // Validate Email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email.value.trim())) {
      setInvalid(email, 'Please enter a valid email address.');
      valid = false;
    } else {
      setValid(email);
    }

    // Validate Service
    if (!service.value) {
      setInvalid(service, 'Please select a service.');
      valid = false;
    } else {
      setValid(service);
    }

    // Validate Date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(date.value);
    if (!date.value || selectedDate < today) {
      setInvalid(date, 'Please select a valid future date.');
      valid = false;
    } else {
      setValid(date);
    }

    // Validate Time
    if (!time.value) {
      setInvalid(time, 'Please select a preferred time slot.');
      valid = false;
    } else {
      setValid(time);
    }

    if (valid) {
      // Show success message
      form.style.opacity = '0';
      form.style.transition = 'opacity 0.4s ease';
      setTimeout(() => {
        form.classList.add('d-none');
        successMsg.classList.remove('d-none');
        successMsg.style.animation = 'fadeUp 0.6s ease forwards';
      }, 400);

      // Log booking details (in production, send to server)
      console.log('Booking submitted:', {
        name: name.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        service: service.value,
        date: date.value,
        time: time.value
      });
    }
  });

  // Real-time validation on blur
  const fields = form.querySelectorAll('.custom-input');
  fields.forEach(field => {
    field.addEventListener('blur', () => {
      if (field.classList.contains('is-invalid') && field.value.trim()) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
      }
    });
  });
}

/** Helper: mark input as invalid */
function setInvalid(input, message) {
  input.classList.remove('is-valid');
  input.classList.add('is-invalid');
  const feedback = input.nextElementSibling;
  if (feedback && feedback.classList.contains('invalid-feedback')) {
    feedback.textContent = message;
  }
}

/** Helper: mark input as valid */
function setValid(input) {
  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
}

/* ─────────────────────────────────────────
   7. SET MINIMUM DATE on booking form
───────────────────────────────────────── */
function setMinBookingDate() {
  const dateInput = document.getElementById('bookDate');
  if (!dateInput) return;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;
}

/* ─────────────────────────────────────────
   8. BACK TO TOP BUTTON
───────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─────────────────────────────────────────
   9. HERO PARTICLES
───────────────────────────────────────── */
function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  const count = 20;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    // Random position and timing
    const size = Math.random() * 4 + 2;
    const left = Math.random() * 100;
    const duration = Math.random() * 12 + 8;
    const delay = Math.random() * 10;

    p.style.cssText = `
      left: ${left}%;
      width: ${size}px;
      height: ${size}px;
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      opacity: 0;
    `;

    container.appendChild(p);
  }
}

/* ─────────────────────────────────────────
   10. NAVBAR COLLAPSE CLOSE ON LINK CLICK
       (additional coverage for mobile)
───────────────────────────────────────── */
document.addEventListener('click', (e) => {
  const navCollapse = document.getElementById('navbarNav');
  if (!navCollapse) return;

  const isNavbarOpen = navCollapse.classList.contains('show');
  const clickedInsideNav = navCollapse.contains(e.target);
  const clickedToggler = e.target.closest('.navbar-toggler');

  if (isNavbarOpen && !clickedInsideNav && !clickedToggler) {
    const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
    if (bsCollapse) bsCollapse.hide();
  }
});

/* ─────────────────────────────────────────
   11. TESTIMONIAL CAROUSEL AUTO-PAUSE
       (pause on hover for accessibility)
───────────────────────────────────────── */
const carousel = document.getElementById('testimonialCarousel');
if (carousel) {
  const bsCarousel = new bootstrap.Carousel(carousel, {
    interval: 5000,
    pause: 'hover',
    wrap: true
  });
}
