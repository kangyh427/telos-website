/* IF 영어 소개(/en/if/) · 2026-12-01
 * - 「I want to play this」: lab_interest 를 한 번만 보내고(lab_id if-alt-history-game · 미리보기와 같음),
 *   고맙다는 글을 보이고 단추를 잠금. 결제 없음 · 이름이나 연락처를 받지 않음
 * - 그림이 화면에 들어오면 is-in(살짝 당겨 오는 움직임 · 움직임 줄이기 설정이면 없음)
 */
(function () {
  var sent = false;
  var buttons = [].slice.call(document.querySelectorAll('.js-play'));
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      if (!sent && typeof gtag === 'function') {
        gtag('event', 'lab_interest', { lab_id: 'if-alt-history-game' });
      }
      sent = true;
      buttons.forEach(function (o) { o.disabled = true; });
      var t = b.parentNode.querySelector('.thanks');
      if (t) t.classList.add('show');
    });
  });

  var items = [].slice.call(document.querySelectorAll('.path, [data-r]'));
  if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  items.forEach(function (el) { io.observe(el); });
})();
