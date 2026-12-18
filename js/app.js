(function () {
  'use strict';

  /* ---------- utiliti ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }
  };
  var toastTimer;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }
  function copyText(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('Salin secara manual: tekan Ctrl+C'); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg); }, fallback);
    } else { fallback(); }
  }
  function download(name, blob) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function fmtDist(m) { return m < 1000 ? Math.round(m) + ' m' : (m / 1000).toFixed(2) + ' km'; }
  function fmtTime(s) {
    var min = Math.max(1, Math.round(s / 60));
    return min + ' min';
  }
  function haversine(a, b) {
    var R = 6371000, r = Math.PI / 180;
    var dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function bearing(a, b) {
    var r = Math.PI / 180;
    var y = Math.sin((b.lng - a.lng) * r) * Math.cos(b.lat * r);
    var x = Math.cos(a.lat * r) * Math.sin(b.lat * r) - Math.sin(a.lat * r) * Math.cos(b.lat * r) * Math.cos((b.lng - a.lng) * r);
    return (Math.atan2(y, x) / r + 360) % 360;
  }
  function compass(deg) {
    var n = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];
    return n[Math.round(deg / 45) % 8];
  }

  /* ---------- data ---------- */
  var CATS = window.MPK_CATEGORIES;
  var customCats = store.get('mpk_cats', {});
  Object.keys(customCats).forEach(function (k) { CATS[k] = customCats[k]; });
  var overrides = store.get('mpk_coords', {});
  var shift = store.get('mpk_shift', null);   /* [dLat, dLng] untuk seluruh kampus */
  var savedLocs = store.get('mpk_locs', null);   /* suntingan admin (pengurusan lokasi) */
  var locs = savedLocs ? savedLocs.map(function (l) { var c = {}; for (var k in l) c[k] = l[k]; return c; }) :
    window.MPK_LOCATIONS.map(function (l) {
    var o = overrides[l.id];
    var c = {}; for (var k in l) c[k] = l[k];
    if (shift) { c.lat += shift[0]; c.lng += shift[1]; }
    if (o) { c.lat = o[0]; c.lng = o[1]; c.verified = true; }
    return c;
  });
  function baseCentroid() {
    var a = window.MPK_LOCATIONS.filter(function (l) { return l.cat !== 'luar'; });
    return [
      a.reduce(function (s, l) { return s + l.lat; }, 0) / a.length,
      a.reduce(function (s, l) { return s + l.lng; }, 0) / a.length
    ];
  }
  var byId = {}; locs.forEach(function (l) { byId[l.id] = l; });

  /* ---------- peta ---------- */
  var map = L.map('map', { zoomControl: false }).setView(window.MPK_CENTER, 17);
  L.control.zoom({ position: 'bottomleft' }).addTo(map);
  /* Lapisan asas. Pelayan jubin OSM rasmi menyekat permintaan tanpa Referer
     (fail setempat), jadi ia hanya berfungsi apabila laman dibuka melalui http(s). */
  var OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var NAME_OSM = 'OpenStreetMap';
  var NAME_ESRI = 'Peta jalan (Esri)';
  var baseLayers = {};
  baseLayers[NAME_OSM] = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: OSM_ATTR
  });
  baseLayers[NAME_ESRI] = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19, attribution: 'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors'
  });
  baseLayers['OpenTopoMap'] = L.tileLayer('https://tile.opentopomap.org/{z}/{x}/{y}.png', {
    maxZoom: 17, attribution: OSM_ATTR + ', SRTM | &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)'
  });
  baseLayers['Satelit (untuk penentukuran)'] = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19, attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics'
  });
  /* OSM rasmi memerlukan laman http(s). Dari fail setempat (file://) gunakan Esri. */
  var servedOverHttp = location.protocol === 'http:' || location.protocol === 'https:';
  var defaultBase = servedOverHttp ? NAME_OSM : NAME_ESRI;
  var tileErrors = 0;
  Object.keys(baseLayers).forEach(function (k) {
    baseLayers[k].on('tileerror', function () { if (++tileErrors > 3) $('#tilewarn').hidden = false; });
    baseLayers[k].on('tileload', function () { tileErrors = 0; $('#tilewarn').hidden = true; });
  });
  baseLayers[defaultBase].addTo(map);
  L.control.layers(baseLayers, null, { position: 'bottomleft', collapsed: true }).addTo(map);
  map.on('baselayerchange', function () { tileErrors = 0; $('#tilewarn').hidden = true; });

  var markers = {};
  var adminOn = false;
  var state = { selected: null, here: null, cat: 'semua', query: '', userPos: null, edit: false };

  function pinIcon(l) {
    var c = CATS[l.cat];
    var cls = 'pin' + (state.selected === l.id ? ' is-sel' : '') + (state.here === l.id ? ' is-here' : '');
    return L.divIcon({
      className: cls,
      html: '<span style="background:' + c.color + '"><b>' + c.short + '</b></span>',
      iconSize: [30, 30], iconAnchor: [15, 36]
    });
  }
  locs.forEach(function (l) {
    var m = L.marker([l.lat, l.lng], { icon: pinIcon(l), title: l.name, draggable: false, keyboard: true });
    m.on('click', function () { select(l.id, false); });
    m.on('dragend', function () {
      var p = m.getLatLng();
      l.lat = +p.lat.toFixed(6); l.lng = +p.lng.toFixed(6); l.verified = true;
      overrides[l.id] = [l.lat, l.lng]; store.set('mpk_coords', overrides);
      toast(l.name + ' dikemas kini');
    });
    m.addTo(map);
    markers[l.id] = m;
  });
  function refreshIcons() { locs.forEach(function (l) { markers[l.id].setIcon(pinIcon(l)); }); }
  function fitCampus() {
    var pts = locs.filter(function (l) { return l.cat !== 'luar'; }).map(function (l) { return [l.lat, l.lng]; });
    if (!pts.length) { map.setView(window.MPK_CENTER, 17); return; }   /* tiada lokasi: jangan ranap */
    map.fitBounds(L.latLngBounds(pts).pad(0.15));
  }
  fitCampus();
  $('#btnFit').addEventListener('click', fitCampus);

  var routeLayer = null, userMarker = null;
  function clearRoute() {
    if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }
    $('#routeOut').innerHTML = '';
  }

  /* ---------- lokasi pengguna ---------- */
  function locate(cb) {
    if (!navigator.geolocation) { toast('Pelayar ini tidak menyokong GPS'); return; }
    toast('Mencari lokasi anda...');
    navigator.geolocation.getCurrentPosition(function (pos) {
      state.userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.circleMarker([state.userPos.lat, state.userPos.lng], {
        radius: 8, color: '#fff', weight: 3, fillColor: '#1f5fae', fillOpacity: 1
      }).addTo(map).bindTooltip('Lokasi anda');
      if (cb) cb(); else map.setView([state.userPos.lat, state.userPos.lng], 18);
    }, function () {
      toast('Lokasi tidak dapat dikesan. Pilih titik mula daripada senarai.');
    }, { enableHighAccuracy: true, timeout: 10000 });
  }
  $('#btnLocate').addEventListener('click', function () { locate(); });

  /* ---------- senarai, carian, kategori ---------- */
  function renderChips() {
    var h = '<button class="chip" type="button" data-cat="semua" aria-pressed="' + (state.cat === 'semua') + '">Semua</button>';
    Object.keys(CATS).forEach(function (k) {
      h += '<button class="chip" type="button" data-cat="' + k + '" aria-pressed="' + (state.cat === k) + '">' + esc(CATS[k].label) + '</button>';
    });
    $('#chips').innerHTML = h;
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return locs.filter(function (l) {
      if (state.cat !== 'semua' && l.cat !== state.cat) return false;
      if (!q) return true;
      return (l.name + ' ' + l.desc + ' ' + CATS[l.cat].label).toLowerCase().indexOf(q) !== -1;
    });
  }
  function renderList() {
    var items = filtered();
    $('#count').textContent = '(' + items.length + ')';
    $('#list').innerHTML = items.length ? items.map(function (l) {
      var c = CATS[l.cat];
      return '<li><button type="button" data-id="' + l.id + '"' + (state.selected === l.id ? ' class="is-active"' : '') + '>' +
        '<span class="dot" style="background:' + c.color + '">' + c.short + '</span>' +
        '<span><span class="nm">' + esc(l.name) + '</span><br><span class="ct">' + esc(c.label) + '</span></span></button></li>';
    }).join('') : '<li class="muted">Tiada lokasi sepadan. Cuba kata kunci lain.</li>';
    locs.forEach(function (l) {
      var show = items.indexOf(l) !== -1;
      var m = markers[l.id];
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) map.removeLayer(m);
    });
  }
  $('#chips').addEventListener('click', function (e) {
    var b = e.target.closest('.chip'); if (!b) return;
    state.cat = b.getAttribute('data-cat'); renderChips(); renderList();
  });
  $('#q').addEventListener('input', function (e) { state.query = e.target.value; renderList(); });
  $('#q').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var f = filtered(); if (f.length) select(f[0].id, true); }
  });
  $('#list').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]'); if (b) select(b.getAttribute('data-id'), true);
  });

  /* ---------- kad lokasi ---------- */
  function select(id, pan) {
    var l = byId[id]; if (!l) return;
    if (document.body.classList.contains('sheet-min')) sheetSet(false);   /* buka helaian supaya kad lokasi kelihatan */
    state.selected = id;
    refreshIcons(); renderList();
    if (pan !== false) map.setView([l.lat, l.lng], Math.max(map.getZoom(), 18));
    var c = CATS[l.cat];
    var h = '<h2>' + esc(l.name) + '</h2><div class="muted">' + esc(c.label) + '</div>' +
      '<div class="badges">' +
      (l.oku ? '<span class="badge ok">Mesra OKU</span>' : '') +
      (l.verified ? '<span class="badge ok">Koordinat disahkan</span>' : '<span class="badge warn">Koordinat belum disahkan</span>') +
      '</div><p>' + esc(l.desc) + '</p>' +
      '<div class="row"><button class="btn primary" type="button" id="cGo">Tunjuk arah</button>' +
      (adminOn ? '<button class="btn" type="button" id="cQr">Kod QR</button>' : '') +
      '<button class="btn" type="button" id="cShare">Salin pautan</button></div>';
    var card = $('#card'); card.innerHTML = h; card.hidden = false;
    $('#cGo').addEventListener('click', function () { openRoute(); });
    if ($('#cQr')) $('#cQr').addEventListener('click', function () { $('#qrLoc').value = id; openAdmin('kodqr'); });
    $('#cShare').addEventListener('click', function () { copyText(buildUrl(id, 'loc'), 'Pautan disalin'); });
    renderFromSelect();
    $('#routeBox').hidden = true;
    clearRoute();
    var cur = (location.hash || '').replace('#', '');
    if (cur.indexOf('loc=' + id) === -1 && history.replaceState) {
      try { history.replaceState(null, '', '#' + hashFor(id)); } catch (e) { /* abaikan */ }
    }
  }
  function hashFor(id) { return 'loc=' + id + (state.here ? '&at=' + state.here : ''); }

  /* ---------- panduan arah ---------- */
  function renderFromSelect() {
    var h = '<option value="gps">Lokasi saya (GPS)</option>';
    locs.forEach(function (l) {
      if (l.id !== state.selected) h += '<option value="' + l.id + '">' + esc(l.name) + '</option>';
    });
    var sel = $('#from'); sel.innerHTML = h;
    if (state.here && state.here !== state.selected) sel.value = state.here;
  }
  function openRoute() {
    $('#routeBox').hidden = false;
    $('#routeBox').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    if (state.here && state.here !== state.selected) findRoute();
  }
  var TURN = { 'left': 'Belok kiri', 'right': 'Belok kanan', 'straight': 'Terus', 'slight left': 'Condong ke kiri',
    'slight right': 'Condong ke kanan', 'sharp left': 'Belok kiri tajam', 'sharp right': 'Belok kanan tajam', 'uturn': 'Pusing balik' };
  function stepText(s) {
    var m = s.maneuver || {}, name = s.name ? ' di ' + esc(s.name) : '';
    if (m.type === 'arrive') return 'Anda sampai di destinasi';
    if (m.type === 'depart') return 'Mula berjalan ke arah ' + compass(m.bearing_after || 0) + name;
    return (TURN[m.modifier] || 'Teruskan') + name;
  }
  function findRoute() {
    var dest = byId[state.selected]; if (!dest) return;
    var v = $('#from').value;
    if (v === 'gps') {
      if (!state.userPos) { locate(findRoute); return; }
    }
    var from = v === 'gps' ? state.userPos : byId[v];
    if (!from) return;
    var out = $('#routeOut');
    out.innerHTML = '<p class="muted">Mencari laluan...</p>';
    var url = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/' +
      from.lng + ',' + from.lat + ';' + dest.lng + ',' + dest.lat + '?overview=full&geometries=geojson&steps=true';
    var ctl = new AbortController(); var to = setTimeout(function () { ctl.abort(); }, 9000);
    fetch(url, { signal: ctl.signal }).then(function (r) { return r.json(); }).then(function (j) {
      clearTimeout(to);
      if (!j.routes || !j.routes.length) throw new Error('tiada laluan');
      var r = j.routes[0];
      drawRoute(r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; }), false);
      var steps = [];
      (r.legs || []).forEach(function (lg) { (lg.steps || []).forEach(function (s) { steps.push(s); }); });
      out.innerHTML = '<div class="route-sum">' + fmtDist(r.distance) + ' &middot; kira-kira ' + fmtTime(r.duration) + ' berjalan kaki</div>' +
        '<ol>' + steps.map(function (s) {
          return '<li>' + stepText(s) + (s.distance > 0 ? ' <span class="muted">(' + fmtDist(s.distance) + ')</span>' : '') + '</li>';
        }).join('') + '</ol>' +
        '<p class="muted">Laluan berdasarkan data OpenStreetMap. Laluan kampus yang belum dipetakan mungkin tidak tepat.</p>';
    }).catch(function () {
      clearTimeout(to);
      var d = haversine(from, dest), b = bearing(from, dest);
      drawRoute([[from.lat, from.lng], [dest.lat, dest.lng]], true);
      out.innerHTML = '<div class="route-sum">' + fmtDist(d) + ' garis lurus &middot; ' + compass(b) + '</div>' +
        '<p class="warn">Perkhidmatan laluan tidak tersedia. Garis putus-putus menunjukkan arah dan jarak sahaja, bukan laluan berjalan kaki. Anggaran: ' +
        fmtTime(d / 1.3) + ' berjalan kaki (garis lurus).</p>';
    });
  }
  function drawRoute(pts, dashed) {
    if (routeLayer) map.removeLayer(routeLayer);
    routeLayer = L.polyline(pts, { color: '#c8102e', weight: 6, opacity: .85, dashArray: dashed ? '2 10' : null, lineCap: 'round' }).addTo(map);
    map.fitBounds(routeLayer.getBounds().pad(0.25));
  }
  $('#btnRoute').addEventListener('click', findRoute);
  $('#btnClearRoute').addEventListener('click', clearRoute);

  /* ---------- pautan dalam (QR) ---------- */
  function baseUrl() {
    var v = ($('#qrBase') && $('#qrBase').value.trim()) || location.href.split('#')[0].split('?')[0];
    return v.split('#')[0];
  }
  function buildUrl(id, mode) { return baseUrl() + '#' + (mode === 'at' ? 'at=' : 'loc=') + id; }

  function applyHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var p = {}; h.split('&').forEach(function (kv) { var a = kv.split('='); p[a[0]] = a[1]; });
    if (p.at && byId[p.at]) {
      state.here = p.at;
      var b = $('#hereBadge'); b.textContent = 'Anda di sini: ' + byId[p.at].name; b.hidden = false;
      toast('Anda di sini: ' + byId[p.at].name);
      if (!p.loc) { map.setView([byId[p.at].lat, byId[p.at].lng], 18); }
    }
    if (p.loc && byId[p.loc]) {
      select(p.loc, true);
      if (state.here) openRoute();
    } else { refreshIcons(); }
  }
  window.addEventListener('hashchange', applyHash);

  /* ---------- tab ---------- */
  function showTab(name) {
    if (name === 'admin') { openAdmin('lokasi'); return; }
    $$('.tab').forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on);
    });
    $$('.pane').forEach(function (p) {
      var on = p.id === 'pane-' + name; p.classList.toggle('is-active', on); p.hidden = !on;
    });
    if (name === 'ujian') renderTests();
    if (name === 'qr') renderQr();
    $('.panel').scrollTop = 0;
    document.body.setAttribute('data-tab', name);
    if (name === 'peta') setTimeout(function () { map.invalidateSize(); }, 50);
  }
  $('.tabs').addEventListener('click', function (e) {
    var t = e.target.closest('.tab'); if (t) showTab(t.getAttribute('data-tab'));
  });

  /* ---------- penjana QR ---------- */
  function makeQrCanvas(l, mode, withLabel) {
    var qr = qrcode(0, 'M'); qr.addData(buildUrl(l.id, mode)); qr.make();
    var n = qr.getModuleCount(), cell = 10, margin = 4 * cell, size = n * cell + margin * 2;
    var extra = withLabel ? 130 : 0;
    var c = document.createElement('canvas'); c.width = size; c.height = size + extra;
    var g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) {
      if (qr.isDark(r, q)) g.fillRect(margin + q * cell, margin + r * cell, cell, cell);
    }
    if (withLabel) {
      g.textAlign = 'center'; g.fillStyle = '#12263f';
      g.font = '700 30px "Space Grotesk", Arial, sans-serif';
      g.fillText(mode === 'at' ? 'ANDA DI SINI' : 'TUJU KE SINI', size / 2, size + 6);
      g.font = '600 26px Arial, sans-serif';
      wrapText(g, l.name, size / 2, size + 44, size - 40, 30);
      g.font = '400 20px Arial, sans-serif'; g.fillStyle = '#c8102e';
      g.fillText('Imbas dengan kamera telefon \u00b7 MyPolyKKMap', size / 2, c.height - 14);
    }
    return c;
  }
  function wrapText(g, text, x, y, maxW, lh) {
    var words = text.split(' '), line = '', yy = y;
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else { line = t; }
    });
    g.fillText(line, x, yy);
  }
  function qrMode() { return ($('input[name="qrMode"]:checked') || {}).value || 'at'; }
  function renderQr() {
    var l = byId[$('#qrLoc').value]; if (!l) return;
    var isFile = location.protocol === 'file:';
    $('#qrWarn').hidden = !(isFile && !$('#qrBase').value.trim());
    var c = makeQrCanvas(l, qrMode(), false);
    var dst = $('#qrCanvas'); dst.width = c.width; dst.height = c.height;
    dst.getContext('2d').drawImage(c, 0, 0);
    dst.style.width = Math.min(c.width, 260) + 'px';
    $('#qrUrl').textContent = buildUrl(l.id, qrMode());
  }
  $('#qrLoc').innerHTML = locs.map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + '</option>'; }).join('');
  $('#qrBase').value = location.protocol === 'file:' ? '' : location.href.split('#')[0].split('?')[0];
  $('#qrLoc').addEventListener('change', renderQr);
  $('#qrBase').addEventListener('input', renderQr);
  $$('input[name="qrMode"]').forEach(function (r) { r.addEventListener('change', renderQr); });
  $('#btnQrCopy').addEventListener('click', function () { copyText($('#qrUrl').textContent, 'Pautan disalin'); });
  $('#btnQrPng').addEventListener('click', function () {
    var l = byId[$('#qrLoc').value];
    makeQrCanvas(l, qrMode(), true).toBlob(function (b) {
      download('QR-' + qrMode() + '-' + l.id + '.png', b);
    }, 'image/png');
  });
  $('#btnQrSheet').addEventListener('click', function () {
    var sheet = $('#sheet'); sheet.innerHTML = '';
    var mode = qrMode();
    locs.forEach(function (l) {
      var f = document.createElement('figure');
      f.appendChild(makeQrCanvas(l, mode, true)); sheet.appendChild(f);
    });
    document.body.classList.add('printing');
    setTimeout(function () {
      window.print();
      document.body.classList.remove('printing');
    }, 100);
  });

  /* ---------- ujian kebolehgunaan ---------- */
  var TASKS = window.MPK_TASKS;
  var LIKERT = [
    'MyPolyKKMap mudah digunakan.',
    'Maklumat lokasi adalah tepat dan mudah difahami.',
    'Saya dapat mencari lokasi dengan lebih cepat.',
    'Panduan arah jelas dan mudah diikuti.',
    'Saya akan menggunakan MyPolyKKMap lagi.'
  ];
  var tests = store.get('mpk_tests', []);
  var surveys = store.get('mpk_surveys', []);
  var timer = { t0: 0, id: null, running: false };

  $('#tTask').innerHTML = TASKS.map(function (t) { return '<option value="' + t.id + '">' + esc(t.label) + '</option>'; }).join('');
  $('#tFound').innerHTML = locs.map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + '</option>'; }).join('');
  $('#likert').innerHTML = LIKERT.map(function (q, i) {
    var s = '';
    for (var v = 1; v <= 5; v++) s += '<label><input type="radio" name="lk' + i + '" value="' + v + '"><b>' + v + '</b></label>';
    return '<div class="q"><span>' + esc(q) + '</span><div class="scale">' + s + '</div></div>';
  }).join('');

  function setMsg(t, cls) { var m = $('#tMsg'); m.textContent = t; m.className = 'msg' + (cls ? ' ' + cls : ''); }
  $('#tStart').addEventListener('click', function () {
    if (timer.running) return;
    if (!$('#tName').value.trim()) { setMsg('Masukkan nama atau kod peserta dahulu.', 'bad'); $('#tName').focus(); return; }
    setMsg('');
    timer.running = true; timer.t0 = performance.now();
    $('#tStopBox').hidden = false; $('#tStart').disabled = true;
    timer.id = setInterval(function () {
      $('#tTimer').textContent = ((performance.now() - timer.t0) / 1000).toFixed(1) + ' s';
    }, 100);
  });
  $('#tStop').addEventListener('click', function () {
    if (!timer.running) return;
    var secs = (performance.now() - timer.t0) / 1000;
    clearInterval(timer.id); timer.running = false;
    $('#tTimer').textContent = secs.toFixed(1) + ' s';
    var target = $('#tTask').value, found = $('#tFound').value, ok = target === found;
    tests.push({
      ts: new Date().toISOString(), participant: $('#tName').value.trim(), group: $('#tGroup').value,
      cond: $('#tCond').value, task: target, secs: +secs.toFixed(1), correct: ok
    });
    store.set('mpk_tests', tests);
    $('#tStopBox').hidden = true; $('#tStart').disabled = false;
    setMsg(ok ? 'Disimpan: lokasi betul, ' + secs.toFixed(1) + ' saat.' : 'Disimpan: lokasi salah (' + secs.toFixed(1) + ' saat).', ok ? 'ok' : 'bad');
    renderTests();
  });
  $('#btnSurvey').addEventListener('click', function () {
    var name = $('#tName').value.trim();
    if (!name) { setMsg('Masukkan nama atau kod peserta dahulu.', 'bad'); return; }
    var ans = [];
    for (var i = 0; i < LIKERT.length; i++) {
      var c = $('input[name="lk' + i + '"]:checked');
      if (!c) { setMsg('Jawab semua lima soalan maklum balas.', 'bad'); return; }
      ans.push(+c.value);
    }
    surveys.push({ ts: new Date().toISOString(), participant: name, group: $('#tGroup').value, answers: ans });
    store.set('mpk_surveys', surveys);
    $$('#likert input').forEach(function (r) { r.checked = false; });
    setMsg('Maklum balas disimpan.', 'ok'); renderTests();
  });
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function renderTests() {
    var by = { dengan: [], tanpa: [] };
    tests.forEach(function (t) { by[t.cond].push(t); });
    function stat(label, val, sub) { return '<div class="stat"><small>' + label + '</small><b>' + val + '</b><small>' + sub + '</small></div>'; }
    function line(c) {
      var a = by[c], m = mean(a.map(function (t) { return t.secs; }));
      var okr = a.length ? Math.round(100 * a.filter(function (t) { return t.correct; }).length / a.length) : null;
      return [m === null ? '-' : m.toFixed(1) + ' s', okr === null ? '-' : okr + '% betul', a.length + ' percubaan'];
    }
    var d = line('dengan'), t = line('tanpa');
    var avgs = LIKERT.map(function (_, i) { return mean(surveys.map(function (s) { return s.answers[i]; })); });
    var all = mean(avgs.filter(function (x) { return x !== null; }));
    $('#summary').innerHTML =
      stat('Purata masa (dengan sistem)', d[0], d[1] + ' \u00b7 ' + d[2]) +
      stat('Purata masa (tanpa sistem)', t[0], t[1] + ' \u00b7 ' + t[2]) +
      stat('Skor maklum balas (1-5)', all === null ? '-' : all.toFixed(2), surveys.length + ' responden');
    var labels = { dengan: 'Dengan', tanpa: 'Tanpa' };
    var tl = {}; TASKS.forEach(function (k) { tl[k.id] = k.label.replace('Cari ', ''); });
    $('#records').innerHTML = tests.length ?
      '<thead><tr><th>Peserta</th><th>Kumpulan</th><th>Keadaan</th><th>Tugasan</th><th>Saat</th><th>Betul</th></tr></thead><tbody>' +
      tests.slice(-30).reverse().map(function (r) {
        return '<tr><td>' + esc(r.participant) + '</td><td>' + esc(r.group) + '</td><td>' + labels[r.cond] + '</td><td>' +
          esc(tl[r.task] || r.task) + '</td><td class="num">' + r.secs.toFixed(1) + '</td><td>' + (r.correct ? 'Ya' : 'Tidak') + '</td></tr>';
      }).join('') + '</tbody>' : '<tbody><tr><td class="muted">Belum ada rekod ujian.</td></tr></tbody>';
  }
  function csv(rows) {
    return '\ufeff' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
  }
  $('#btnCsvTests').addEventListener('click', function () {
    var rows = [['masa', 'peserta', 'kumpulan', 'keadaan', 'tugasan', 'saat', 'betul']];
    tests.forEach(function (t) { rows.push([t.ts, t.participant, t.group, t.cond, t.task, t.secs, t.correct ? 1 : 0]); });
    download('ujian-mypolykkmap.csv', new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }));
  });
  $('#btnCsvSurvey').addEventListener('click', function () {
    var rows = [['masa', 'peserta', 'kumpulan'].concat(LIKERT.map(function (_, i) { return 'S' + (i + 1); }))];
    surveys.forEach(function (s) { rows.push([s.ts, s.participant, s.group].concat(s.answers)); });
    download('maklumbalas-mypolykkmap.csv', new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }));
  });
  var wipeArmed = false;
  $('#btnWipe').addEventListener('click', function () {
    var b = $('#btnWipe');
    if (!wipeArmed) { wipeArmed = true; b.textContent = 'Tekan sekali lagi untuk padam'; setTimeout(function () { wipeArmed = false; b.textContent = 'Padam semua data'; }, 4000); return; }
    tests = []; surveys = []; store.set('mpk_tests', tests); store.set('mpk_surveys', surveys);
    wipeArmed = false; b.textContent = 'Padam semua data'; renderTests();
  });

  /* ---------- alat penyelaras ---------- */
  $('#editMode').addEventListener('change', function (e) {
    state.edit = e.target.checked;
    locs.forEach(function (l) { var d = markers[l.id].dragging; if (state.edit) d.enable(); else d.disable(); });
    toast(state.edit ? 'Seret penanda ke kedudukan sebenar' : 'Mod penyelaras dimatikan');
  });
  $('#btnExportCoords').addEventListener('click', function () {
    $('#coordsOut').value = JSON.stringify(locs.map(function (l) { return { id: l.id, lat: l.lat, lng: l.lng, verified: l.verified }; }), null, 2);
  });
  $('#btnCopyCoords').addEventListener('click', function () {
    if (!$('#coordsOut').value) $('#btnExportCoords').click();
    copyText($('#coordsOut').value, 'Disalin');
  });
  $('#btnResetCoords').addEventListener('click', function () {
    store.set('mpk_coords', {}); store.set('mpk_shift', null); store.set('mpk_locs', null); location.reload();
  });

  /* Alihkan seluruh kampus ke lokasi sebenar (langkah pertama penentukuran). */
  function moveCampusTo(lat, lng) {
    if (!(lat > 3 && lat < 8 && lng > 114 && lng < 120)) {
      toast('Koordinat di luar Sabah. Semak semula (contoh: 6.0123, 116.1234).'); return;
    }
    var c = baseCentroid();
    store.set('mpk_shift', [lat - c[0], lng - c[1]]);
    store.set('mpk_coords', {});
    location.reload();
  }
  $('#btnShiftTo').addEventListener('click', function () {
    var m = $('#shiftTo').value.match(/(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)/);
    if (!m) { toast('Tampal koordinat dalam bentuk: 6.0123, 116.1234'); return; }
    moveCampusTo(parseFloat(m[1]), parseFloat(m[2]));
  });
  $('#btnShiftCenter').addEventListener('click', function () {
    var c = map.getCenter(); moveCampusTo(c.lat, c.lng);
  });
  $('#calibNote').hidden = !!shift || Object.keys(overrides).length > 0;
  $('#btnCalibOpen').addEventListener('click', function () {
    var d = $('#toolsBox'); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });


  /* ---------- sub-tab (Tentang, Ujian) ---------- */
  $$('.subtabs').forEach(function (bar) {
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.sub'); if (!b) return;
      var g = bar.getAttribute('data-for'), s = b.getAttribute('data-sub');
      $$('.sub', bar).forEach(function (x) { x.classList.toggle('is-active', x === b); });
      $$('.sub-pane[data-group="' + g + '"]').forEach(function (p) {
        var on = p.getAttribute('data-sub') === s; p.classList.toggle('is-active', on); p.hidden = !on;
      });
      if (g === 'ujian') renderTests();
    });
  });

  /* ---------- pengurusan lokasi (admin) ---------- */
  var PIN = String(window.MPK_ADMIN_PIN || '1234');
  var adm = locs.map(function (l) { var c = {}; for (var k in l) c[k] = l[k]; return c; });
  var admPicking = false, admDelArmed = false;
  function admCatOpts(sel) {
    $('#admCat').innerHTML = Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + esc(CATS[k].label) + '</option>'; }).join('') +
      '<option value="__new">+ Tambah kategori baharu...</option>';
    if (sel) $('#admCat').value = sel;
  }
  admCatOpts();
  var prevCat = null;
  $('#admCat').addEventListener('change', function () {
    var isNew = $('#admCat').value === '__new';
    $('#admCatNew').hidden = !isNew;
    if (isNew) { $('#acName').focus(); } else { prevCat = $('#admCat').value; }
  });
  $('#acAdd').addEventListener('click', function () {
    var name = $('#acName').value.trim();
    if (!name) { toast('Isi nama kategori.'); return; }
    var key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('kat-' + Date.now().toString(36));
    while (CATS[key]) key += '-2';
    var letter = ($('#acLetter').value.trim() || name).charAt(0).toUpperCase() + ($('#acLetter').value.trim().charAt(1) || '').toUpperCase();
    CATS[key] = { label: name, short: letter, color: $('#acColor').value || '#444444' };
    customCats[key] = CATS[key]; store.set('mpk_cats', customCats);
    admCatOpts(key); $('#admCatNew').hidden = true; $('#acName').value = ''; $('#acLetter').value = '';
    toast('Kategori ditambah. Tekan Simpan untuk menggunakannya pada lokasi ini.');
  });
  function admList(sel) {
    $('#admSel').innerHTML = adm.map(function (l) { return '<option value="' + esc(l.id) + '">' + esc(l.name) + '</option>'; }).join('');
    if (sel) $('#admSel').value = sel;
    $('#admInfo').textContent = adm.length + ' lokasi. Tekan Simpan untuk menyimpan perubahan.';
    admFill();
  }
  function admCur() { return adm.filter(function (l) { return l.id === $('#admSel').value; })[0]; }
  function admFill() {
    var l = admCur(); if (!l) return;
    $('#admId').value = l.id; $('#admName').value = l.name; admCatOpts(l.cat); $('#admCatNew').hidden = true;
    $('#admLat').value = l.lat; $('#admLng').value = l.lng; $('#admDesc').value = l.desc; $('#admOku').checked = !!l.oku;
  }
  $('#admSel').addEventListener('change', admFill);
  $('#admOpen').addEventListener('click', function () {
    if ($('#admPin').value === PIN) { admUnlock(); }
    else { $('#admMsg').textContent = 'PIN salah.'; $('#admMsg').className = 'msg bad'; }
  });
  $('#admNew').addEventListener('click', function () {
    var c = map.getCenter(), id = 'lokasi-' + Date.now().toString(36);
    adm.push({ id: id, name: 'Lokasi baharu', cat: 'kuliah', lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), oku: false, verified: false, desc: '' });
    admList(id); toast('Lokasi baharu ditambah di tengah peta. Isi butiran dan tekan Simpan.');
  });
  $('#admPick').addEventListener('click', function () {
    admPicking = true; closeAdmin(); showTab('peta'); toast('Ketik pada peta untuk meletakkan lokasi ini.');
  });
  map.on('click', function (e) {
    if (!admPicking) return;
    admPicking = false; $('#admLat').value = e.latlng.lat.toFixed(6); $('#admLng').value = e.latlng.lng.toFixed(6);
    openAdmin('lokasi'); toast('Kedudukan dipilih. Tekan Simpan.');
  });
  function admRead() {
    var l = admCur(); if (!l) return false;
    var lat = parseFloat($('#admLat').value), lng = parseFloat($('#admLng').value);
    if (!(lat > 3 && lat < 8 && lng > 114 && lng < 120)) { toast('Koordinat di luar Sabah. Semak semula.'); return false; }
    l.name = $('#admName').value.trim() || l.name; l.cat = $('#admCat').value; l.lat = lat; l.lng = lng;
    l.desc = $('#admDesc').value.trim(); l.oku = $('#admOku').checked; l.verified = true;
    return true;
  }
  $('#admSave').addEventListener('click', function () {
    if (!admRead()) return;
    store.set('mpk_locs', adm); toast('Disimpan. Memuat semula...'); admBack(); setTimeout(function () { location.reload(); }, 700);
  });
  $('#admDel').addEventListener('click', function () {
    var b = $('#admDel');
    if (!admDelArmed) { admDelArmed = true; b.textContent = 'Tekan sekali lagi'; setTimeout(function () { admDelArmed = false; b.textContent = 'Padam'; }, 4000); return; }
    admDelArmed = false; b.textContent = 'Padam';
    adm = adm.filter(function (l) { return l.id !== $('#admSel').value; });
    store.set('mpk_locs', adm); admBack(); location.reload();
  });
  function admJson() { return JSON.stringify({ categories: CATS, locations: adm }, null, 2); }
  $('#admExport').addEventListener('click', function () { admRead(); $('#admOut').value = admJson(); });
  $('#admCopy').addEventListener('click', function () { if (!$('#admOut').value) $('#admExport').click(); copyText($('#admOut').value, 'Data lokasi disalin'); });
  $('#admDl').addEventListener('click', function () { admRead(); download('locations.json', new Blob([admJson()], { type: 'application/json' })); });


  /* Mod admin: penanda boleh diseret terus pada peta dan perubahan disimpan serta-merta. */
  function admDrag() {
    locs.forEach(function (l) {
      var m = markers[l.id]; m.dragging.enable();
      m.on('click', function () { var o = adm.filter(function (x) { return x.id === l.id; })[0]; if (o) { $('#admSel').value = l.id; admFill(); } });
      m.on('dragend', function () {
        var o = adm.filter(function (x) { return x.id === l.id; })[0]; if (!o) return;
        var p = m.getLatLng(); o.lat = +p.lat.toFixed(6); o.lng = +p.lng.toFixed(6); o.verified = true;
        store.set('mpk_locs', adm);
        if ($('#admSel').value === l.id) { $('#admLat').value = o.lat; $('#admLng').value = o.lng; }
      });
    });
    toast('Mod admin: seret penanda ke kedudukan sebenar. Perubahan disimpan serta-merta.');
  }

  /* Sesi admin kekal (walaupun halaman dimuat semula selepas simpan atau padam) sehingga admin menekan Kunci admin atau menutup tab. */
  function ss(k, v) { try { if (v === null) sessionStorage.removeItem(k); else if (v === undefined) return sessionStorage.getItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* abaikan */ } return null; }
  function admUnlock() {
    adminOn = true; document.body.classList.add('is-admin');
    $('#admLock').hidden = true; $('#admOn').hidden = false; $('#navAdmin').hidden = false;
    admList(); admDrag(); ss('mpk_admin', '1');
  }
  function openAdmin(sub) {
    if (!adminOn) return;
    $('#adminWin').hidden = false;
    var b = $('.subtabs[data-for="admin"] .sub[data-sub="' + sub + '"]'); if (b) b.click();
    if (sub === 'kodqr') renderQr(); else admFill();
  }
  function closeAdmin() { $('#adminWin').hidden = true; }
  $('#admClose').addEventListener('click', closeAdmin);
  $('#admOpenWin').addEventListener('click', function () { openAdmin('lokasi'); });
  function admBack() { ss('mpk_admin_back', '1'); }
  $$('.admLockBtn').forEach(function (b) { b.addEventListener('click', function () { ss('mpk_admin', null); location.reload(); }); });

  var admResetArmed = false;
  $('#admReset').addEventListener('click', function () {
    var b = $('#admReset');
    if (!admResetArmed) { admResetArmed = true; b.textContent = 'Tekan sekali lagi'; setTimeout(function () { admResetArmed = false; b.textContent = 'Pulihkan data asal'; }, 4000); return; }
    store.set('mpk_locs', null); store.set('mpk_cats', null); admBack(); location.reload();
  });

  /* ---------- kad pasang (PWA) ---------- */
  var deferred = null, standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var iOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function showInstall(txt) {
    if (standalone || store.get('mpk_noinstall', false)) return;
    if (txt) $('#installTxt').textContent = txt;
    $('#installCard').hidden = false;
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstall(); });
  if (iOS && /^https?:/.test(location.protocol)) { showInstall('Tekan ikon Kongsi, kemudian Tambah ke Skrin Utama.'); $('#btnInstall').hidden = true; }
  $('#btnInstall').addEventListener('click', function () {
    if (!deferred) { toast('Buka menu pelayar, kemudian pilih Pasang aplikasi.'); return; }
    deferred.prompt(); deferred.userChoice.then(function () { deferred = null; $('#installCard').hidden = true; });
  });
  $('#btnInstallLater').addEventListener('click', function () { store.set('mpk_noinstall', true); $('#installCard').hidden = true; });
  window.addEventListener('offline', function () { toast('Anda luar talian. Peta dan laluan memerlukan internet.'); });

  if (ss('mpk_admin') === '1') {
    admUnlock();
    if (ss('mpk_admin_back') === '1') { ss('mpk_admin_back', null); openAdmin('lokasi'); }
  }

  /* ---------- helaian senarai lokasi: seret atau tekan anak panah untuk kecil/besar ---------- */
  var sheetPanel = $('.panel'), sheetGrab = $('#sheetGrab'), sheetBtn = $('#sheetBtn'), sheetHost = $('.app');
  var SHEET_MIN = 44, sheetDrag = null;
  function sheetMax() { return Math.round(sheetHost.clientHeight * 0.46); }
  function sheetIsMin() { return document.body.classList.contains('sheet-min'); }
  function sheetSet(min) {
    document.body.classList.toggle('sheet-min', min);
    sheetBtn.setAttribute('aria-expanded', String(!min));
    sheetBtn.setAttribute('aria-label', min ? 'Buka senarai lokasi' : 'Kecilkan senarai lokasi');
    if (!min) sheetPanel.scrollTop = 0;
  }
  sheetBtn.addEventListener('click', function () { sheetSet(!sheetIsMin()); });
  sheetGrab.addEventListener('pointerdown', function (e) {
    if (e.target.closest('#sheetBtn')) return;
    sheetDrag = { y: e.clientY, h: sheetPanel.offsetHeight, moved: false, id: e.pointerId };
    try { sheetGrab.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
  });
  sheetGrab.addEventListener('pointermove', function (e) {
    if (!sheetDrag) return;
    var dy = e.clientY - sheetDrag.y;
    if (!sheetDrag.moved && Math.abs(dy) < 5) return;
    sheetDrag.moved = true;
    document.body.classList.add('sheet-drag');
    var h = Math.max(SHEET_MIN, Math.min(sheetMax(), sheetDrag.h - dy));
    sheetPanel.style.maxHeight = h + 'px';
    sheetDrag.last = h;
  });
  function sheetEnd() {
    if (!sheetDrag) return;
    var d = sheetDrag; sheetDrag = null;
    document.body.classList.remove('sheet-drag');
    sheetPanel.style.maxHeight = '';
    if (d.moved) sheetSet(d.last < (SHEET_MIN + sheetMax()) / 2);
    else sheetSet(!sheetIsMin());
  }
  sheetGrab.addEventListener('pointerup', sheetEnd);
  sheetGrab.addEventListener('pointercancel', sheetEnd);
  /* Peta sentiasa mengikuti saiz ruangnya apabila helaian dikecilkan atau dibesarkan. */
  if (window.ResizeObserver) new ResizeObserver(function () { map.invalidateSize({ animate: false }); }).observe($('#map'));

  /* ---------- mula ---------- */
  renderChips(); renderList(); renderFromSelect(); renderQr(); renderTests();
  applyHash();
})();
