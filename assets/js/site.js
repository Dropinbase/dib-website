/* Dropinbase — site.js
   Plain JavaScript, no dependencies. Three small jobs:
   1. colour-scheme toggle (system preference by default, manual override remembered per browser)
   2. the mobile navigation disclosure
   3. the contact form, which composes a mailto: link (there is no backend)
   Plus: flags the hero illustration for its one-time reveal. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Theme ---------- */
  function storedTheme() {
    try { return localStorage.getItem('dropinbase-theme'); } catch (e) { return null; }
  }
  function storeTheme(value) {
    try {
      if (value) { localStorage.setItem('dropinbase-theme', value); }
      else { localStorage.removeItem('dropinbase-theme'); }
    } catch (e) { /* storage unavailable; the choice lasts for this page only */ }
  }
  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function currentTheme() {
    return root.getAttribute('data-theme') || systemTheme();
  }
  function applyTheme(value) {
    if (value) { root.setAttribute('data-theme', value); }
    else { root.removeAttribute('data-theme'); }
    updateToggle();
  }
  function updateToggle() {
    var btn = document.querySelector('.theme-toggle');
    if (!btn) { return; }
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    btn.setAttribute('title', 'Switch to ' + next + ' theme');
  }

  var saved = storedTheme();
  if (saved === 'dark' || saved === 'light') { applyTheme(saved); } else { updateToggle(); }

  document.addEventListener('click', function (event) {
    var btn = event.target.closest && event.target.closest('.theme-toggle');
    if (!btn) { return; }
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    /* If the choice matches the system preference again, forget the override. */
    if (next === systemTheme()) { storeTheme(null); applyTheme(null); }
    else { storeTheme(next); applyTheme(next); }
  });

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () { if (!storedTheme()) { updateToggle(); } };
    if (mq.addEventListener) { mq.addEventListener('change', onChange); }
    else if (mq.addListener) { mq.addListener(onChange); }
  }

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.getAttribute('data-open') === 'true';
      nav.setAttribute('data-open', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.textContent = open ? 'Menu' : 'Close';
      if (!open) {
        var first = nav.querySelector('a');
        if (first) { first.focus(); }
      }
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.getAttribute('data-open') === 'true') {
        nav.setAttribute('data-open', 'false');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.textContent = 'Menu';
        toggle.focus();
      }
    });
  }

  /* ---------- Contact form (mailto) ---------- */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var get = function (name) { var el = form.elements[name]; return el ? String(el.value || '').trim() : ''; };
      var name = get('name');
      var organisation = get('organisation');
      var email = get('email');
      var interest = get('interest');
      var message = get('message');
      var subject = (interest || 'Enquiry') + ' — ' + (organisation || name || 'Dropinbase website');
      var lines = [
        'Name: ' + name,
        'Organisation: ' + organisation,
        'Email: ' + email,
        'Regarding: ' + interest,
        '',
        message
      ];
      var href = 'mailto:info@dropinbase.com'
        + '?subject=' + encodeURIComponent(subject)
        + '&body=' + encodeURIComponent(lines.join('\n'));
      var status = document.getElementById('form-status');
      if (status) {
        status.textContent = 'Your email application should now open with the message prepared. If it does not, write to info@dropinbase.com directly.';
      }
      window.location.href = href;
    });
  }

})();
