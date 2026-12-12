/* JobPrivacy – shared helpers: navigation, tabs, and security utilities */
(function () {
  'use strict';

  /* ---------- Security helpers (exposed on window.JP) ---------- */

  // Escape text before it is ever placed into HTML (output escaping).
  function escapeHtml(value) {
    return String(value).replace(/[&<>"'`=\/]/g, function (ch) {
      return {
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
        "'": '&#39;', '`': '&#96;', '=': '&#61;', '/': '&#47;'
      }[ch];
    });
  }

  // Strip control characters and trim; cap length (input validation).
  function cleanText(value, maxLen) {
    var s = String(value == null ? '' : value)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim();
    return s.length > maxLen ? s.slice(0, maxLen) : s;
  }

  // Create an element with text content only (never innerHTML for dynamic data).
  function el(tag, props, children) {
    var node = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      if (k === 'text') node.textContent = props[k];
      else if (k === 'class') node.className = props[k];
      else node.setAttribute(k, props[k]);
    });
    (children || []).forEach(function (c) {
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  window.JP = { escapeHtml: escapeHtml, cleanText: cleanText, el: el, clear: clear };

  /* ---------- Mobile navigation ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    var toggle = document.querySelector('.nav-toggle');
    var links = document.getElementById('nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', function () {
        var open = links.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    /* ---------- Accessible tabs ---------- */
    document.querySelectorAll('[data-tabs]').forEach(function (group) {
      var buttons = Array.prototype.slice.call(group.querySelectorAll('.tab-btn'));
      function select(btn) {
        buttons.forEach(function (b) {
          var selected = b === btn;
          b.setAttribute('aria-selected', selected ? 'true' : 'false');
          b.tabIndex = selected ? 0 : -1;
          var panel = document.getElementById(b.getAttribute('aria-controls'));
          if (panel) panel.hidden = !selected;
        });
      }
      buttons.forEach(function (b, i) {
        b.addEventListener('click', function () { select(b); });
        b.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight') next = buttons[(i + 1) % buttons.length];
          if (e.key === 'ArrowLeft') next = buttons[(i - 1 + buttons.length) % buttons.length];
          if (next) { e.preventDefault(); select(next); next.focus(); }
        });
      });
      // Allow deep links such as activities.html#simulator
      var hash = window.location.hash.replace('#', '');
      var initial = buttons.filter(function (b) { return b.getAttribute('aria-controls') === 'panel-' + hash; })[0];
      select(initial || buttons[0]);
    });

    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();

    /* ---------- Header shadow + back-to-top button ---------- */
    var header = document.querySelector('.site-header');
    var toTop = document.createElement('button');
    toTop.type = 'button';
    toTop.className = 'to-top';
    toTop.setAttribute('aria-label', 'Back to top');
    toTop.textContent = '↑';
    document.body.appendChild(toTop);
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) header.classList.toggle('scrolled', y > 8);
      toTop.classList.toggle('show', y > 600);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Gentle reveal on scroll (skipped if unsupported) ---------- */
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('IntersectionObserver' in window && !reduce) {
      var targets = document.querySelectorAll('.container > section, .stat-card, .stage, .contact-cards .cc');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
      targets.forEach(function (t) {
        t.classList.add('reveal');
        io.observe(t);
      });
      document.documentElement.classList.add('js-reveal');
    }
  });
})();
