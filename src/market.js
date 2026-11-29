// Package price set to USD 659. Comparison figures retain the ECB 2026-11-27 conversion.
// English copy and USD pricing for every visitor.
(function () {
  var PRICES = {
    sprint: 'US$659', perVideo: 'US$65.90', perVideoRange: 'US$65.90 per video',
    discounted: 'US$560.15', insteadOf: 'US$560.15 instead of US$659',
    offBrief: '15% off (US$560.15)', strike: 'US$1,205.27', saveBadge: 'SAVE 45% (US$546.27)',
    vsBatch: 'vs. US$1,205.27–US$2,520.11 with creators', tradRange: 'US$1,205.27–US$2,520.11+',
    tradCost: 'US$252.01–US$712.21+ per video', extraHook: '+US$49.31–US$98.61 per extra hook',
    creatorRate: 'US$301.32 × 4 creators', oneCreator: 'US$493.07',
    sprintTotal: '(US$659 total)', perTen: '/ 10 creatives'
  };
  document.documentElement.lang = 'en';
  document.querySelectorAll('[data-price]').forEach(function (el) {
    var price = PRICES[el.getAttribute('data-price')];
    if (price) el.textContent = price;
  });

  function setContactTab(tab) {
    var brief = document.getElementById('contact-form');
    var call = document.getElementById('call-form');
    var tabs = document.querySelectorAll('[data-contact-tab]');
    tabs.forEach(function (btn) {
      var active = btn.getAttribute('data-contact-tab') === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (brief) brief.hidden = tab !== 'brief';
    if (call) call.hidden = tab !== 'call';
  }

  function focusCallForm() {
    var name = document.getElementById('call-nombre');
    var box = document.getElementById('formulario');
    var target = name || box;
    if (target) {
      var top = target.getBoundingClientRect().top + window.pageYOffset - 120;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    if (name) window.setTimeout(function () { name.focus({ preventScroll: true }); }, 500);
  }

  document.addEventListener('click', function (e) {
    var tabBtn = e.target.closest('[data-contact-tab]');
    if (tabBtn) {
      e.preventDefault();
      setContactTab(tabBtn.getAttribute('data-contact-tab'));
      focusCallForm();
      return;
    }
    var link = e.target.closest('a[href="#formulario"], a[href="#contacto"]');
    if (link && document.getElementById('formulario')) {
      e.preventDefault();
      if (location.hash !== '#formulario') history.pushState(null, '', '#formulario');
      focusCallForm();
    }
  });

  if (window.location.hash === '#formulario' || window.location.hash === '#contacto' || window.location.hash === '#llamada' || window.location.hash === '#call') {
    setContactTab('call');
    window.setTimeout(focusCallForm, 80);
  }
})();
