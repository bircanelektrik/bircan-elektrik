function bindGuide(){
 const NOTE={kes:'ayrılır',gec:'bağlı kalır',yok:'yok'};
 const DATA=window.guideData,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const $=(q,el=document)=>el.querySelector(q),$$=(q,el=document)=>[...el.querySelectorAll(q)];
 const refreshST=()=>{};
  /* ── Teknik Rehber sekmeleri ── */
  /* Sekmeler seviyeye göre gruplu; DOM sırası ≠ konu sırası. Konu numarası data-topic'ten okunur. */
  var tabs = $$('.rh-tab'), panels = $$('.rh-panel');
  function topicOf(t) { return parseInt(t.getAttribute('data-topic'), 10); }
  const picker=document.createElement('select');
  picker.className='guide-picker';picker.setAttribute('aria-label','Rehber konusu');
  tabs.forEach(t=>picker.add(new Option(t.textContent.trim(),topicOf(t))));
  $('.rh-tabs').before(picker);
  picker.onchange=()=>showTopic(Number(picker.value),false);
  function showTopic(n, scroll) {
    picker.value=String(n);
    tabs.forEach(function (t) { var on = topicOf(t) === n; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
    var panel = document.getElementById('rh-panel-' + n);
    panels.forEach(function (p) { if (p === panel) p.removeAttribute('hidden'); else p.setAttribute('hidden', ''); });
    if (scroll && panel) panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    refreshST();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTopic(topicOf(t)); });
    t.addEventListener('keydown', function (e) {
      var k = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') k = (i + 1) % tabs.length;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') k = (i - 1 + tabs.length) % tabs.length;
      if (k !== null) { e.preventDefault(); showTopic(topicOf(tabs[k])); tabs[k].focus(); }
    });
  });
  $$('.rh-next').forEach(function (b) {
    b.addEventListener('click', function () { showTopic(parseInt(b.getAttribute('data-next'), 10) || 0, true); });
  });
  $$('details.qa').forEach(function (d) { d.addEventListener('toggle', refreshST); });

  /* ── Seçiciler (kutup, sigorta tipi, RCD) ── */
  function poleRows(p) {
    return ['L1', 'L2', 'L3', 'N'].map(function (k) {
      var st = p.L[k];
      var mid = st === 'kes'
        ? '<div class="brk"><svg width="26" height="14" viewBox="0 0 26 14" aria-hidden="true"><path d="M2 12 L22 2" stroke="#86562b" stroke-width="2.2"/></svg></div>'
        : '<div class="brk-pass"><div class="cond cond-' + st + '"></div></div>';
      return '<div class="pole-row"><span class="mono pole-lbl">' + k + '</span><div class="cond cond-' + st + '"></div>' + mid + '<div class="cond cond-' + st + '"></div><span class="mono pole-note">' + NOTE[st] + '</span></div>';
    }).join('');
  }
  $$('.rh-picker').forEach(function (box) {
    var set = box.getAttribute('data-set'), list = DATA[set] || [];
    var keyOf = function (it) { return it.id || it.code; };
    $$('.pick[data-key]', box).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-key');
        var item = list.filter(function (it) { return keyOf(it) === key; })[0];
        if (!item) return;
        $$('.pick[data-key]', box).forEach(function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        $$('[data-f]', box).forEach(function (el) { var f = el.getAttribute('data-f'); if (item[f] != null) el.textContent = item[f]; });
        if (set === 'poles') { var rows = $('.pole-rows', box); if (rows) rows.innerHTML = poleRows(item); }
      });
    });
  });

  /* ── Topraklama senaryosu ── */
  $$('.earth-mod').forEach(function (box) {
    var btns = $$('[data-earth]', box), views = $$('.earth-view', box);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-earth');
        btns.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        views.forEach(function (el) { if (el.getAttribute('data-view') === v) el.removeAttribute('hidden'); else el.setAttribute('hidden', ''); });
      });
    });
  });
}