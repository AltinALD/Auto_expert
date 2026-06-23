(function () {
  'use strict';

  // ===== Header scroll effect =====
  const header = document.getElementById('header');
  const floatCta = document.getElementById('floatCta');

  function onScroll() {
    const scrolled = window.scrollY > 50;
    header.classList.toggle('header--scrolled', scrolled);
    floatCta.classList.toggle('float-cta--visible', window.scrollY > 400);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ===== Mobile navigation =====
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  navToggle.addEventListener('click', function () {
    const isOpen = nav.classList.toggle('nav--open');
    navToggle.classList.toggle('nav-toggle--active', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  nav.querySelectorAll('.nav__link').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('nav--open');
      navToggle.classList.remove('nav-toggle--active');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // ===== Hero slider =====
  const slides = document.querySelectorAll('.hero__slide');
  const dots = document.querySelectorAll('.hero__dot');
  let currentSlide = 0;
  let slideInterval;

  function goToSlide(index) {
    slides[currentSlide].classList.remove('hero__slide--active');
    dots[currentSlide].classList.remove('hero__dot--active');
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('hero__slide--active');
    dots[currentSlide].classList.add('hero__dot--active');
  }

  function nextSlide() {
    goToSlide(currentSlide + 1);
  }

  function prevSlide() {
    goToSlide(currentSlide - 1);
  }

  function startAutoplay() {
    slideInterval = setInterval(nextSlide, 6000);
  }

  function resetAutoplay() {
    clearInterval(slideInterval);
    startAutoplay();
  }

  document.getElementById('heroNext').addEventListener('click', function () {
    nextSlide();
    resetAutoplay();
  });

  document.getElementById('heroPrev').addEventListener('click', function () {
    prevSlide();
    resetAutoplay();
  });

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      goToSlide(parseInt(dot.dataset.slide, 10));
      resetAutoplay();
    });
  });

  startAutoplay();

  // ===== Scroll animations =====
  const animatedElements = document.querySelectorAll(
    '.service-card, .about__image, .about__content, .booking__form, .booking__alt, .contact__card'
  );

  animatedElements.forEach(function (el) {
    el.classList.add('fade-up');
  });

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-up--visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  animatedElements.forEach(function (el) {
    observer.observe(el);
  });

  // ===== Booking form =====
  const form = document.getElementById('bookingForm');
  const modal = document.getElementById('successModal');
  const modalClose = document.getElementById('modalClose');
  const modalBackdrop = document.getElementById('modalBackdrop');

  const serviceLabels = {
    HU: 'Hauptuntersuchung (HU)',
    AU: 'Abgasuntersuchung (AU)',
    'HU+AU': 'HU + AU kombiniert',
    Aenderung: 'Änderungsabnahme nach § 19 Abs. 3 StVZO',
    Gutachten: 'Schadengutachten',
    Sachverstaendiger: 'Kfz-Sachverständiger',
    Gas: 'Gasanlagenprüfung (LPG/CNG)',
    Sonstiges: 'Sonstiges'
  };

  function validateForm() {
    let valid = true;

    const name = document.getElementById('name');
    const phone = document.getElementById('phone');
    const service = document.getElementById('service');
    const nameError = document.getElementById('nameError');
    const phoneError = document.getElementById('phoneError');
    const serviceError = document.getElementById('serviceError');

    nameError.textContent = '';
    phoneError.textContent = '';
    serviceError.textContent = '';

    if (!name.value.trim()) {
      nameError.textContent = 'Bitte geben Sie Ihren Namen ein.';
      valid = false;
    }

    if (!phone.value.trim() || phone.value.trim().length < 6) {
      phoneError.textContent = 'Bitte geben Sie eine gültige Telefonnummer ein.';
      valid = false;
    }

    if (!service.value) {
      serviceError.textContent = 'Bitte wählen Sie eine Leistung.';
      valid = false;
    }

    return valid;
  }

  function openModal() {
    modal.classList.add('modal--open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('modal--open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('modal--open')) {
      closeModal();
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateForm()) return;

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const service = document.getElementById('service').value;
    const date = document.getElementById('date').value;
    const vehicle = document.getElementById('vehicle').value.trim();
    const message = document.getElementById('message').value.trim();

    const subject = encodeURIComponent('Terminanfrage – ' + (serviceLabels[service] || service));
    const bodyLines = [
      'Neue Terminanfrage über die Website:',
      '',
      'Name: ' + name,
      'Telefon: ' + phone
    ];

    if (email) bodyLines.push('E-Mail: ' + email);
    bodyLines.push('Leistung: ' + (serviceLabels[service] || service));
    if (date) bodyLines.push('Wunschtermin: ' + date);
    if (vehicle) bodyLines.push('Fahrzeug: ' + vehicle);
    if (message) bodyLines.push('Nachricht: ' + message);

    const body = encodeURIComponent(bodyLines.join('\n'));
    const mailto = 'mailto:info@autoexpert-online.de?subject=' + subject + '&body=' + body;

    window.location.href = mailto;

    setTimeout(function () {
      openModal();
      form.reset();
    }, 500);
  });

  // ===== Set minimum date for booking =====
  const dateInput = document.getElementById('date');
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  dateInput.setAttribute('min', yyyy + '-' + mm + '-' + dd);

  // ===== Active nav link on scroll =====
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  function highlightNav() {
    const scrollPos = window.scrollY + 120;

    sections.forEach(function (section) {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(function (link) {
          link.style.color = '';
          if (link.getAttribute('href') === '#' + id) {
            link.style.color = 'var(--red)';
          }
        });
      }
    });
  }

  window.addEventListener('scroll', highlightNav, { passive: true });
})();
