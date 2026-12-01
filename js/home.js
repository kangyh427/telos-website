/* 텔로스 회사 첫 화면(/ · /en/) 움직임 · 2026-12-01
 * - 휴대폰 메뉴 열고 닫기
 * - 구간이 화면에 들어오면 is-in(글은 늘 읽히고, 자바스크립트가 있을 때만 들어오는 움직임)
 * - 만든 것 판: 한 줄만 열리게(details name 을 모르는 브라우저용)
 * - 메일 주소 복사
 * 개인정보 0 · 바깥으로 보내는 것 없음
 */
(function () {
  var doc = document.documentElement;

  // 휴대폰 메뉴
  var toggle = document.getElementById('barToggle');
  var nav = document.getElementById('barNav');
  if (toggle && nav) {
    var openLabel = toggle.getAttribute('aria-label') || '';
    var closeLabel = doc.lang === 'en' ? 'Close menu' : '메뉴 닫기';
    function setOpen(on) {
      nav.classList.toggle('is-open', on);
      toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
      toggle.setAttribute('aria-label', on ? closeLabel : openLabel);
    }
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); }
    });
  }

  // 들어오는 움직임
  var items = [].slice.call(document.querySelectorAll('[data-r], .shutter, .nai-photo'));
  var sheet = document.querySelector('.sheet');
  function show(el) { el.classList.add('is-in'); }
  if (!('IntersectionObserver' in window)) {
    items.forEach(show);
    if (sheet) show(sheet);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
    if (sheet) requestAnimationFrame(function () { show(sheet); });
  }
  // 인쇄 · 전체 화면 갈무리 때 숨은 것 없게
  window.addEventListener('beforeprint', function () { items.forEach(show); });

  // 만든 것 판: 한 줄만 열리게
  var rows = [].slice.call(document.querySelectorAll('details[name="works"]'));
  rows.forEach(function (row) {
    row.addEventListener('toggle', function () {
      if (!row.open) return;
      rows.forEach(function (other) { if (other !== row && other.open) other.open = false; });
    });
  });

  // 메일 주소 복사
  var copy = document.getElementById('copyMail');
  var note = document.getElementById('copyMailNote');
  if (copy) {
    var mail = copy.getAttribute('data-mail');
    var done = doc.lang === 'en' ? 'Copied' : '복사했습니다';
    var fail = doc.lang === 'en' ? 'Copy failed. Please type ' + mail : '복사가 안 됐습니다. ' + mail;
    copy.addEventListener('click', function () {
      function ok() { if (note) note.textContent = done; }
      function no() { if (note) note.textContent = fail; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(ok, no);
      } else {
        try {
          var t = document.createElement('textarea');
          t.value = mail; t.setAttribute('readonly', ''); t.style.position = 'absolute'; t.style.left = '-9999px';
          document.body.appendChild(t); t.select();
          document.execCommand('copy') ? ok() : no();
          document.body.removeChild(t);
        } catch (err) { no(); }
      }
    });
  }
})();
