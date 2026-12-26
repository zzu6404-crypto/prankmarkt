(function () {
  'use strict';

  var LS_ITEMS = 'laden_items_v1';
  var LS_FAV = 'laden_fav_v1';
  var LS_VIEW = 'laden_view_v1';
  var LS_THEME = 'laden_theme_v1';
  var FALLBACK_IMG = 'img/fallback.svg';
  var STATUSES = ['Bestellt', 'Versand wird vorbereitet', 'Zugestellt', 'Storniert', 'Neu gekauft'];

  var state = {
    items: loadItems(),
    favs: loadFavs(),
    view: 'list',
    q: '',
    currentId: null,
    editingId: null,
    pendingImage: null,
    addCategory: 'Auto & Spielzeug'
  };

  var $ = function (id) { return document.getElementById(id); };
  var view = $('view');
  var sheet = $('sheet');
  var sheetPanel = $('sheetPanel');
  var drawer = $('drawer');
  var toastTimer = null;

  function loadItems() {
    try {
      var raw = localStorage.getItem(LS_ITEMS);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr.map(fixItem);
      }
    } catch (e) {}
    return seedItems();
  }
  function seedItems() {
    return JSON.parse(JSON.stringify(window.SEED || []));
  }
  function fixImage(p) {
    if (typeof p !== 'string') return '';
    p = p.trim();
    if (p.indexOf('assets/img/') === 0) p = 'img/' + p.slice('assets/img/'.length);
    // Alte gespeicherte Pfade auf die echten Fotos umbiegen (z. B. img/p01.svg -> img/p01.jpg).
    var m = p.match(/^img\/p(\d{2})\.svg$/i);
    if (m) p = 'img/p' + m[1] + '.jpg';
    return p;
  }
  function fixItem(it) {
    if (it && typeof it === 'object') it.image = fixImage(it.image);
    return it;
  }
  function imgSrc(it) {
    var p = fixImage(it && it.image);
    if (p.indexOf('data:image') === 0 || p.indexOf('img/') === 0) return p;
    return FALLBACK_IMG;
  }
  function imgTag(it) {
    return '<img src="' + esc(imgSrc(it)) + '" alt="">';
  }
  function badgeClass(b) {
    if (b === 'Angebot') return 'b-sale';
    if (b === 'Neu') return 'b-new';
    return '';
  }
  function statusClass(s) {
    if (s === 'Bestellt') return 'st-ordered';
    if (s === 'Versand wird vorbereitet') return 'st-prep';
    if (s === 'Storniert') return 'st-cancel';
    if (s === 'Neu gekauft') return 'st-new';
    return 'st-done';
  }
  function todayStr() {
    var d = new Date();
    var months = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
    return d.getDate() + '. ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }
  function loadTheme() {
    try { var t = localStorage.getItem(LS_THEME); if (t === 'dark' || t === 'light') return t; } catch (e) {}
    return 'light';
  }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var tg = $('themeToggle');
    if (tg) { tg.classList.toggle('on', t === 'dark'); tg.setAttribute('aria-checked', t === 'dark' ? 'true' : 'false'); }
  }
  function setTheme(t) {
    try { localStorage.setItem(LS_THEME, t); } catch (e) {}
    applyTheme(t);
  }
  function saveItems() {
    try { localStorage.setItem(LS_ITEMS, JSON.stringify(state.items)); } catch (e) {}
  }
  function loadFavs() {
    try {
      var raw = localStorage.getItem(LS_FAV);
      if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) return arr; }
    } catch (e) {}
    return [];
  }
  function saveFavs() {
    try { localStorage.setItem(LS_FAV, JSON.stringify(state.favs)); } catch (e) {}
  }
  function saveView() {
    try { localStorage.setItem(LS_VIEW, state.view); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtPrice(n) {
    var v = Number(n);
    if (!isFinite(v)) return '0,00';
    var s = v.toFixed(2).replace('.', ',');
    var parts = s.split(',');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return parts.join(',');
  }
  function parsePrice(str) {
    if (str == null) return NaN;
    var s = String(str).trim().replace(/\s|€/g, '');
    if (s.indexOf(',') > -1 && s.indexOf('.') > -1) {
      if (s.lastIndexOf(',') > s.lastIndexOf('.')) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (s.indexOf(',') > -1) {
      s = s.replace(',', '.');
    }
    var v = parseFloat(s);
    return isFinite(v) ? v : NaN;
  }
  function starsHtml(rating, count) {
    var c = '';
    if (count) c = '<em>(' + String(count).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ')</em>';
    return '<div class="stars"><i>★★★★★</i><span>' + fmtPrice(rating) + '</span>' + c + '</div>';
  }
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }

  function findBy(id) {
    for (var i = 0; i < state.items.length; i++) if (state.items[i].id === id) return state.items[i];
    return null;
  }
  function isFav(id) { return state.favs.indexOf(id) > -1; }

  /* ---------- rendering ---------- */
  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = state.items.slice();
    if (q) {
      list = list.filter(function (it) {
        return (it.title + ' ' + (it.brand || '') + ' ' + (it.desc || '')).toLowerCase().indexOf(q) > -1;
      });
    }
    if (state.view === 'favoriten') list = list.filter(function (it) { return isFav(it.id); });
    return list;
  }

  function cardHtml(it) {
    var img = imgTag(it);
    var fav = isFav(it.id);
    return '' +
      '<article class="card" data-id="' + esc(it.id) + '">' +
        '<button class="card-img" type="button" data-open="' + esc(it.id) + '" aria-label="' + esc(it.title) + '">' +
          img +
          (it.badge ? '<span class="badge ' + badgeClass(it.badge) + '">' + esc(it.badge) + '</span>' : '') +
        '</button>' +
        '<button class="fav-btn" type="button" data-fav="' + esc(it.id) + '" aria-label="Favorit">' +
          (fav ? '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="#FF9900" d="M12 21s-7.2-4.6-9.3-9C1.2 8.6 3.1 5 6.6 5c1.9 0 3.6 1 4.4 2.4h2c.8-1.4 2.5-2.4 4.4-2.4 3.5 0 5.4 3.6 3.9 7-2.1 4.4-9.3 9-9.3 9z"/></svg>'
               : '<svg viewBox="0 0 24 24" width="18" height="18"><path fill="none" stroke="#333" stroke-width="1.8" d="M12 20.3s-6.6-4.3-8.6-8.4C1.9 8.8 3.7 5.8 6.7 5.8c1.7 0 3.2.9 4 2.2h2.6c.8-1.3 2.3-2.2 4-2.2 3 0 4.8 3 3.3 6.1-2 4.1-8.6 8.4-8.6 8.4z"/></svg>') +
        '</button>' +
        '<div class="card-body">' +
          '<div class="card-title" data-open="' + esc(it.id) + '">' + esc(it.title) + '</div>' +
          starsHtml(it.rating || 4.5, it.ratingCount) +
          '<div class="price">' + fmtPrice(it.price) + ' €' +
            (it.mrp && Number(it.mrp) > Number(it.price) ? '<small>UVP: ' + fmtPrice(it.mrp) + ' €</small>' : '') +
          '</div>' +
          '<div class="card-actions">' +
            '<button class="btn-open" type="button" data-open="' + esc(it.id) + '">Zum Produkt</button>' +
            '<button class="btn-del" type="button" data-del="' + esc(it.id) + '" aria-label="Produkt löschen">' +
              '<svg viewBox="0 0 24 24" width="17" height="17"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10 11v5M14 11v5" fill="none" stroke="#B12704" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            '</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var list = filtered();
    var html = '';
    var head = '';
    if (state.view === 'list') {
      head = '<div class="head-row"><div><h2>Alle Produkte</h2><div class="sub">' + list.length + ' Artikel in deinem Laden</div></div></div>';
      if (!state.q && list.length) {
        html += '<div class="info-strip"><b>Hinweis:</b> Das ist ein Privat-Laden zum Spaß. Preise und Bestellungen sind erfunden – nichts hier ist ein echter Kauf.</div>';
      }
    } else if (state.view === 'favoriten') {
      head = '<div class="head-row"><div><h2>Favoriten</h2><div class="sub">' + list.length + ' gespeicherte Artikel</div></div></div>';
    } else {
      head = '<div class="head-row"><div><h2>Meine Bestellungen</h2><div class="sub">' + (state.items.length === 1 ? '1 Bestellung' : state.items.length + ' Bestellungen') + '</div></div></div>';
    }

    if (state.view === 'bao') {
      if (!state.items.length) {
        html += emptyHtml('Keine Bestellungen', 'Füge ein Produkt hinzu, dann erscheint es hier als Bestellung.');
      } else {
        html += '<div class="orders">';
        state.items.forEach(function (it) {
          var st = it.orderStatus || 'Zugestellt';
          html += '<article class="order-card">' +
            '<div class="order-top">' +
              '<button class="order-thumb" type="button" data-open="' + esc(it.id) + '" aria-label="' + esc(it.title) + '">' + imgTag(it) + '</button>' +
              '<div class="order-main">' +
                '<button class="order-status ' + statusClass(st) + '" type="button" data-status="' + esc(it.id) + '">' + esc(st) + '</button>' +
                '<button class="order-title" type="button" data-open="' + esc(it.id) + '">' + esc(it.title) + '</button>' +
                '<div class="order-meta">Bestellt am ' + esc(it.orderDate || '25. Dezember 2026') + ' · Nr. ' + esc(it.orderId || '302-0000-0000') + '</div>' +
                '<div class="order-price">' + fmtPrice(it.price) + ' €' + (it.mrp && Number(it.mrp) > Number(it.price) ? ' <s>' + fmtPrice(it.mrp) + ' €</s>' : '') + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="order-actions">' +
              '<button class="btn-chip accent" type="button" data-status="' + esc(it.id) + '">Status ändern</button>' +
              '<button class="btn-chip" type="button" data-edit="' + esc(it.id) + '">Bearbeiten</button>' +
              '<button class="btn-chip danger" type="button" data-del="' + esc(it.id) + '">Löschen</button>' +
            '</div>' +
          '</article>';
        });
        html += '</div>';
        html += '<div class="prank-note">Alles nur zum Spaß: Bestellungen und Status sind erfunden. Es wird nichts wirklich gekauft.</div>';
      }
    } else if (!list.length) {
      if (state.q) html += emptyHtml('Nichts gefunden', 'Für „' + esc(state.q) + '“ gibt es gerade kein Produkt. Versuch es mit einem anderen Wort.');
      else if (state.view === 'favoriten') html += emptyHtml('Noch keine Favoriten', 'Tippe auf das Herz bei einem Produkt, um es hier zu speichern.');
      else html += emptyHtml('Dein Laden ist leer', 'Füge unten rechts ein Produkt hinzu oder hole die Beispielprodukte zurück.');
    } else {
      html += '<div class="grid">';
      list.forEach(function (it) { html += cardHtml(it); });
      html += '</div>';
    }

    view.innerHTML = head + html;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      t.classList.toggle('on', t.getAttribute('data-view') === state.view);
    });
  }

  function emptyHtml(title, text) {
    return '<div class="empty"><b>' + title + '</b>' + text + '</div>';
  }

  /* ---------- detail ---------- */
  function openDetail(id) {
    var it = findBy(id);
    if (!it) { toast('Produkt nicht gefunden'); return; }
    state.currentId = id;
    var img = imgTag(it);
    var off = it.ratingCount ? String(it.ratingCount).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '128';
    var discount = '';
    if (it.mrp && Number(it.mrp) > Number(it.price)) {
      var pct = Math.round((1 - Number(it.price) / Number(it.mrp)) * 100);
      if (pct > 0) discount = ' Du sparst ' + pct + ' %';
    }
    var html = '' +
      '<div class="sheet-head"><h3>Produktdetails</h3><button type="button" data-close="1" aria-label="Schließen">×</button></div>' +
      '<div class="sheet-body">' +
        '<div class="detail-img">' + img + '</div>' +
        '<div class="detail-title">' + esc(it.title) + '</div>' +
        '<div class="d-on">Auf Lager</div>' +
        '<div class="d-off">Lieferung morgen früh möglich</div>' +
        starsHtml(it.rating || 4.5, it.ratingCount) + '<div class="rating-link" data-open="' + esc(id) + '">' + off + ' Bewertungen</div>' +
        '<div class="big-price">' + fmtPrice(it.price) + ' €</div>' +
        (discount ? '<div class="oldprice"><s>UVP ' + fmtPrice(it.mrp) + ' €</s>' + discount + '</div>' : '') +
        (it.badge ? '<span class="detail-badge">' + esc(it.badge) + '</span>' : '') +
        '<div class="stockline">Kostenloser Versand · Rückgabe in 30 Tagen</div>' +
        '<div class="panels">' +
          '<div class="panel"><h4>Beschreibung</h4><p>' + esc(it.desc || 'Keine Beschreibung.') + '</p></div>' +
          '<div class="panel"><h4>Über diesen Artikel</h4>' +
            '<div class="kv"><span>Marke</span><span>' + esc(it.brand || '—') + '</span></div>' +
            '<div class="kv"><span>Kategorie</span><span>' + esc(it.category || '—') + '</span></div>' +
            '<div class="kv"><span>Versand</span><span>Kostenlos</span></div>' +
            '<div class="kv"><span>Artikelnummer</span><span>LAD-' + esc(String(it.id).slice(-5).toUpperCase()) + '</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="detail-actions">' +
          '<button class="btn-primary" type="button" data-buy="' + esc(id) + '">In den Warenkorb</button>' +
          '<button class="btn-secondary" type="button" data-edit="' + esc(id) + '">Preis bearbeiten</button>' +
          '<button class="btn-danger" type="button" data-del="' + esc(id) + '">Produkt löschen</button>' +
        '</div>' +
      '</div>';
    sheetPanel.innerHTML = html;
    openSheet();
  }

  /* ---------- add / edit form ---------- */
  var CATEGORIES = ['Auto & Spielzeug', 'Technik', 'Elektronik', 'Familie & Kinder', 'Garten', 'Sport & Freizeit', 'Lebensmittel', 'Kleidung', 'Haushalt', 'Sonstiges'];

  function openForm(id) {
    var it = id ? findBy(id) : null;
    state.editingId = it ? it.id : null;
    state.pendingImage = it && it.image ? fixImage(it.image) : null;
    var cat = (it && it.category) || state.addCategory || 'Auto & Spielzeug';
    var chips = CATEGORIES.map(function (c) {
      return '<button type="button" class="chip' + (c === cat ? ' sel' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    var html = '' +
      '<div class="sheet-head"><h3>' + (it ? 'Produkt bearbeiten' : 'Produkt hinzufügen') + '</h3><button type="button" data-close="1" aria-label="Schließen">×</button></div>' +
      '<div class="sheet-body">' +
        '<div class="field"><label for="fTitle">Produktname</label>' +
          '<input id="fTitle" type="text" maxlength="120" placeholder="z. B. Mini-Auto Turbo" value="' + esc(it ? it.title : '') + '"></div>' +
        '<div class="row2">' +
          '<div class="field"><label for="fPrice">Preis (€)</label>' +
            '<input id="fPrice" type="text" inputmode="decimal" autocomplete="off" placeholder="z. B. 149,99" value="' + (it ? esc(fmtPrice(it.price)) : '') + '"></div>' +
          '<div class="field"><label for="fMrp">UVP (€, optional)</label>' +
            '<input id="fMrp" type="text" inputmode="decimal" autocomplete="off" placeholder="z. B. 199,00" value="' + (it && it.mrp ? esc(fmtPrice(it.mrp)) : '') + '"></div>' +
        '</div>' +
        '<div class="row2">' +
          '<div class="field"><label for="fBrand">Marke (optional)</label>' +
            '<input id="fBrand" type="text" maxlength="60" placeholder="z. B. TurboRace" value="' + esc(it ? (it.brand || '') : '') + '"></div>' +
          '<div class="field"><label for="fBadge">Badge (optional)</label>' +
            '<select id="fBadge">' +
              ['', 'Bestseller', 'Angebot', 'Neu'].map(function (b) {
                return '<option value="' + esc(b) + '"' + ((it ? it.badge : '') === b ? ' selected' : '') + '>' + (b || 'Kein Badge') + '</option>';
              }).join('') +
            '</select></div>' +
        '</div>' +
        '<div class="field"><label>Kategorie</label><div class="chips" id="fCats">' + chips + '</div></div>' +
        '<div class="field"><label for="fDesc">Beschreibung (optional)</label>' +
          '<textarea id="fDesc" rows="3" maxlength="400" placeholder="Kurze Beschreibung des Produkts">' + esc(it ? (it.desc || '') : '') + '</textarea></div>' +
        '<div class="field"><label>Produktbild (optional)</label>' +
          '<div class="photo-box">' +
            '<div class="photo-prev" id="fPhotoPrev"></div>' +
            '<div class="photo-btns">' +
              '<button type="button" class="small-btn" id="fPhotoBtn">Bild wählen</button>' +
              (it ? '<button type="button" class="small-btn" id="fPhotoClear">Bild entfernen</button>' : '') +
              '<input type="file" id="fPhoto" accept="image/*" style="display:none">' +
            '</div>' +
          '</div>' +
          '<div class="hint">Ohne Bild nutzt das Produkt automatisch ein Standard-Bild.</div>' +
        '</div>' +
        '<div class="sheet-actions" style="padding:4px 0 0">' +
          '<button class="btn-primary" type="button" id="fSave">Speichern</button>' +
          (it ? '<button class="btn-danger" type="button" data-del="' + esc(it.id) + '">Produkt löschen</button>' : '') +
        '</div>' +
      '</div>';
    sheetPanel.innerHTML = html;
    openSheet();

    var cats = $('fCats');
    cats.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]');
      if (!b) return;
      Array.prototype.forEach.call(cats.querySelectorAll('.chip'), function (c) { c.classList.remove('sel'); });
      b.classList.add('sel');
      state.addCategory = b.getAttribute('data-cat');
    });
    var prev = $('fPhotoPrev');
    function showPrev() {
      prev.innerHTML = '<img src="' + esc(imgSrc({ image: state.pendingImage })) + '" alt="">';
    }
    showPrev();
    $('fPhotoBtn').addEventListener('click', function () { $('fPhoto').click(); });
    $('fPhoto').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var r = new FileReader();
      r.onload = function () { state.pendingImage = r.result; showPrev(); };
      r.readAsDataURL(file);
    });
    var clearBtn = $('fPhotoClear');
    if (clearBtn) clearBtn.addEventListener('click', function () { state.pendingImage = null; showPrev(); });
    $('fSave').addEventListener('click', saveForm);
  }

  function saveForm() {
    var title = $('fTitle').value.trim();
    var price = parsePrice($('fPrice').value);
    var mrp = $('fMrp').value.trim() === '' ? null : parsePrice($('fMrp').value);
    var brand = $('fBrand').value.trim();
    var badge = $('fBadge').value;
    var catEl = document.querySelector('#fCats .chip.sel');
    var cat = catEl ? catEl.getAttribute('data-cat') : 'Sonstiges';
    var desc = $('fDesc').value.trim();
    if (!title) { toast('Bitte einen Produktnamen eingeben'); $('fTitle').focus(); return; }
    if (!isFinite(price) || price < 0) { toast('Bitte einen gültigen Preis eingeben'); $('fPrice').focus(); return; }
    if (mrp != null && (!isFinite(mrp) || mrp < 0)) { toast('UVP ist nicht gültig'); $('fMrp').focus(); return; }
    var it = state.editingId ? findBy(state.editingId) : null;
    if (it) {
      it.title = title; it.price = price; it.mrp = mrp; it.brand = brand; it.badge = badge; it.category = cat; it.desc = desc; it.image = state.pendingImage || '';
      saveItems();
      closeSheet();
      toast('Änderungen gespeichert');
      render();
    } else {
      var nid = 'c' + Date.now().toString(36);
      var d = new Date();
      var months = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
      var orderDate = d.getDate() + '. ' + months[d.getMonth()] + ' ' + d.getFullYear();
      var it2 = {
        id: nid, title: title, price: price, mrp: mrp, brand: brand, badge: badge, category: cat, desc: desc,
        image: state.pendingImage || '', rating: 4.6, ratingCount: 214, orderDate: orderDate,
        orderId: '302-' + String(Math.floor(1000 + Math.random() * 8999)) + '-' + String(Math.floor(1000 + Math.random() * 8999)),
        orderStatus: 'Zugestellt'
      };
      state.items.unshift(it2);
      state.addCategory = cat;
      saveItems();
      closeSheet();
      toast('Produkt hinzugefügt');
      render();
    }
  }

  /* ---------- delete ---------- */
  function confirmDelete(id) {
    var it = findBy(id);
    if (!it) return;
    sheetPanel.innerHTML = '' +
      '<div class="sheet-head"><h3>Produkt löschen?</h3><button type="button" data-close="1" aria-label="Schließen">×</button></div>' +
      '<div class="sheet-body">' +
        '<p style="font-size:14.5px;line-height:1.45;margin:2px 0 4px">Soll <b>' + esc(it.title) + '</b> wirklich aus dem Laden gelöscht werden?</p>' +
        '<div class="sheet-actions" style="padding:12px 0 0">' +
          '<button class="btn-danger-fill" type="button" data-del-yes="' + esc(id) + '">Ja, löschen</button>' +
          '<button class="btn-secondary" type="button" data-close="1">Abbrechen</button>' +
        '</div>' +
      '</div>';
    openSheet();
  }
  function doDelete(id) {
    state.items = state.items.filter(function (it) { return it.id !== id; });
    state.favs = state.favs.filter(function (f) { return f !== id; });
    saveItems(); saveFavs();
    if (state.currentId === id) state.currentId = null;
    closeSheet();
    toast('Produkt gelöscht');
    render();
  }

  /* ---------- buying ---------- */
  function buy(id) {
    var it = findBy(id);
    if (!it) return;
    sheetPanel.innerHTML = '' +
      '<div class="sheet-head"><h3>Warenkorb</h3><button type="button" data-close="1" aria-label="Schließen">×</button></div>' +
      '<div class="sheet-body">' +
        '<p style="font-size:15px;line-height:1.5;margin:4px 0 12px"><b>' + esc(it.title) + '</b> liegt im Warenkorb.</p>' +
        '<div class="kv"><span>Summe</span><span style="color:var(--price);font-size:18px">' + fmtPrice(it.price) + ' €</span></div>' +
        '<div class="kv"><span>Versand</span><span>Kostenlos</span></div>' +
        '<div class="hint" style="margin-top:10px">Nur Scherz: Es wird nichts bestellt und nichts bezahlt.</div>' +
        '<div class="sheet-actions" style="padding:12px 0 0">' +
          '<button class="btn-primary" type="button" data-close="1">Zurück zum Produkt</button>' +
        '</div>' +
      '</div>';
    openSheet();
  }

  /* ---------- order status ---------- */
  function openStatus(id) {
    var it = findBy(id);
    if (!it) return;
    var cur = it.orderStatus || 'Zugestellt';
    var rows = STATUSES.map(function (st) {
      var on = st === cur;
      return '<button class="status-opt' + (on ? ' on' : '') + '" type="button" data-setstatus="' + esc(id) + '" data-st="' + esc(st) + '">' +
        '<span class="status-dot ' + statusClass(st) + '"></span>' +
        '<span class="status-name">' + esc(st) + '</span>' +
        (on ? '<span class="status-check">✓</span>' : '') +
      '</button>';
    }).join('');
    sheetPanel.innerHTML = '' +
      '<div class="sheet-head"><h3>Bestellstatus</h3><button type="button" data-close="1" aria-label="Schließen">×</button></div>' +
      '<div class="sheet-body">' +
        '<div class="status-item">' +
          '<div class="order-thumb sm">' + imgTag(it) + '</div>' +
          '<div><div class="status-item-title">' + esc(it.title) + '</div><div class="order-meta">Nr. ' + esc(it.orderId || '302-0000-0000') + '</div></div>' +
        '</div>' +
        '<div class="status-list">' + rows + '</div>' +
        '<div class="hint" style="margin-top:10px">Tipp: „Neu gekauft“ setzt das Bestelldatum auf heute.</div>' +
      '</div>';
    openSheet();
  }
  function setStatus(id, st) {
    var it = findBy(id);
    if (!it) return;
    it.orderStatus = st;
    if (st === 'Neu gekauft') it.orderDate = todayStr();
    saveItems();
    closeSheet();
    toast('Status: ' + st);
    render();
  }

  /* ---------- sheet helpers ---------- */
  function openSheet() {
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    sheetPanel.scrollTop = 0;
  }
  function closeSheet() {
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    state.editingId = null;
    state.pendingImage = null;
  }
  function openDrawer() {
    drawer.classList.add('open');
    drawer.setAttribute('aria-hidden', 'false');
  }
  function closeDrawer() {
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
  }

  /* ---------- events ---------- */
  view.addEventListener('click', function (e) {
    var fav = e.target.closest('[data-fav]');
    if (fav) {
      var fid = fav.getAttribute('data-fav');
      var i = state.favs.indexOf(fid);
      if (i > -1) { state.favs.splice(i, 1); toast('Aus Favoriten entfernt'); }
      else { state.favs.push(fid); toast('Zu Favoriten hinzugefügt'); }
      saveFavs(); render();
      return;
    }
    var stat = e.target.closest('[data-status]');
    if (stat) { openStatus(stat.getAttribute('data-status')); return; }
    var ed = e.target.closest('[data-edit]');
    if (ed) { openForm(ed.getAttribute('data-edit')); return; }
    var del = e.target.closest('[data-del]');
    if (del) { confirmDelete(del.getAttribute('data-del')); return; }
    var op = e.target.closest('[data-open]');
    if (op) { openDetail(op.getAttribute('data-open')); return; }
  });

  sheetPanel.addEventListener('click', function (e) {
    var close = e.target.closest('[data-close]');
    if (close) { closeSheet(); return; }
    var setSt = e.target.closest('[data-setstatus]');
    if (setSt) { setStatus(setSt.getAttribute('data-setstatus'), setSt.getAttribute('data-st')); return; }
    var delYes = e.target.closest('[data-del-yes]');
    if (delYes) { doDelete(delYes.getAttribute('data-del-yes')); return; }
    var del = e.target.closest('[data-del]');
    if (del) { confirmDelete(del.getAttribute('data-del')); return; }
    var edit = e.target.closest('[data-edit]');
    if (edit) { openForm(edit.getAttribute('data-edit')); return; }
    var buyBtn = e.target.closest('[data-buy]');
    if (buyBtn) { buy(buyBtn.getAttribute('data-buy')); return; }
    var op = e.target.closest('[data-open]');
    if (op) { openDetail(op.getAttribute('data-open')); return; }
  });

  $('sheetScrim').addEventListener('click', closeSheet);
  $('drawerScrim').addEventListener('click', closeDrawer);
  $('drawerClose').addEventListener('click', closeDrawer);

  $('addFab').addEventListener('click', function () { openForm(null); });
  window.addEventListener('load', function () { window.scrollTo(0, 0); });
  $('brandBtn').addEventListener('click', function () {
    state.view = 'list'; state.q = ''; $('q').value = ''; saveView(); render();
    window.scrollTo(0, 0);
  });
  $('menuBtn').addEventListener('click', openDrawer);
  $('drawer').addEventListener('click', function (e) {
    var b = e.target.closest('[data-d]');
    if (!b) return;
    var d = b.getAttribute('data-d');
    closeDrawer();
    if (d === 'add') { openForm(null); return; }
    if (d === 'reset') {
      state.items = seedItems();
      state.favs = [];
      saveItems(); saveFavs();
      toast('Beispielprodukte zurückgeholt');
      render();
      return;
    }
    state.view = d; state.q = ''; $('q').value = ''; saveView(); render();
    window.scrollTo(0, 0);
  });

  Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
    t.addEventListener('click', function () {
      state.view = t.getAttribute('data-view');
      saveView();
      render();
      window.scrollTo(0, 0);
    });
  });

  var qTimer = null;
  $('q').addEventListener('input', function () {
    clearTimeout(qTimer);
    qTimer = setTimeout(function () {
      state.q = $('q').value;
      if (state.q && state.view === 'bao') state.view = 'list';
      render();
    }, 120);
  });
  $('q').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      state.q = $('q').value;
      if (state.q && state.view === 'bao') state.view = 'list';
      render();
    }
  });
  $('searchGo').addEventListener('click', function () {
    state.q = $('q').value;
    if (state.q && state.view === 'bao') state.view = 'list';
    render();
    if (!state.q) $('q').focus();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (sheet.classList.contains('open')) closeSheet(); if (drawer.classList.contains('open')) closeDrawer(); }
  });

  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.getAttribute('data-fb') !== '1') {
      t.setAttribute('data-fb', '1');
      t.src = FALLBACK_IMG;
    }
  }, true);

  applyTheme(loadTheme());
  $('themeToggle').addEventListener('click', function () {
    var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(next);
    toast(next === 'dark' ? 'Dunkler Modus an' : 'Dunkler Modus aus');
  });

  try {
    var sv = localStorage.getItem(LS_VIEW);
    if (sv === 'list' || sv === 'favoriten' || sv === 'bao') state.view = sv;
  } catch (e) {}

  render();
})();
