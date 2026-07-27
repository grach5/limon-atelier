(function () {
  'use strict';

  /* ---------------------------------------------------------
     Mobile navigation toggle
  --------------------------------------------------------- */
  var navToggle = document.getElementById('nav-toggle');
  var mainNav = document.getElementById('main-nav');

  function closeNav() {
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Открыть меню');
  }

  function openNav() {
    mainNav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Закрыть меню');
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.contains('is-open');
      if (isOpen) { closeNav(); } else { openNav(); }
    });

    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeNav);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeNav(); }
    });
  }

  /* ---------------------------------------------------------
     Booking form -> WhatsApp
  --------------------------------------------------------- */
  var WHATSAPP_NUMBER = '79855415793'; // +7 985 541-57-93, digits only

  var form = document.getElementById('booking-form');
  var formNote = document.getElementById('form-note');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = form.elements['name'].value.trim();
      var phone = form.elements['phone'].value.trim();
      var service = form.elements['service'].value;
      var comment = form.elements['comment'].value.trim();

      var nameField = form.elements['name'];
      var phoneField = form.elements['phone'];

      var isValid = true;
      if (!name) {
        nameField.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        nameField.removeAttribute('aria-invalid');
      }
      if (!phone) {
        phoneField.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        phoneField.removeAttribute('aria-invalid');
      }

      if (!isValid) {
        formNote.textContent = 'Заполните имя и телефон, чтобы отправить заявку.';
        formNote.classList.remove('is-success');
        return;
      }

      var lines = [
        'Здравствуйте! Хочу записаться в ателье «Лимон».',
        'Имя: ' + name,
        'Телефон: ' + phone,
        'Услуга: ' + service
      ];
      if (comment) {
        lines.push('Комментарий: ' + comment);
      }

      var message = lines.join('\n');
      var url = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);

      window.open(url, '_blank', 'noopener,noreferrer');

      formNote.textContent = 'Заявка открылась в WhatsApp — останется только отправить сообщение.';
      formNote.classList.add('is-success');
    });
  }

  /* ---------------------------------------------------------
     Reveal-on-scroll (progressive enhancement, respects
     prefers-reduced-motion via CSS fallback already applied)
  --------------------------------------------------------- */
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    var revealTargets = document.querySelectorAll(
      '.service-card, .gallery-tile, .trust-card, .payment-card, .about .section-body, .booking-form'
    );

    revealTargets.forEach(function (el) { el.classList.add('reveal'); });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealTargets.forEach(function (el) { observer.observe(el); });
  }
})();
