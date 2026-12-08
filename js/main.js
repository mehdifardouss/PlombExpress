/**
 * Plomb'Express - Interactive Frontend Script
 * Vanilla ES6+, modular, accessible and zero external dependencies.
 */
(function () {
  'use strict';

  /**
   * Central site configuration.
   * Update these placeholder values with real company details before production launch.
   */
  const SITE_CONFIG = {
    companyName: "Plomb'Express",
    phoneRaw: '+33400000000',
    whatsappNumber: '33600000000',
    email: 'bonjour@plombexpress.example'
  };

  const VALIDATION_RULES = {
    name: {
      regex: /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,60}$/,
      requiredMsg: 'Veuillez renseigner votre nom complet.',
      invalidMsg: 'Veuillez saisir un nom valide (2 à 60 lettres).'
    },
    phone: {
      regex: /^(?:(?:\+|00)33\s?|0)[1-9](?:[\s.-]?\d{2}){4}$/,
      requiredMsg: 'Veuillez renseigner votre numéro de téléphone.',
      invalidMsg: 'Format attendu : 06 12 34 56 78 ou +33 6 12 34 56 78.'
    },
    email: {
      regex: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
      requiredMsg: 'Veuillez renseigner votre adresse e-mail.',
      invalidMsg: 'Veuillez saisir une adresse e-mail valide.'
    },
    service: {
      requiredMsg: 'Veuillez sélectionner un type de service.'
    },
    message: {
      minLength: 15,
      requiredMsg: 'Veuillez décrire votre besoin ou votre problème.',
      invalidMsg: 'Merci de détailler votre demande (au moins 15 caractères).'
    }
  };

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  /* ------------------------------------------------------------------------
     Header Scroll State & Back to Top
     ------------------------------------------------------------------------ */

  function initScrollControls() {
    const header = document.querySelector('[data-header]');
    const backToTopBtn = document.querySelector('[data-back-to-top]');
    const whatsappFab = document.querySelector('.fab--whatsapp');

    if (!header && !backToTopBtn && !whatsappFab) return;

    const updateOnScroll = () => {
      const y = window.scrollY || window.pageYOffset;
      if (header) {
        header.classList.toggle('is-scrolled', y > 20);
      }
      if (backToTopBtn) {
        backToTopBtn.classList.toggle('is-visible', y > 420);
      }
      if (whatsappFab) {
        whatsappFab.classList.toggle('is-visible', y > 260);
      }
    };

    window.addEventListener('scroll', updateOnScroll, { passive: true });
    updateOnScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Desktop Dropdown Navigation
     ------------------------------------------------------------------------ */

  function initDropdowns() {
    const dropdowns = document.querySelectorAll('[data-dropdown]');
    if (!dropdowns.length) return;

    const closeAll = () => {
      dropdowns.forEach((dropdown) => {
        dropdown.classList.remove('is-open');
        const trigger = dropdown.querySelector('[data-dropdown-trigger]');
        if (trigger) trigger.setAttribute('aria-expanded', 'false');
      });
    };

    dropdowns.forEach((dropdown) => {
      const trigger = dropdown.querySelector('[data-dropdown-trigger]');
      if (!trigger) return;

      trigger.addEventListener('click', (event) => {
        event.stopPropagation();
        const isOpen = dropdown.classList.contains('is-open');
        closeAll();
        if (!isOpen) {
          dropdown.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      dropdown.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeAll);
      });
    });

    document.addEventListener('click', closeAll);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeAll();
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */

  function initMobileMenu() {
    const toggleBtn = document.querySelector('[data-mobile-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    if (!toggleBtn || !drawer) return;

    const setOpenState = (open) => {
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute(
        'aria-label',
        open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
      );
      if (open) {
        drawer.hidden = false;
        drawer.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      } else {
        drawer.classList.remove('is-open');
        drawer.hidden = true;
        document.body.style.overflow = '';
      }
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = drawer.classList.contains('is-open');
      setOpenState(!isOpen);
    });

    drawer.addEventListener('click', (event) => {
      if (event.target === drawer) {
        setOpenState(false);
      }
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpenState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpenState(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && drawer.classList.contains('is-open')) {
        setOpenState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations
     ------------------------------------------------------------------------ */

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Service Category Filter
     ------------------------------------------------------------------------ */

  function initServiceFilters() {
    const filterButtons = document.querySelectorAll('[data-filter]');
    const serviceCards = document.querySelectorAll('[data-category]');
    if (!filterButtons.length || !serviceCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter');

        filterButtons.forEach((other) => {
          const active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', String(active));
        });

        serviceCards.forEach((card) => {
          const category = card.getAttribute('data-category');
          const matches = selected === 'all' || category === selected;
          card.classList.toggle('is-hidden', !matches);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Dynamic Service Selection (Buttons, Links & Query Param)
     ------------------------------------------------------------------------ */

  function selectServiceInForm(serviceName) {
    const select = document.querySelector('[data-service-select]');
    if (!select || !serviceName) return false;

    const match = Array.from(select.options).find(
      (opt) => opt.value.toLowerCase() === serviceName.trim().toLowerCase()
    );

    if (match) {
      select.value = match.value;
      select.classList.remove('is-invalid');
      select.classList.add('is-valid');
      const errorEl = document.getElementById('error-service');
      if (errorEl) errorEl.textContent = '';
      return true;
    }
    return false;
  }

  function initDynamicServiceSelection() {
    const params = new URLSearchParams(window.location.search);
    const urlService = params.get('service');
    if (urlService) {
      selectServiceInForm(urlService);
    }

    const triggers = document.querySelectorAll('[data-request-quote], [data-select-service]');
    triggers.forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        const serviceName =
          trigger.getAttribute('data-request-quote') ||
          trigger.getAttribute('data-select-service');
        if (!serviceName) return;

        const hasSelectOnPage = selectServiceInForm(serviceName);
        if (trigger.hasAttribute('data-request-quote') && hasSelectOnPage) {
          event.preventDefault();
          const contactTarget =
            document.getElementById('contact') || document.getElementById('contact-form');
          if (contactTarget) {
            contactTarget.scrollIntoView({ behavior: 'smooth' });
            const nameInput = document.getElementById('contact-name');
            if (nameInput) {
              setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
            }
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     FAQ Accordion
     ------------------------------------------------------------------------ */

  function initFaqAccordion() {
    const faqRoot = document.querySelector('[data-faq]');
    if (!faqRoot) return;

    const items = faqRoot.querySelectorAll('.faq-item');
    items.forEach((item) => {
      const btn = item.querySelector('.faq-trigger');
      if (!btn) return;

      btn.addEventListener('click', () => {
        const isCurrentlyOpen = item.classList.contains('is-open');

        items.forEach((otherItem) => {
          otherItem.classList.remove('is-open');
          const otherBtn = otherItem.querySelector('.faq-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!isCurrentlyOpen) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Gallery Lightbox
     ------------------------------------------------------------------------ */

  function initLightbox() {
    const modal = document.querySelector('[data-lightbox]');
    const triggers = Array.from(document.querySelectorAll('[data-lightbox-trigger]'));
    if (!modal || !triggers.length) return;

    const imgEl = modal.querySelector('[data-lightbox-img]');
    const titleEl = modal.querySelector('[data-lightbox-title]');
    const descEl = modal.querySelector('[data-lightbox-desc]');
    const closeBtn = modal.querySelector('[data-lightbox-close]');
    const prevBtn = modal.querySelector('[data-lightbox-prev]');
    const nextBtn = modal.querySelector('[data-lightbox-next]');

    let currentIndex = 0;
    let lastFocused = null;

    const renderSlide = (index) => {
      currentIndex = (index + triggers.length) % triggers.length;
      const trigger = triggers[currentIndex];
      const src = trigger.getAttribute('data-src') || '';
      const title = trigger.getAttribute('data-title') || '';
      const desc = trigger.getAttribute('data-desc') || '';

      if (imgEl) {
        imgEl.src = src;
        imgEl.alt = title;
      }
      if (titleEl) titleEl.textContent = title;
      if (descEl) descEl.textContent = desc;
    };

    const openLightbox = (index) => {
      lastFocused = document.activeElement;
      renderSlide(index);
      modal.hidden = false;
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
    };

    const closeLightbox = () => {
      modal.classList.remove('is-open');
      modal.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    };

    triggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => openLightbox(index));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

    modal.addEventListener('click', (event) => {
      if (event.target === modal) closeLightbox();
    });

    document.addEventListener('keydown', (event) => {
      if (!modal.classList.contains('is-open')) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
      if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & Interactive Submission
     ------------------------------------------------------------------------ */

  function validateField(field) {
    const name = field.name;
    const value = field.value.trim();
    const rule = VALIDATION_RULES[name];
    const errorEl = document.getElementById(`error-${name}`);
    let errorMessage = '';

    if (rule) {
      if (!value) {
        errorMessage = rule.requiredMsg;
      } else if (rule.regex && !rule.regex.test(value)) {
        errorMessage = rule.invalidMsg;
      } else if (rule.minLength && value.length < rule.minLength) {
        errorMessage = rule.invalidMsg;
      }
    }

    const isValid = errorMessage === '';
    field.classList.toggle('is-invalid', !isValid);
    field.classList.toggle('is-valid', isValid);
    field.setAttribute('aria-invalid', String(!isValid));

    if (errorEl) {
      errorEl.textContent = errorMessage;
    }

    return isValid;
  }

  function initContactForm() {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return;

    const fields = Array.from(form.querySelectorAll('input, select, textarea'));
    const messageField = form.querySelector('textarea[name="message"]');
    const counterEl = form.querySelector('[data-char-counter]');
    const feedbackEl = document.getElementById('form-feedback');

    if (messageField && counterEl) {
      const updateCounter = () => {
        counterEl.textContent = `${messageField.value.length} / 1000`;
      };
      messageField.addEventListener('input', updateCounter);
      updateCounter();
    }

    fields.forEach((field) => {
      field.addEventListener('blur', () => {
        field.dataset.touched = 'true';
        validateField(field);
      });

      const eventType = field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(eventType, () => {
        if (field.dataset.touched === 'true' || field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      let allValid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        field.dataset.touched = 'true';
        const valid = validateField(field);
        if (!valid && allValid) {
          allValid = false;
          firstInvalid = field;
        }
      });

      if (!allValid) {
        if (feedbackEl) {
          feedbackEl.className = 'form-feedback form-feedback--error is-visible';
          feedbackEl.textContent =
            'Merci de corriger les champs indiqués en rouge avant de valider votre demande.';
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const data = {
        name: form.elements.name.value.trim(),
        phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(),
        service: form.elements.service.value.trim(),
        message: form.elements.message.value.trim()
      };

      const whatsappMessage = [
        `Bonjour ${SITE_CONFIG.companyName},`,
        `Je souhaite demander un devis pour : ${data.service}.`,
        `Nom : ${data.name}`,
        `Téléphone : ${data.phone}`,
        `E-mail : ${data.email}`,
        `Détails : ${data.message}`
      ].join('\n');

      const mailtoSubject = `Demande de devis - ${data.service} (${data.name})`;
      const mailtoUrl = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
        mailtoSubject
      )}&body=${encodeURIComponent(whatsappMessage)}`;

      if (feedbackEl) {
        feedbackEl.className = 'form-feedback form-feedback--success is-visible';
        feedbackEl.innerHTML = `
          <strong>Demande prête pour « ${escapeHtml(data.service)} » !</strong>
          <p style="margin-top:0.35rem;">
            Merci ${escapeHtml(data.name)}. Vos informations ont bien été vérifiées.
            Ce site étant une vitrine statique sans serveur connecté, vous pouvez transmettre votre
            demande immédiatement via WhatsApp ou votre messagerie :
          </p>
          <div class="form-feedback__actions">
            <a href="${buildWhatsAppUrl(whatsappMessage)}" target="_blank" rel="noopener noreferrer" class="btn btn--whatsapp btn--sm">Envoyer sur WhatsApp</a>
            <a href="${mailtoUrl}" class="btn btn--outline btn--sm">Envoyer par e-mail</a>
          </div>
        `;
      }

      form.reset();
      fields.forEach((field) => {
        field.classList.remove('is-valid', 'is-invalid');
        field.removeAttribute('aria-invalid');
        delete field.dataset.touched;
      });
      if (counterEl) counterEl.textContent = '0 / 1000';
    });
  }

  /* ------------------------------------------------------------------------
     WhatsApp Pre-filled Links & Current Year
     ------------------------------------------------------------------------ */

  function initWhatsAppLinks() {
    const links = document.querySelectorAll('[data-whatsapp-link]');
    links.forEach((link) => {
      const topic = link.getAttribute('data-whatsapp-topic') || 'une demande de devis plomberie';
      const text = `Bonjour ${SITE_CONFIG.companyName}, je vous contacte pour ${topic}.`;
      link.setAttribute('href', buildWhatsAppUrl(text));
    });
  }

  function initDynamicYear() {
    const yearEls = document.querySelectorAll('[data-year]');
    const currentYear = String(new Date().getFullYear());
    yearEls.forEach((el) => {
      el.textContent = currentYear;
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */

  document.addEventListener('DOMContentLoaded', () => {
    initScrollControls();
    initDropdowns();
    initMobileMenu();
    initScrollReveal();
    initServiceFilters();
    initDynamicServiceSelection();
    initFaqAccordion();
    initLightbox();
    initContactForm();
    initWhatsAppLinks();
    initDynamicYear();
  });
})();
