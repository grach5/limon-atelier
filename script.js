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
     Shared motion flag — every enhancement below (reveal,
     card tilt, hero parallax, citrus-burst spin via CSS) is
     skipped entirely when the user asked for less motion.
  --------------------------------------------------------- */
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     3D tilt on service cards
     Perspective lives on .services-grid (CSS), preserve-3d on
     the card; here we just compute rotateX/rotateY from the
     cursor position and let CSS transition handle the reset.
  --------------------------------------------------------- */
  var supportsFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!prefersReducedMotion && supportsFinePointer) {
    var TILT_MAX_DEG = 7; // matches --tilt-max in styles.css

    document.querySelectorAll('.service-card').forEach(function (card) {
      function onMove(e) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;   // 0 → 1 across the card
        var py = (e.clientY - rect.top) / rect.height;   // 0 → 1 down the card
        var clampedX = Math.min(Math.max(px, 0), 1);
        var clampedY = Math.min(Math.max(py, 0), 1);

        var rotateY = (clampedX - 0.5) * 2 * TILT_MAX_DEG;   // left/right tilt
        var rotateX = (0.5 - clampedY) * 2 * TILT_MAX_DEG;   // up/down tilt

        card.style.transform =
          'rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg)';

        // Glare follows the cursor; shadow leans away from the tilt so it
        // reads as light coming from the direction the card leans toward.
        card.style.setProperty('--glare-x', (clampedX * 100).toFixed(1) + '%');
        card.style.setProperty('--glare-y', (clampedY * 100).toFixed(1) + '%');
        card.style.setProperty('--glare-o', '1');

        var shadowX = (-rotateY * 2).toFixed(1);
        var shadowY = (16 - rotateX * 2).toFixed(1);
        card.style.boxShadow = shadowX + 'px ' + shadowY + 'px 36px -18px rgba(18, 36, 31, 0.4)';
      }

      function onLeave() {
        card.style.transform = '';
        card.style.boxShadow = '';
        card.style.setProperty('--glare-o', '0');
      }

      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
    });
  }

  /* ---------------------------------------------------------
     Hero parallax
     The decorative citrus-burst moves at a fraction of scroll
     speed via a CSS custom property + translateY (no
     background-attachment:fixed). Read/write is batched behind
     requestAnimationFrame so scroll stays smooth.
  --------------------------------------------------------- */
  var heroSection = document.querySelector('.hero');
  var heroBurst = document.querySelector('.hero-burst');

  if (!prefersReducedMotion && heroSection && heroBurst) {
    var PARALLAX_FACTOR = 0.18; // burst moves slower than the page
    var parallaxTicking = false;

    function updateParallax() {
      var top = heroSection.getBoundingClientRect().top;
      var offset = top * -PARALLAX_FACTOR;
      heroBurst.style.setProperty('--parallax-offset', offset.toFixed(1) + 'px');
      parallaxTicking = false;
    }

    function onScroll() {
      if (!parallaxTicking) {
        window.requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateParallax();
  }

  /* ---------------------------------------------------------
     Reveal-on-scroll (progressive enhancement, respects
     prefers-reduced-motion via CSS fallback already applied)
  --------------------------------------------------------- */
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
