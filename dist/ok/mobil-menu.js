/* Dar ekranlarda üst menü: bağlantılar sığmadığında "Menü" düğmesiyle açılan liste. Bütün sayfalarda aynı. */
(function () {
  var css = '@media (max-width: 820px){' +
    '.mm-dugme{display:inline-flex;align-items:center;gap:6px;margin-left:auto;padding:6px 10px;border:1px solid currentColor;background:transparent;color:inherit;font:600 12px/1 var(--es-aralik,monospace);letter-spacing:.06em;text-transform:uppercase;cursor:pointer;border-radius:3px}' +
    '.mm-dugme i{display:block;width:16px;height:2px;background:currentColor;box-shadow:0 -5px 0 currentColor,0 5px 0 currentColor}' +
    '.ust-cubuk .ust-nav{display:none!important}' +
    '.ust-cubuk.mm-acik .ust-nav{display:flex!important;flex-direction:column;align-items:stretch;gap:0;position:absolute;left:0;right:0;top:100%;background:#f9f9f3;border-bottom:1px solid #e3e3e0;box-shadow:0 10px 24px rgba(0,0,0,.08);padding:6px 0;z-index:60}' +
    '.ust-cubuk.mm-acik .ust-nav>a{display:block;padding:12px 20px;color:#2f2f2f!important;border-bottom:0;font-size:13px}' +
    '.ust-cubuk.mm-acik .ust-nav>a[aria-current]{background:#ebeae2}' +
    '.marka span{display:inline!important;font-size:14px}' +
    '}' +
    '@media (min-width: 821px){.mm-dugme{display:none}}';
  function kur() {
    var cubuk = document.querySelector('.ust-cubuk');
    var nav = cubuk && cubuk.querySelector('.ust-nav');
    if (!nav || cubuk.querySelector('.mm-dugme')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'mm-dugme'; b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', 'Menüyü aç'); b.innerHTML = '<i aria-hidden="true"></i>Menü';
    cubuk.insertBefore(b, nav);
    if (getComputedStyle(cubuk).position === 'static') cubuk.style.position = 'relative';
    function kapat() { cubuk.classList.remove('mm-acik'); b.setAttribute('aria-expanded', 'false'); }
    b.addEventListener('click', function () {
      var acik = cubuk.classList.toggle('mm-acik'); b.setAttribute('aria-expanded', String(acik));
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) kapat(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
    document.addEventListener('click', function (e) { if (!cubuk.contains(e.target)) kapat(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
