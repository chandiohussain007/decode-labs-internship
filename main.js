// main.js
(function() {
  'use strict';

  function initMobileMenu() {
    const navList = document.getElementById('navList');
    if (!navList) return;

    // Avoid duplicate burger button
    if (document.querySelector('.burger')) return;

    const nav = document.querySelector('.nav');
    if (!nav) return;

    // Create hamburger button
    const burger = document.createElement('button');
    burger.className = 'burger';
    burger.setAttribute('aria-label', 'Menu');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<span></span><span></span><span></span>';
    nav.appendChild(burger);

    let isOpen = false;

    function openMenu() {
      navList.classList.add('open');
      burger.classList.add('open');
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
      isOpen = true;
    }

    function closeMenu() {
      navList.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      isOpen = false;
    }

    function toggleMenu(e) {
      e.stopPropagation();
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    burger.addEventListener('click', toggleMenu);

    // Close drawer when a nav link is clicked
    const links = navList.querySelectorAll('a');
    links.forEach(link => {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 767) {
          closeMenu();
        }
        // Smooth scroll for hash links
        const href = link.getAttribute('href');
        if (href && href.startsWith('#') && href !== '#') {
          e.preventDefault();
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

    // Close drawer on outside click (mobile only)
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 767 && isOpen) {
        const isClickInsideMenu = navList.contains(e.target);
        const isClickOnBurger = burger.contains(e.target);
        if (!isClickInsideMenu && !isClickOnBurger) {
          closeMenu();
        }
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen && window.innerWidth <= 767) {
        closeMenu();
      }
    });

    // Handle resize: if screen becomes desktop, ensure drawer is closed
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 768) {
        if (isOpen) closeMenu();
        if (document.body.classList.contains('menu-open')) {
          document.body.classList.remove('menu-open');
        }
      }
    });
  }

  // Smooth scroll for all hash links (including those not inside nav)
  function initSmoothScroll() {
    const allHashLinks = document.querySelectorAll('a[href^="#"]');
    allHashLinks.forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const hash = this.getAttribute('href');
        if (hash === "#" || hash === "") return;
        const targetElement = document.querySelector(hash);
        if (targetElement) {
          e.preventDefault();
          targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // Close mobile drawer if open (additional safety)
          if (window.innerWidth <= 767) {
            const navList = document.getElementById('navList');
            const burger = document.querySelector('.burger');
            if (navList && navList.classList.contains('open')) {
              navList.classList.remove('open');
              if (burger) burger.classList.remove('open');
              document.body.classList.remove('menu-open');
              if (burger) burger.setAttribute('aria-expanded', 'false');
            }
          }
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initSmoothScroll();
  });
})();