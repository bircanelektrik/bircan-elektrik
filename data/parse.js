  function readReviews(txt) {
    var out = [], cur = null;
    String(txt || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line || line.indexOf('//') === 0) return;
      if (line.indexOf('###') === 0) { cur = { ad: line.replace(/^#+\s*/, ''), yildiz: 5, tarih: '', yorum: '', kart: null }; if (cur.ad) out.push(cur); return; }
      if (!cur) return;
      var m = line.match(/^(yildiz|yıldız|tarih|yorum|kart)\s*:\s*(.*)$/i);
      if (m) {
        var k = m[1].toLowerCase().replace('ı', 'i');
        if (k === 'yildiz') { var n = parseInt((m[2].match(/\d/) || [])[0], 10) || (m[2].match(/★/g) || []).length; cur.yildiz = Math.min(5, Math.max(1, n || 5)); }
        else if (k === 'tarih') cur.tarih = m[2];
        else if (k === 'kart') { var v = m[2].trim().toLocaleLowerCase('tr'); cur.kart = /^(evet|e|1|true)/.test(v) ? true : /^(hay|h|0|false)/.test(v) ? false : null; }
        else cur.yorum += (cur.yorum ? ' ' : '') + m[2];
      } else cur.yorum += (cur.yorum ? ' ' : '') + line;
    });
    return out;
  }

