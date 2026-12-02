/*
 * 파일명: js/referrer-carry.js
 * 설명: 쪽 주소 꼬리표를 플레이 설치 꼬리표로 옮겨 붙임(요청 ND-009 · 2026-11-26 · hq-nainote-dev)
 *  - 쪽 주소에 utm_source · utm_content 가 있으면 그 둘을 이어 한 값으로 만든다
 *      예: ?utm_source=x&utm_content=1125x  →  x_1125x
 *          ?utm_source=kakao_share           →  kakao_share
 *          ?utm_content=1125x                →  1125x
 *  - 그 값을 이 쪽의 구글 플레이 링크 referrer 안 utm_content 로 넣는다
 *    (앱이 설치 표 install_attribution.utm_content 에 그대로 적음 · ND-003)
 *  - 이 쪽에서 /install-parents/ 로 가는 링크에는 utm_content 로 이어 붙여, 다음 쪽에서도 끊기지 않게 한다
 *  - 글자는 영문 · 숫자 · _ · - 만 남기고 100자까지 · 개인정보 0 · 입력 칸 0
 *
 * 꼬리표 없이 들어온 사람(요청 ND-020 · 2026-12-02 · hq-nainote-dev)
 *  - 쪽 주소에 utm_ 이 하나도 없으면 「들어온 곳」 이름 하나를 만든다
 *      ref_kakao · ref_naver · ref_google · ref_daum · ref_youtube · ref_facebook · ref_instagram
 *      ref_x · ref_threads · ref_band · ref_line · ref_bing · ref_telos(우리 사이트 안) · ref_none(알 수 없음)
 *      그 밖의 곳 = ref_ + 호스트 이름(점은 - 로 · 예: ref_example-com)
 *  - 쓰는 것 = document.referrer 의 ★호스트 이름만★ + 앱 안 브라우저 표시(카카오톡 · 네이버 앱 등)
 *    주소 전체 · 검색어 · 쪽 경로는 넣지 않는다(개인정보 0)
 *  - 플레이 링크: utm_content=ref_○○ + utm_campaign 뒤에 _ref_○○
 *      까닭 = 지금 나간 부모님 앱(vc51 · 1.25.2 · 2026-10-29)은 utm_content 를 읽지 않고
 *      source · medium · campaign 셋만 64자까지 적음(ND-003 은 다음 판부터) → campaign 뒤에 붙여야 오늘 바로 남음
 *      예: utm_campaign=install_guide → install_guide_ref_kakao
 *  - 우리 사이트 안 /install-parents/ 링크에는 utm_content=ref_○○ 로 이어 붙여 다음 쪽에서도 같은 이름을 씀
 * 쓰는 법: <script src="/js/referrer-carry.js"></script> 를 링크보다 아래(쪽 끝)에 둔다
 */
