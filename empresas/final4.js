document.addEventListener("DOMContentLoaded", function () {
  const urlsPermitidas = [
    "https://sandos.cl/landing-empresas",
    "https://sandos.cl/contacto",
    "https://sandos.cl/landing-empresas#contact"
  ];
  if (urlsPermitidas.includes(window.location.href)) {
    const main = document.querySelector('main.main');
    if (main) {
      main.classList.add('empresas-main');
    }
    if (!document.getElementById('empresas-css')) {
      const link = document.createElement('link');
      link.id = 'empresas-css';
      link.rel = 'stylesheet';
      link.href = '/empresas.css';
      document.head.appendChild(link);
    }
  }
});

window.addEventListener('load', () => {
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    preloader.remove();
  }

  setTimeout(() => {
    const targetSection = document.getElementById('services');
    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth' });
    }
  }, 100); // Ajusta el tiempo según sea necesario
});

(function() {
  "use strict";

  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Initiate glightbox
   */
  const glightbox = GLightbox({
    selector: '.glightbox'
  });

  /**
   * Frequently Asked Questions Toggle
   */
  document.querySelectorAll('.faq-item h3, .faq-item .faq-toggle').forEach((faqItem) => {
    faqItem.addEventListener('click', () => {
      faqItem.parentNode.classList.toggle('faq-active');
    });
  });

})();