(function () {
  'use strict';

  var CAMPAIGN_MAX = 64; // 앱 InstallLinkParser.UTM_MAX

  function clean(v) {
    return (v || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 100);
  }

  function carryValue(search) {
    var q = new URLSearchParams(search || '');
    var src = clean(q.get('utm_source'));
    var content = clean(q.get('utm_content'));
    if (src && content) return (src + '_' + content).slice(0, 100);
    return content || src;
  }

  function hasUtm(search) {
    var q = new URLSearchParams(search || '');
    var found = false;
    q.forEach(function (_v, k) { if (/^utm_/i.test(k)) found = true; });
    return found;
  }

  // 앱 안 브라우저(카카오톡 · 네이버 앱 등)는 referrer 를 비우는 일이 많아 표시 글자로 먼저 가름
  var UA_RULES = [
    [/KAKAOTALK/i, 'kakao'],
    [/NAVER\(inapp/i, 'naver'],
    [/DaumApps/i, 'daum'],
    [/Instagram/i, 'instagram'],
    [/FBAN|FBAV|FB_IAB/i, 'facebook'],
    [/Line\//i, 'line'],
    [/BAND\//i, 'band']
  ];

  var HOST_RULES = [
    [/(^|\.)kakao\.com$|(^|\.)kakaocdn\.net$|(^|\.)kakaostory\.com$/, 'kakao'],
    [/(^|\.)naver\.com$|(^|\.)naver\.me$/, 'naver'],
    [/(^|\.)google\.[a-z.]+$|(^|\.)googleusercontent\.com$/, 'google'],
    [/(^|\.)daum\.net$/, 'daum'],
    [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, 'youtube'],
    [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, 'facebook'],
    [/(^|\.)instagram\.com$/, 'instagram'],
    [/(^|\.)t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, 'x'],
    [/(^|\.)threads\.net$|(^|\.)threads\.com$/, 'threads'],
    [/(^|\.)band\.us$/, 'band'],
    [/(^|\.)line\.me$/, 'line'],
    [/(^|\.)bing\.com$/, 'bing'],
    [/(^|\.)telos\.it\.kr$/, 'telos']
  ];

  // 들어온 곳 이름 · referrer = 주소 글(호스트만 씀) · ua = 브라우저 표시 · selfHost = 이 쪽 호스트
  function refTag(referrer, ua, selfHost) {
    var i;
    for (i = 0; i < UA_RULES.length; i++) {
      if (UA_RULES[i][0].test(ua || '')) return 'ref_' + UA_RULES[i][1];
    }
    var host = '';
    try { host = referrer ? new URL(referrer).hostname.toLowerCase() : ''; } catch (e) { host = ''; }
    if (!host) return 'ref_none';
    if (selfHost && host === String(selfHost).toLowerCase()) return 'ref_telos';
    for (i = 0; i < HOST_RULES.length; i++) {
      if (HOST_RULES[i][0].test(host)) return 'ref_' + HOST_RULES[i][1];
    }
    var name = host.replace(/^(www|m)\./, '').replace(/\./g, '-').replace(/[^a-z0-9-]/g, '').slice(0, 30);
    return name ? 'ref_' + name : 'ref_none';
  }

  function withPlayContent(href, value) {
    var u = new URL(href);
    var ref = new URLSearchParams(u.searchParams.get('referrer') || '');
    ref.set('utm_content', value);
    u.searchParams.set('referrer', ref.toString());
    return u.toString();
  }

  // ND-020: utm_content + utm_campaign 뒤에 붙임(지금 나간 앱이 campaign 만 적으므로)
  function withPlayRef(href, tag) {
    var u = new URL(href);
    var ref = new URLSearchParams(u.searchParams.get('referrer') || '');
    ref.set('utm_content', tag);
    var camp = ref.get('utm_campaign') || '';
    if (camp && camp.indexOf('_ref_') === -1) {
      var joined = camp + '_' + tag;
      if (joined.length > CAMPAIGN_MAX) joined = camp.slice(0, CAMPAIGN_MAX - tag.length - 1) + '_' + tag;
      ref.set('utm_campaign', joined.slice(0, CAMPAIGN_MAX));
    }
    u.searchParams.set('referrer', ref.toString());
    return u.toString();
  }

  function withPageContent(href, value) {
    var u = new URL(href, location.href);
    if (u.searchParams.get('utm_content')) return href;
    u.searchParams.set('utm_content', value);
    return u.pathname + u.search + u.hash;
  }

  // 이 쪽에서 쓸 값 고르기 · {mode:'ref'|'carry', value} 또는 null
  function pick(search, referrer, ua, selfHost) {
    var content = clean(new URLSearchParams(search || '').get('utm_content'));
    if (/^ref_[a-z0-9-]+$/.test(content)) return { mode: 'ref', value: content.slice(0, 40) };
    var value = carryValue(search);
    if (value) return { mode: 'carry', value: value };
    if (!hasUtm(search)) return { mode: 'ref', value: refTag(referrer, ua, selfHost) };
    return null;
  }

  function run() {
    var p = pick(location.search, document.referrer, navigator.userAgent, location.hostname);
    if (!p) return;
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      var href = a.getAttribute('href');
      try {
        if (/^https:\/\/play\.google\.com\/store\/apps\/details\?/.test(href)) {
          a.setAttribute('href', p.mode === 'ref' ? withPlayRef(href, p.value) : withPlayContent(href, p.value));
        } else if (/^\/install-parents\/(\?|$)/.test(href)) {
          a.setAttribute('href', withPageContent(href, p.value));
        }
      } catch (e) { /* 주소가 깨졌으면 그 링크는 그대로 둠 */ }
    }
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', run);
    } else {
      run();
    }
  }

  // 시험용(node) · 브라우저에서는 쓰지 않음
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      carryValue: carryValue, withPlayContent: withPlayContent, clean: clean,
      refTag: refTag, withPlayRef: withPlayRef, pick: pick, hasUtm: hasUtm
    };
  }
})();
