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
    get: function (k, d) { try { var v = localStorage.getItem(k), p = v ? JSON.parse(v) : null; return p === null ? d : p; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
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
      try { document.execCommand('copy'); toast(okMsg); } catch (e) { toast('Copy manually: press Ctrl+C'); }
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
    var n = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'];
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
  var map = L.map('map', { zoomControl: false, rotate: true, bearing: 0, touchRotate: true, shiftKeyRotate: true, pitchDrag: false, rotateControl: false }).setView(window.MPK_CENTER, 17);
  L.control.zoom({ position: 'bottomleft' }).addTo(map);
  /* Lapisan asas. Pelayan jubin OSM rasmi menyekat permintaan tanpa Referer
     (fail setempat), jadi ia hanya berfungsi apabila laman dibuka melalui http(s). */
  var OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  var NAME_OSM = 'OpenStreetMap';
  var NAME_ESRI = 'Street map (Esri)';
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
  baseLayers['Satellite (for positioning)'] = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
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
      html: '<span style="background:' + c.color + '"><b>' + c.short + '</b></span><em class="pin-label">' + esc(l.name) + '</em>',
      iconSize: [30, 30], iconAnchor: [15, 36]
    });
  }
  function createMarker(l) {
    var m = L.marker([l.lat, l.lng], { icon: pinIcon(l), title: l.name, draggable: false, keyboard: true });
    m.on('click', function () {
      select(l.id, false);
      if (adminOn && adminShown()) openEdit(l.id);
    });
    m.on('dragend', function () {   /* hanya penanda yang dibuka kuncinya; disimpan apabila Save ditekan */
      var p = m.getLatLng(); $('#admLat').value = p.lat.toFixed(6); $('#admLng').value = p.lng.toFixed(6);
    });
    m.addTo(map);
    markers[l.id] = m;
  }
  locs.forEach(createMarker);
  function refreshIcons() { locs.forEach(function (l) { markers[l.id].setIcon(pinIcon(l)); }); scheduleLabels(); }

  /* ---------- nama pada peta: tunjuk hanya jika ada ruang (tiada pertindihan) ---------- */
  var LABEL_ZOOM = 17, DOT_ZOOM = 15, labelFrame = 0;
  var LABEL_RANK = ['pintu', 'pentadbiran', 'jabatan', 'dewan', 'perpustakaan', 'kafeteria', 'kuliah', 'surau', 'parkir', 'luar', 'tandas'];
  function scheduleLabels() { if (!labelFrame) labelFrame = requestAnimationFrame(layoutLabels); }
  function layoutLabels() {
    labelFrame = 0;
    var zoom = map.getZoom(), size = map.getSize(), taken = [], items = [];
    map.getContainer().classList.toggle('pins-small', zoom <= DOT_ZOOM);
    function rank(l) {
      if (l.id === state.selected) return -2;
      if (l.id === state.here) return -1;
      var i = LABEL_RANK.indexOf(l.cat); return i < 0 ? LABEL_RANK.length : i;
    }
    locs.forEach(function (l) {
      var m = markers[l.id], el = m && map.hasLayer(m) && m.getElement(); if (!el) return;
      var tag = el.querySelector('.pin-label'); if (!tag) return;
      tag.classList.remove('show', 'left');
      var p = map.latLngToContainerPoint(m.getLatLng());
      if (p.x < 0 || p.y < 0 || p.x > size.x || p.y > size.y) return;
      taken.push({ x1: p.x - 14, y1: p.y - 36, x2: p.x + 14, y2: p.y, id: l.id });   /* ruang penanda */
      items.push({ l: l, p: p, tag: tag, r: rank(l) });
    });
    items.sort(function (a, b) { return a.r - b.r; });
    items.forEach(function (it) {
      var must = it.l.id === state.selected;
      if (zoom < LABEL_ZOOM && !must) return;
      var w = it.tag.offsetWidth, h = it.tag.offsetHeight; if (!w) return;
      var y1 = it.p.y - 21 - h / 2;
      function box(left) { var x1 = left ? it.p.x - 18 - w : it.p.x + 18; return { x1: x1, y1: y1, x2: x1 + w, y2: y1 + h }; }
      function free(b) {
        return b.x1 >= 0 && b.x2 <= size.x && taken.every(function (t) { return t.id === it.l.id || b.x2 < t.x1 || b.x1 > t.x2 || b.y2 < t.y1 || b.y1 > t.y2; });
      }
      var side = free(box(false)) ? false : free(box(true)) ? true : null;
      if (side === null) { if (!must) return; side = it.p.x + 18 + w > size.x; }
      taken.push(box(side));
      it.tag.classList.add('show'); if (side) it.tag.classList.add('left');
    });
  }
  map.on('zoomend moveend rotate resize viewreset', scheduleLabels);
  function fitCampus() {
    var pts = locs.filter(function (l) { return l.cat !== 'luar'; }).map(function (l) { return [l.lat, l.lng]; });
    if (!pts.length) { map.setView(window.MPK_CENTER, 17); return; }   /* tiada lokasi: jangan ranap */
    map.fitBounds(L.latLngBounds(pts).pad(0.15));
  }
  $('#btnFit').addEventListener('click', function () { follow = false; map.setView(window.MPK_CENTER, 17); });

  var routeLayer = null, userMarker = null;
  function clearRoute() {
    if (routeLayer) { map.removeLayer(routeLayer); routeLayer = null; }
    $('#routeOut').innerHTML = '';
  }

  /* ---------- mesej kebenaran (lokasi, sensor gerakan, kamera) ----------
     Laman web tidak boleh menghidupkan kebenaran sendiri. Butang "Allow" hanya memanggil
     soalan pelayar; jika sudah disekat, pengguna mesti ubah dalam tetapan. */
  var PERM_TEXT = {
    geolocation: {
      ask: ['Allow location', 'To show where you are, tap Allow, then choose Allow when your browser asks.'],
      blocked: ['Location is blocked', 'Tap the icon beside the web address, open Permissions or Site settings, and set Location to Allow. Check that your phone\'s Location is on too. Then tap Try again.']
    },
    motion: {
      ask: ['Allow motion sensors', 'To show which way you are facing, tap Allow, then choose Allow if you are asked.'],
      blocked: ['Motion sensors are blocked', 'Android: open your browser\'s Site settings, then Motion sensors, and allow this site. iPhone: close the browser completely and open it again. Then tap Try again. The map still works without this.']
    },
    camera: {
      ask: ['Allow camera', 'To scan QR codes, tap Allow, then choose Allow when your browser asks.'],
      blocked: ['Camera is blocked', 'Tap the icon beside the web address, open Permissions or Site settings, and set Camera to Allow. Then tap Try again.']
    }
  };
  var perms = {};
  ['geolocation', 'camera'].forEach(function (n) {
    if (!navigator.permissions) return;
    navigator.permissions.query({ name: n }).then(function (s) { perms[n] = s; }).catch(function () { /* tidak disokong */ });
  });
  var permThen = null;
  function askPermission(kind, blocked, then) {
    var t = PERM_TEXT[kind][blocked ? 'blocked' : 'ask'];
    $('#permTitle').textContent = t[0]; $('#permText').textContent = t[1];
    $('#permOk').textContent = blocked ? 'Try again' : 'Allow';
    permThen = then; $('#permBox').hidden = false;
  }
  function closePermission() { $('#permBox').hidden = true; permThen = null; }
  $('#permOk').addEventListener('click', function () { var f = permThen; closePermission(); if (f) f(); });
  $('#permNo').addEventListener('click', closePermission);
  /* jalankan terus jika sudah dibenarkan (atau tidak diketahui); jika tidak, tunjuk mesej dahulu */
  function withPermission(kind, run) {
    var s = perms[kind] && perms[kind].state;
    if (s === 'prompt' || s === 'denied') askPermission(kind, s === 'denied', run); else run();
  }

  /* ---------- lokasi pengguna ---------- */
  var accCircle = null, watchId = null, follow = false, gotFix = false, warned = false;
  var GPS_OPTS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 };
  function showPosition(pos) {
    state.userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
    var ll = [state.userPos.lat, state.userPos.lng], acc = pos.coords.accuracy || 0;
    if (!userMarker) {
      accCircle = L.circle(ll, { radius: acc, color: '#1f5fae', weight: 1, fillOpacity: 0.12, interactive: false }).addTo(map);
      userMarker = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#1f5fae', fillOpacity: 1 }).addTo(map).bindTooltip('Your location');
    } else {
      userMarker.setLatLng(ll); accCircle.setLatLng(ll).setRadius(acc);
    }
  }
  /* ---------- kon arah: ke mana pengguna menghadap ---------- */
  var cone = null, heading = null, coneAngle = null, hasCompass = false;
  function northOnScreen() {   /* sudut arah utara pada skrin, ambil kira peta yang diputar */
    var c = map.getCenter(), a = map.latLngToContainerPoint(c), b = map.latLngToContainerPoint([c.lat + 0.001, c.lng]);
    return Math.atan2(b.x - a.x, a.y - b.y) * 180 / Math.PI;
  }
  function paintCone() {
    if (!userMarker || heading === null || watchId === null) { if (cone) { map.removeLayer(cone); cone = null; coneAngle = null; } return; }
    if (!cone) {
      cone = L.marker(userMarker.getLatLng(), { interactive: false, keyboard: false, zIndexOffset: -1000, icon: L.divIcon({
        className: 'heading-cone', iconSize: [96, 96], iconAnchor: [48, 48],
        html: '<svg viewBox="-48 -48 96 96" width="96" height="96" aria-hidden="true"><defs><radialGradient id="coneFill" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="46"><stop offset="0.2" stop-color="#1f5fae" stop-opacity="0.75"/><stop offset="1" stop-color="#1f5fae" stop-opacity="0.05"/></radialGradient></defs><path d="M-6.5 -9.5 L-23 -39.8 A46 46 0 0 1 23 -39.8 L6.5 -9.5 A11.5 11.5 0 0 0 -6.5 -9.5 Z" fill="url(#coneFill)"/></svg>'
      }) }).addTo(map);
    } else { cone.setLatLng(userMarker.getLatLng()); }
    var el = cone.getElement().firstChild, target = heading + northOnScreen();
    /* pilih pusingan paling pendek supaya kon tidak berpusing penuh di 0/360 */
    coneAngle = coneAngle === null ? target : coneAngle + ((target - coneAngle) % 360 + 540) % 360 - 180;
    el.style.transform = 'rotate(' + coneAngle + 'deg)';
  }
  function onOrient(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;               /* iPhone / iPad */
    else if (e.alpha !== null && (e.absolute || e.type === 'deviceorientationabsolute')) h = 360 - e.alpha;   /* Android */
    if (h === null) return;
    var turned = (screen.orientation && screen.orientation.angle) || window.orientation || 0;   /* telefon melintang */
    hasCompass = true; heading = (h + turned + 360) % 360;
    paintCone();
  }
  function startCompass() {
    var D = window.DeviceOrientationEvent; if (!D) return;
    function listen() {
      if (watchId === null) return;
      window.addEventListener('deviceorientationabsolute', onOrient);
      window.addEventListener('deviceorientation', onOrient);
    }
    if (typeof D.requestPermission === 'function') {   /* iOS: mesti dipanggil terus daripada ketikan butang */
      D.requestPermission().then(function (s) { if (s === 'granted') listen(); else if (watchId !== null) askPermission('motion', true, startCompass); }).catch(function () { if (watchId !== null) askPermission('motion', false, startCompass); });
    } else { setTimeout(listen, 0); }
  }
  function stopCompass() {
    window.removeEventListener('deviceorientationabsolute', onOrient);
    window.removeEventListener('deviceorientation', onOrient);
    heading = null; hasCompass = false; paintCone();
  }
  map.on('rotate', paintCone);
  function removePosition() {
    if (userMarker) { map.removeLayer(userMarker); map.removeLayer(accCircle); }
    userMarker = accCircle = null; state.userPos = null;
  }
  function locate(cb) {   /* satu bacaan sahaja (untuk arah perjalanan) */
    if (!navigator.geolocation) { toast('This browser does not support GPS'); return; }
    toast('Finding your location...');
    navigator.geolocation.getCurrentPosition(function (pos) { showPosition(pos); if (cb) cb(); }, function (err) {
      if (err.code === 1) askPermission('geolocation', true, function () { locate(cb); });
      else toast('Could not find your location. Pick a starting point from the list.');
    }, GPS_OPTS);
  }
  /* ---------- lokasi langsung: kekal aktif sehingga dihentikan ---------- */
  function paintLive() {
    var b = $('#btnLocate'), on = watchId !== null, label = on ? 'Live location is on' : 'Start live location';
    b.setAttribute('aria-pressed', String(on)); b.title = label; b.setAttribute('aria-label', label);
  }
  function stopLive() {
    if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    watchId = null; follow = false; stopCompass(); removePosition(); paintLive();
  }
  function startLive() {
    if (!navigator.geolocation) { toast('This browser does not support GPS'); return; }
    follow = true; gotFix = false; warned = false;
    toast('Finding your location...');
    watchId = navigator.geolocation.watchPosition(function (pos) {
      showPosition(pos); warned = false;
      /* tanpa kompas: guna arah pergerakan GPS semasa berjalan */
      if (!hasCompass) { var c = pos.coords; heading = (typeof c.heading === 'number' && !isNaN(c.heading) && c.speed > 0.5) ? c.heading : null; }
      paintCone();
      var ll = [state.userPos.lat, state.userPos.lng];
      if (follow) map.setView(ll, gotFix ? map.getZoom() : 18);
      if (!gotFix) toast('Live location on. Tap the button again to stop.');
      gotFix = true;
    }, function (err) {
      if (err.code === 1) { stopLive(); askPermission('geolocation', true, startLive); }
      else if (!gotFix && !warned) { warned = true; toast('Weak GPS signal. Still trying...'); }
    }, GPS_OPTS);
    startCompass();
    paintLive();
  }
  /* ketik: mula; ketik lagi: henti. Jika peta sudah digerakkan, ketik sekali untuk kembali ke kedudukan anda. */
  $('#btnLocate').addEventListener('click', function () {
    if (watchId === null) { withPermission('geolocation', startLive); return; }
    if (!follow && state.userPos) { follow = true; map.setView([state.userPos.lat, state.userPos.lng], Math.max(map.getZoom(), 18)); return; }
    stopLive();
  });
  map.on('dragstart', function () { follow = false; });
  paintLive();

  /* ---------- senarai, carian, kategori ---------- */
  function renderChips() {
    var h = '<button class="chip" type="button" data-cat="semua" aria-pressed="' + (state.cat === 'semua') + '">All</button>';
    var short = { jabatan: 'Departments', dewan: 'Halls', kafeteria: 'Food', surau: 'Prayer', tandas: 'Toilets', parkir: 'Parking', pintu: 'Gate', pentadbiran: 'Offices', kuliah: 'Classes', perpustakaan: 'Library', luar: 'Outside' };
    var first = ['jabatan', 'dewan', 'kafeteria', 'surau', 'tandas', 'parkir'];
    var keys = first.filter(function (k) { return CATS[k]; }).concat(Object.keys(CATS).filter(function (k) { return first.indexOf(k) < 0; }));
    keys.forEach(function (k) {
      h += '<button class="chip" type="button" data-cat="' + k + '" aria-pressed="' + (state.cat === k) + '">' + esc(short[k] || CATS[k].label) + '</button>';
    });
    $('#chips').innerHTML = h;
  }
  function filtered() {
    var q = state.query.trim().toLowerCase();
    return locs.filter(function (l) {
      if (state.cat !== 'semua' && l.cat !== state.cat) return false;
      if (!q) return true;
      return (l.name + ' ' + l.desc + ' ' + CATS[l.cat].label + ' ' + window.MPK_T(CATS[l.cat].label)).toLowerCase().indexOf(q) !== -1;
    });
  }
  function renderList() {
    var items = filtered();
    $('#count').textContent = '(' + items.length + ')';
    $('#list').innerHTML = items.length ? items.map(function (l) {
      var c = CATS[l.cat];
      return '<li><button type="button" data-id="' + l.id + '"' + (state.selected === l.id ? ' class="is-active"' : '') + '>' +
        (l.photo ? '<img class="thumb" src="' + esc(l.photo) + '" alt="" loading="lazy">' : '<span class="dot" style="background:' + c.color + '">' + c.short + '</span>') +
        '<span><span class="nm">' + esc(l.name) + '</span><br><span class="ct">' + esc(c.label) + '</span></span></button></li>';
    }).join('') : '<li class="muted">No matching places. Try other keywords.</li>';
    locs.forEach(function (l) {
      var show = items.indexOf(l) !== -1;
      var m = markers[l.id];
      if (show && !map.hasLayer(m)) m.addTo(map);
      if (!show && map.hasLayer(m)) map.removeLayer(m);
    });
    scheduleLabels();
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
    state.selected = id;
    refreshIcons(); renderList();
    setSheet(true);
    if (pan !== false) follow = false;
    if (pan !== false) map.setView([l.lat, l.lng], Math.max(map.getZoom(), 18));
    var c = CATS[l.cat];
    var h = (l.photo ? '<button type="button" id="cPhoto" class="card-photo" aria-label="Open photo"><img src="' + esc(l.photo) + '" alt="' + esc(l.name) + '"></button>' : '') +
      '<h2>' + esc(l.name) + '</h2><div class="muted">' + esc(c.label) + '</div>' +
      '<div class="badges">' +
      (l.oku ? '<span class="badge ok">Accessible</span>' : '') +
      (l.verified ? '<span class="badge ok">Position verified</span>' : '<span class="badge warn">Position not verified</span>') +
      '</div><p>' + esc(l.desc) + '</p>' +
      '<div class="row"><button class="btn primary big" type="button" id="cGo">Show Directions</button>' +
      '<button class="btn" type="button" id="cHere">I\'m Here</button></div>' +
      '<div class="row small"><button class="btn" type="button" id="cStreet">360° view</button><button class="btn" type="button" id="cShare">Copy link</button>' +
      (adminOn ? '<button class="btn" type="button" id="cQr">QR code</button><button class="btn" type="button" id="cEdit">Edit this place</button>' : '') + '</div>';
    var card = $('#card'); card.innerHTML = h; card.hidden = false;
    if ($('#cPhoto')) $('#cPhoto').addEventListener('click', function () { $('#photoBig').src = l.photo; $('#photoBig').alt = l.name; $('#photoBox').hidden = false; });
    $('#cGo').addEventListener('click', function () { openRoute(); });
    if ($('#cQr')) $('#cQr').addEventListener('click', function () { $('#qrLoc').value = id; openAdmin('kodqr'); });
    if ($('#cEdit')) $('#cEdit').addEventListener('click', function () { openAdmin('lokasi'); openEdit(id); });
    $('#cStreet').addEventListener('click', function () { openStreet(l); });
    $('#cHere').addEventListener('click', function () { setHere(id); toast('You are at: ' + l.name); renderFromSelect(); });
    $('#cShare').addEventListener('click', function () { copyText(buildUrl(id, 'loc'), '\u2713 Link copied'); });
    renderFromSelect();
    $('#routeBox').hidden = true;
    clearRoute();
    var cur = (location.hash || '').replace('#', '');
    if (cur.indexOf('loc=' + id) === -1 && history.replaceState) {
      try { history.replaceState(null, '', '#' + hashFor(id)); } catch (e) { /* abaikan */ }
    }
  }
  $('#photoBox').addEventListener('click', function () { $('#photoBox').hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('#photoBox').hidden = true; });
  function hashFor(id) { return 'loc=' + id + (state.here ? '&at=' + state.here : ''); }

  /* ---------- panduan arah ---------- */
  function renderFromSelect() {
    var h = '<option value="gps">My location (GPS)</option>';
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
  var TURN = { 'left': 'Turn left', 'right': 'Turn right', 'straight': 'Continue straight', 'slight left': 'Bear left',
    'slight right': 'Bear right', 'sharp left': 'Turn sharp left', 'sharp right': 'Turn sharp right', 'uturn': 'Make a U-turn' };
  function stepText(s) {
    var m = s.maneuver || {}, name = s.name ? ' onto ' + esc(s.name) : '';
    if (m.type === 'arrive') return 'You have arrived';
    if (m.type === 'depart') return 'Head ' + compass(m.bearing_after || 0) + name;
    return (TURN[m.modifier] || 'Continue') + name;
  }
  function findRoute() {
    var dest = byId[state.selected]; if (!dest) return;
    var v = $('#from').value;
    if (v === 'gps') {
      if (!state.userPos) { withPermission('geolocation', function () { locate(findRoute); }); return; }
    }
    var from = v === 'gps' ? state.userPos : byId[v];
    if (!from) return;
    var out = $('#routeOut');
    out.innerHTML = '<p class="muted">Finding route...</p>';
    var url = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot/' +
      from.lng + ',' + from.lat + ';' + dest.lng + ',' + dest.lat + '?overview=full&geometries=geojson&steps=true';
    var ctl = new AbortController(); var to = setTimeout(function () { ctl.abort(); }, 9000);
    fetch(url, { signal: ctl.signal }).then(function (r) { return r.json(); }).then(function (j) {
      clearTimeout(to);
      if (!j.routes || !j.routes.length) throw new Error('no route');
      var r = j.routes[0];
      drawRoute(r.geometry.coordinates.map(function (c) { return [c[1], c[0]]; }), false);
      var steps = [];
      (r.legs || []).forEach(function (lg) { (lg.steps || []).forEach(function (s) { steps.push(s); }); });
      out.innerHTML = '<div class="route-sum">' + fmtDist(r.distance) + ' &middot; about ' + fmtTime(r.duration) + ' walking</div>' +
        '<ol>' + steps.map(function (s) {
          return '<li>' + stepText(s) + (s.distance > 0 ? ' <span class="muted">(' + fmtDist(s.distance) + ')</span>' : '') + '</li>';
        }).join('') + '</ol>' +
        '<p class="muted">Route based on OpenStreetMap data. Campus paths not yet mapped may be inaccurate.</p>';
    }).catch(function () {
      clearTimeout(to);
      var d = haversine(from, dest), b = bearing(from, dest);
      drawRoute([[from.lat, from.lng], [dest.lat, dest.lng]], true);
      out.innerHTML = '<div class="route-sum">' + fmtDist(d) + ' straight line &middot; ' + compass(b) + '</div>' +
        '<p class="warn">Routing service unavailable. The dashed line shows direction and distance only, not a walking route. Estimate: ' +
        fmtTime(d / 1.3) + ' walking (straight line).</p>';
    });
  }
  function drawRoute(pts, dashed) {
    follow = false;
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

  function setHere(id) {
    state.here = id;
    var b = $('#hereBadge');
    b.innerHTML = '<span>\ud83d\udccd You are at: ' + esc(byId[id].name) + '</span><button type="button" id="hereX" aria-label="Clear">&times;</button>';
    b.hidden = false; refreshIcons();
    $('#hereX').addEventListener('click', function () { state.here = null; b.hidden = true; refreshIcons(); });
  }
  function applyHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    var p = {}; h.split('&').forEach(function (kv) { var a = kv.split('='); p[a[0]] = a[1]; });
    if (p.at && byId[p.at]) {
      setHere(p.at);
      toast('You are at: ' + byId[p.at].name);
      if (!p.loc) { follow = false; map.setView([byId[p.at].lat, byId[p.at].lng], 18); }
    }
    if (p.loc && byId[p.loc]) {
      select(p.loc, true);
      if (state.here) openRoute();
    } else { refreshIcons(); }
  }
  window.addEventListener('hashchange', applyHash);

  /* ---------- tab ---------- */
  function showTab(name) { closePermission();
    if (name !== 'imbas' && !$('#scanWin').hidden) closeScan();
    if (name !== 'peta' && !$('#svWin').hidden) closeStreet();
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
    if (name === 'peta') setSheet(sheetOpen, false);
    if (name === 'peta' || name === 'imbas') setTimeout(function () { map.invalidateSize(); }, 50);
    if (name === 'imbas') startScan();
  }
  $('.tabs').addEventListener('click', function (e) {
    var t = e.target.closest('.tab'); if (!t) return;
    if (t.getAttribute('data-tab') !== 'admin') closeAdmin();
    showTab(t.getAttribute('data-tab'));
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
      g.fillText(window.MPK_T(mode === 'at' ? 'YOU ARE HERE' : 'GO TO HERE'), size / 2, size + 6);
      g.font = '600 26px Arial, sans-serif';
      wrapText(g, l.name, size / 2, size + 44, size - 40, 30);
      g.font = '400 20px Arial, sans-serif'; g.fillStyle = '#c8102e';
      g.fillText(window.MPK_T('Scan with your phone camera \u00b7 MyPolyKKMap'), size / 2, c.height - 14);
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
  $('#btnQrCopy').addEventListener('click', function () { copyText($('#qrUrl').textContent, '\u2713 Link copied'); });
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
    'MyPolyKKMap is easy to use.',
    'Place information is accurate and easy to understand.',
    'I can find places faster.',
    'The directions are clear and easy to follow.',
    'I will use MyPolyKKMap again.'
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
    if (!$('#tName').value.trim()) { setMsg('Enter the participant\'s name or code first.', 'bad'); $('#tName').focus(); return; }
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
    setMsg(ok ? 'Saved: correct place, ' + secs.toFixed(1) + ' seconds.' : 'Saved: wrong place (' + secs.toFixed(1) + ' seconds).', ok ? 'ok' : 'bad');
    renderTests();
  });
  $('#btnSurvey').addEventListener('click', function () {
    var name = $('#tName').value.trim();
    if (!name) { setMsg('Enter the participant\'s name or code first.', 'bad'); return; }
    var ans = [];
    for (var i = 0; i < LIKERT.length; i++) {
      var c = $('input[name="lk' + i + '"]:checked');
      if (!c) { setMsg('Answer all five feedback questions.', 'bad'); return; }
      ans.push(+c.value);
    }
    surveys.push({ ts: new Date().toISOString(), participant: name, group: $('#tGroup').value, answers: ans });
    store.set('mpk_surveys', surveys);
    $$('#likert input').forEach(function (r) { r.checked = false; });
    setMsg('Feedback saved.', 'ok'); renderTests();
  });
  function mean(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function renderTests() {
    var by = { dengan: [], tanpa: [] };
    tests.forEach(function (t) { by[t.cond].push(t); });
    function stat(label, val, sub) { return '<div class="stat"><small>' + label + '</small><b>' + val + '</b><small>' + sub + '</small></div>'; }
    function line(c) {
      var a = by[c], m = mean(a.map(function (t) { return t.secs; }));
      var okr = a.length ? Math.round(100 * a.filter(function (t) { return t.correct; }).length / a.length) : null;
      return [m === null ? '-' : m.toFixed(1) + ' s', okr === null ? '-' : okr + '% correct', a.length + ' attempts'];
    }
    var d = line('dengan'), t = line('tanpa');
    var avgs = LIKERT.map(function (_, i) { return mean(surveys.map(function (s) { return s.answers[i]; })); });
    var all = mean(avgs.filter(function (x) { return x !== null; }));
    $('#summary').innerHTML =
      stat('Average time (with the system)', d[0], d[1] + ' \u00b7 ' + d[2]) +
      stat('Average time (without the system)', t[0], t[1] + ' \u00b7 ' + t[2]) +
      stat('Feedback score (1-5)', all === null ? '-' : all.toFixed(2), surveys.length + ' respondents');
    var labels = { dengan: 'With', tanpa: 'Without' };
    var tl = {}; TASKS.forEach(function (k) { tl[k.id] = k.label.replace('Cari ', ''); });
    $('#records').innerHTML = tests.length ?
      '<thead><tr><th>Participant</th><th>Group</th><th>Condition</th><th>Task</th><th>Seconds</th><th>Correct</th></tr></thead><tbody>' +
      tests.slice(-30).reverse().map(function (r) {
        return '<tr><td>' + esc(r.participant) + '</td><td>' + esc(r.group) + '</td><td>' + labels[r.cond] + '</td><td>' +
          esc(tl[r.task] || r.task) + '</td><td class="num">' + r.secs.toFixed(1) + '</td><td>' + (r.correct ? 'Yes' : 'No') + '</td></tr>';
      }).join('') + '</tbody>' : '<tbody><tr><td class="muted">No test records yet.</td></tr></tbody>';
  }
  function csv(rows) {
    return '\ufeff' + rows.map(function (r) {
      return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
  }
  $('#btnCsvTests').addEventListener('click', function () {
    var rows = [['time', 'participant', 'group', 'condition', 'task', 'seconds', 'correct']];
    tests.forEach(function (t) { rows.push([t.ts, t.participant, t.group, t.cond, t.task, t.secs, t.correct ? 1 : 0]); });
    download('ujian-mypolykkmap.csv', new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }));
  });
  $('#btnCsvSurvey').addEventListener('click', function () {
    var rows = [['time', 'participant', 'group'].concat(LIKERT.map(function (_, i) { return 'S' + (i + 1); }))];
    surveys.forEach(function (s) { rows.push([s.ts, s.participant, s.group].concat(s.answers)); });
    download('maklumbalas-mypolykkmap.csv', new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }));
  });
  var wipeArmed = false;
  $('#btnWipe').addEventListener('click', function () {
    var b = $('#btnWipe');
    if (!wipeArmed) { wipeArmed = true; b.textContent = 'Press again to delete'; setTimeout(function () { wipeArmed = false; b.textContent = 'Delete all data'; }, 4000); return; }
    tests = []; surveys = []; store.set('mpk_tests', tests); store.set('mpk_surveys', surveys);
    wipeArmed = false; b.textContent = 'Delete all data'; renderTests();
  });

  /* ---------- alat penyelaras ---------- */
  $('#btnUjian').addEventListener('click', function () { showTab('ujian'); });
  $('#ujBack').addEventListener('click', function () { showTab('tentang'); });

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
      if (g === 'admin') {
        $('#adminWin').classList.add('split');   /* peta sentiasa kelihatan */
        showTab('peta'); setSheet(false, false);
      }
    });
  });

  /* ---------- alat admin: Tempat, QR code, Terbitkan ---------- */
  var PIN = String(window.MPK_ADMIN_PIN || '1234');
  var adm = locs.map(function (l) { var c = {}; for (var k in l) c[k] = l[k]; return c; });
  var admCurId = null, admNewId = null, draft = null;
  function byAdm(id) { return adm.filter(function (x) { return x.id === id; })[0]; }
  function persist() {
    if (!store.set('mpk_locs', adm.filter(function (l) { return l.id !== admNewId; }))) { toast('Storage is full. Download Backup, then use fewer or smaller photos.'); return false; }
    store.set('mpk_dirty', true); paintDirty(); return true;
  }
  /* gambar: dikecilkan dahulu supaya muat dalam storan dan cepat dimuatkan */
  var admPhoto = '';
  function paintPhoto() {
    $('#admPhotoPrev').hidden = !admPhoto; $('#admPhotoDel').hidden = !admPhoto;
    if (admPhoto) $('#admPhotoPrev').src = admPhoto; else $('#admPhotoPrev').removeAttribute('src');
  }
  $('#admPhotoPick').addEventListener('click', function () { $('#admPhotoFile').click(); });
  $('#admPhotoDel').addEventListener('click', function () { admPhoto = ''; paintPhoto(); });
  $('#admPhotoFile').addEventListener('change', function () {
    var f = this.files[0], forId = admCurId; this.value = ''; if (!f) return;
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function () {
      var k = Math.min(1, 640 / Math.max(img.width, img.height));
      var c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      if (admCurId === forId) { admPhoto = c.toDataURL('image/jpeg', 0.65); paintPhoto(); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('Photo could not be read.'); };
    img.src = url;
  });
  function paintDirty() {
    var d = !!store.get('mpk_dirty', false);
    $('#navAdmin').classList.toggle('has-dot', d); $('#pubDot').hidden = !d;
    $('#pubState').textContent = d ? 'Changes are saved on this device. Others can\'t see them yet.' : '\u2713 Everything is up to date.';
    $('#pubState').className = d ? 'warn' : 'msg ok';
  }
  function catOpts(sel) {
    $('#admCat').innerHTML = Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + esc(CATS[k].label) + '</option>'; }).join('') + '<option value="__new">+ New type...</option>';
    if (sel) $('#admCat').value = sel;
  }
  $('#admCat').addEventListener('change', function () { var n = $('#admCat').value === '__new'; $('#admCatNew').hidden = !n; if (n) $('#acName').focus(); });
  $('#acAdd').addEventListener('click', function () {
    var name = $('#acName').value.trim();
    if (!name) { toast('Enter a type name.'); return; }
    var key = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('jenis-' + Date.now().toString(36));
    while (CATS[key]) key += '-2';
    var lt = $('#acLetter').value.trim();
    CATS[key] = { label: name, short: (lt || name).substr(0, lt.length > 1 ? 2 : 1).toUpperCase(), color: $('#acColor').value || '#444444' };
    customCats[key] = CATS[key]; store.set('mpk_cats', customCats); store.set('mpk_dirty', true); paintDirty();
    catOpts(key); $('#admCatNew').hidden = true; $('#acName').value = ''; $('#acLetter').value = '';
    toast('\u2713 Type added');
  });

  function renderAdmList() {
    var q = $('#admQ').value.trim().toLowerCase();
    var rows = adm.filter(function (l) { return l.id !== admNewId && (!q || l.name.toLowerCase().indexOf(q) > -1); });
    $('#admList').innerHTML = rows.map(function (l) {
      var c = CATS[l.cat] || { label: '', color: '#666' };
      return '<li><button type="button" data-id="' + esc(l.id) + '"><span class="dot" style="background:' + c.color + '"></span><span><span class="nm">' + esc(l.name) + '</span><br><span class="ct">' + esc(c.label) + '</span></span></button></li>';
    }).join('') || '<li class="muted" style="padding:8px">No places.</li>';
  }
  $('#admQ').addEventListener('input', renderAdmList);
  $('#admList').addEventListener('click', function (e) { var b = e.target.closest('button[data-id]'); if (b) openEdit(b.getAttribute('data-id')); });

  function adminFocus(id) {
    var o = byAdm(id); if (!o) return;
    follow = false; state.selected = id; refreshIcons();
    if (markers[id]) { if (draft) { map.removeLayer(draft); draft = null; } }
    else {
      var ll = [o.lat, o.lng];
      if (!draft) {
        draft = L.marker(ll, { draggable: true, icon: L.divIcon({ className: 'pin is-sel', html: '<span style="background:#c8102e"><b>+</b></span>', iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(map);
        draft.on('dragend', function () { var p = draft.getLatLng(); $('#admLat').value = p.lat.toFixed(6); $('#admLng').value = p.lng.toFixed(6); });
      } else draft.setLatLng(ll);
    }
    map.setView([o.lat, o.lng], Math.max(map.getZoom(), 18));
  }
  function admPreview() {
    var lat = parseFloat($('#admLat').value), lng = parseFloat($('#admLng').value);
    if (!isFinite(lat) || !isFinite(lng)) return;
    if (markers[admCurId]) markers[admCurId].setLatLng([lat, lng]); else if (draft) draft.setLatLng([lat, lng]);
  }
  $('#admLat').addEventListener('input', admPreview); $('#admLng').addEventListener('input', admPreview);
  /* hanya penanda yang sedang disunting boleh dialihkan, dan hanya selepas butang ditekan */
  var moving = false;
  function setMoving(on) {
    moving = !!on && !!markers[admCurId];
    Object.keys(markers).forEach(function (k) {
      var d = markers[k].dragging; if (!d) return;
      if (moving && k === admCurId) d.enable(); else d.disable();
    });
    var b = $('#admMove'); b.textContent = moving ? 'Done moving' : 'Move this pin';
    b.setAttribute('aria-pressed', String(moving)); b.classList.toggle('primary', moving);
  }
  $('#admMove').addEventListener('click', function () {
    setMoving(!moving);
    if (moving) { map.setView(markers[admCurId].getLatLng(), map.getZoom()); toast('Drag the pin to its new spot, then press Save.'); }
  });
  function revertPin() {   /* perubahan kedudukan yang tidak disimpan dibatalkan */
    var l = byId[admCurId]; if (l && markers[admCurId]) markers[admCurId].setLatLng([l.lat, l.lng]);
  }
  function openEdit(id) {
    var l = byAdm(id); if (!l) return;
    if (admCurId && admCurId !== id) {
      revertPin(); setMoving(false);
      if (admNewId && admNewId !== id) { adm = adm.filter(function (x) { return x.id !== admNewId; }); admNewId = null; if (draft) { map.removeLayer(draft); draft = null; } }
    }
    admCurId = id; $('#admListView').hidden = true; $('#admEditView').hidden = false; $('#admDelAsk').hidden = true;
    catOpts(l.cat); $('#admCatNew').hidden = true;
    admPhoto = l.photo || ''; paintPhoto();
    $('#admName').value = l.name; $('#admDesc').value = l.desc; $('#admOku').checked = !!l.oku;
    $('#admId').value = l.id; $('#admLat').value = l.lat; $('#admLng').value = l.lng;
    $('#admMove').hidden = !markers[id];
    adminFocus(id);
    setMoving(false);
    $('#adminWin .awin-body').scrollTop = 0;
  }
  function closeEdit() {
    revertPin(); setMoving(false);
    if (admNewId) { adm = adm.filter(function (l) { return l.id !== admNewId; }); admNewId = null; }
    if (draft) { map.removeLayer(draft); draft = null; }
    admCurId = null; state.selected = null; refreshIcons();
    $('#admEditView').hidden = true; $('#admListView').hidden = false; renderAdmList();
  }
  $('#admBackBtn').addEventListener('click', closeEdit);
  $('#admNew').addEventListener('click', function () {
    var c = map.getCenter(), id = 'tempat-' + Date.now().toString(36);
    adm.push({ id: id, name: '', cat: 'kuliah', lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6), oku: false, verified: false, desc: '' });
    admNewId = id; openEdit(id); $('#admName').focus();
  });
  $('#admCenter').addEventListener('click', function () {
    var c = map.getCenter(); $('#admLat').value = c.lat.toFixed(6); $('#admLng').value = c.lng.toFixed(6); admPreview();
  });
  function refreshPlaces() {
    var qr = $('#qrLoc').value;
    var opts = locs.map(function (l) { return '<option value="' + l.id + '">' + esc(l.name) + '</option>'; }).join('');
    $('#qrLoc').innerHTML = opts; $('#tFound').innerHTML = opts;
    if (byId[qr]) $('#qrLoc').value = qr;
    renderChips(); refreshIcons(); renderList(); renderFromSelect(); renderQr();
  }
  function applyPlace(o) {
    var l = byId[o.id], k;
    if (!l) { l = {}; for (k in o) l[k] = o[k]; locs.push(l); byId[l.id] = l; createMarker(l); }
    else {
      delete l.photo; for (k in o) l[k] = o[k];
      markers[l.id].options.title = l.name; markers[l.id].setLatLng([l.lat, l.lng]);
    }
    refreshPlaces();
  }
  function removePlace(id) {
    var l = byId[id]; if (!l) return;
    map.removeLayer(markers[id]); delete markers[id]; delete byId[id]; locs.splice(locs.indexOf(l), 1);
    if (state.here === id) { state.here = null; $('#hereBadge').hidden = true; }
    refreshPlaces();
  }
  function hideCard() { $('#card').hidden = true; $('#routeBox').hidden = true; clearRoute(); }
  $('#admSave').addEventListener('click', function () {
    var l = byAdm(admCurId); if (!l) return;
    var name = $('#admName').value.trim(), lat = parseFloat($('#admLat').value), lng = parseFloat($('#admLng').value);
    if (!name) { toast('Enter a place name.'); return; }
    if (!(lat > 3 && lat < 8 && lng > 114 && lng < 120)) { toast('Position is outside Sabah.'); return; }
    var before = {}; for (var k in l) before[k] = l[k];
    if (admPhoto) l.photo = admPhoto; else delete l.photo;
    l.name = name; l.cat = $('#admCat').value === '__new' ? l.cat : $('#admCat').value; l.lat = lat; l.lng = lng;
    l.desc = $('#admDesc').value.trim(); l.oku = $('#admOku').checked; l.verified = true;
    var wasNew = admNewId; admNewId = null;
    if (!persist()) { admNewId = wasNew; adm[adm.indexOf(l)] = before; return; }
    applyPlace(l); hideCard(); closeEdit(); toast('\u2713 Place saved');
  });
  $('#admDel').addEventListener('click', function () { $('#admDelAsk').hidden = false; });
  $('#admDelNo').addEventListener('click', function () { $('#admDelAsk').hidden = true; });
  $('#admDelYes').addEventListener('click', function () {
    if (admCurId === admNewId) { closeEdit(); return; }
    adm = adm.filter(function (l) { return l.id !== admCurId; });
    var gone = admCurId;
    if (!persist()) return;
    removePlace(gone); hideCard(); closeEdit();
  });

  /* Terbitkan */
  function pubJson() { return JSON.stringify({ settings: { streetViewKey: svKey() }, categories: CATS, locations: adm.filter(function (l) { return l.id !== admNewId; }) }, null, 2); }
  $('#pubDl').addEventListener('click', function () { download('locations.json', new Blob([pubJson()], { type: 'application/json' })); });
  $('#pubCopy').addEventListener('click', function () { copyText(pubJson(), '\u2713 Data copied'); });
  $('#pubDone').addEventListener('click', function () { store.set('mpk_dirty', false); paintDirty(); toast('\u2713 Marked as done'); });
  var admResetArmed = false;
  $('#admReset').addEventListener('click', function () {
    var b = $('#admReset');
    if (!admResetArmed) { admResetArmed = true; b.textContent = 'Press again'; setTimeout(function () { admResetArmed = false; b.textContent = 'Restore original data'; }, 4000); return; }
    store.set('mpk_locs', null); store.set('mpk_cats', null); store.set('mpk_dirty', false); admBack(); location.reload();
  });

  /* QR code: penerangan ringkas ikut jenis */
  $$('input[name="qrMode"]').forEach(function (r) {
    r.addEventListener('change', function () {
      $('#qrHint').textContent = qrMode() === 'at' ? 'Print and stick this on the wall here. Anyone who scans it knows they are here.' : 'For brochures or sharing. The map opens at this place.';
    });
  });

  /* Sesi admin kekal (walaupun halaman dimuat semula) sehingga admin menekan Kunci atau menutup tab. */
  function ss(k, v) { try { if (v === null) sessionStorage.removeItem(k); else if (v === undefined) return sessionStorage.getItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* abaikan */ } return null; }
  function admUnlock() {
    adminOn = true; document.body.classList.add('is-admin');
    $('#admLock').hidden = true; $('#admOn').hidden = false; $('#navAdmin').hidden = false;
    renderAdmList(); paintDirty(); ss('mpk_admin', '1');
    toast('Admin mode is on. Pins are locked.');
  }
  function openAdmin(sub) {
    if (!adminOn) return;
    closeScan();
    $('#adminWin').hidden = false; document.body.classList.add('adm-open'); aDefault();
    map.invalidateSize({ animate: false });
    var b = $('.subtabs[data-for="admin"] .sub[data-sub="' + sub + '"]'); if (b) b.click();
    aDefault(); map.invalidateSize({ animate: false });   /* ukur semula selepas susun atur muktamad */
    if (sub === 'kodqr') renderQr(); else if (sub === 'lokasi') { if (admCurId) adminFocus(admCurId); else renderAdmList(); }
  }
  $('#admOpen').addEventListener('click', function () {
    if ($('#admPin').value === PIN) admUnlock();
    else { $('#admMsg').textContent = 'Wrong PIN.'; $('#admMsg').className = 'msg bad'; }
  });

  /* tetingkap admin boleh diseret naik atau turun supaya peta sentiasa boleh dilihat */
  var aw = $('#adminWin'), ahd = $('#ahd'), aDrag = false, aMoved = false, aY = 0, aStart = 0;
  function aMin() { return ahd.offsetHeight; }
  function aSet(h) { aw.style.height = Math.max(aMin(), Math.min(Math.round($('#app').clientHeight * 0.85), h)) + 'px'; fitMap(); }
  /* peta berhenti di atas alat admin, jadi tengah peta sentiasa kelihatan */
  function fitMap() {
    var wrap = $('.map-wrap');
    if (!adminShown()) { wrap.style.marginBottom = ''; return; }
    /* letak alat admin di atas menu bawah, supaya tab masih boleh ditekan */
    var app = $('#app').getBoundingClientRect(), nav = $('.tabs').getBoundingClientRect();
    aw.style.bottom = (nav.top > app.top + app.height / 2 ? Math.round(app.bottom - nav.top) : 0) + 'px';
    var covered = $('.app').getBoundingClientRect().bottom - aw.getBoundingClientRect().top;
    wrap.style.marginBottom = Math.max(0, Math.min(Math.round(covered), Math.round($('.app').clientHeight * 0.7))) + 'px';
  }
  function aDefault() { aSet(Math.round($('#app').clientHeight * 0.5)); }
  ahd.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    aDrag = true; aMoved = false; aY = e.clientY; aStart = aw.offsetHeight;
    try { ahd.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
  });
  ahd.addEventListener('pointermove', function (e) {
    if (!aDrag) return; var dy = e.clientY - aY; if (Math.abs(dy) > 4) aMoved = true; aSet(aStart - dy);
  });
  function aEnd() { if (!aDrag) return; aDrag = false; if (!aMoved) { if (aw.offsetHeight <= aMin() + 4) aDefault(); else aSet(0); } map.invalidateSize(); }
  ahd.addEventListener('pointerup', aEnd); ahd.addEventListener('pointercancel', aEnd);
  window.addEventListener('resize', function () { if (adminShown()) fitMap(); });
  function adminShown() { return !$('#adminWin').hidden; }
  function closeAdmin() {
    if (!adminShown()) return;
    revertPin(); setMoving(false);
    if (admCurId) closeEdit();
    $('#adminWin').hidden = true; document.body.classList.remove('adm-open'); fitMap();
    map.invalidateSize(); setSheet(true, false);
  }
  $('#toAdmin').addEventListener('pointerdown', function (e) { e.stopPropagation(); });
  $('#toAdmin').addEventListener('keydown', function (e) { e.stopPropagation(); });
  $('#toAdmin').addEventListener('click', function (e) { e.stopPropagation(); openAdmin('lokasi'); });
  $('#admClose').addEventListener('click', closeAdmin);
  $('#admOpenWin').addEventListener('click', function () { openAdmin('lokasi'); });
  function admBack() { ss('mpk_admin_back', '1'); }
  $$('.admLockBtn').forEach(function (b) { b.addEventListener('click', function () { ss('mpk_admin', null); location.reload(); }); });

  /* ---------- imbas kod QR (kamera): tetingkap kecil, peta kekal kelihatan, boleh diseret ---------- */
  var scanStream = null, scanTimer = null, scanCv = document.createElement('canvas'), scanCx = scanCv.getContext('2d', { willReadFrequently: true });
  var scanWin = $('#scanWin'), scanVid = $('#scanVid');
  function scanSay(t, ok) { $('#scanMsg').textContent = t; $('#scanMsg').classList.toggle('ok', !!ok); }
  function stopScan() {
    clearTimeout(scanTimer);
    if (scanStream) { scanStream.getTracks().forEach(function (t) { t.stop(); }); scanStream = null; }
    scanVid.srcObject = null;
  }
  function closeScan() { stopScan(); scanWin.hidden = true; }
  function scanFound(text) {
    var m = String(text).match(/#((?:at|loc)=[A-Za-z0-9_&=-]+)/);
    if (!m) { scanSay('Not a MyPolyKKMap code.'); return false; }
    stopScan(); scanSay('Success! Opening the map...', true);
    setTimeout(function () {
      closeScan();
      if (document.body.getAttribute('data-tab') === 'imbas') showTab('peta');
      if (location.hash === '#' + m[1]) applyHash(); else location.hash = m[1];
    }, 700);
    return true;
  }
  function scanTick() {
    if (!scanStream) return;
    if (scanVid.readyState === scanVid.HAVE_ENOUGH_DATA && scanVid.videoWidth) {
      var sc = Math.min(1, 480 / scanVid.videoWidth), w = Math.round(scanVid.videoWidth * sc), h = Math.round(scanVid.videoHeight * sc);
      scanCv.width = w; scanCv.height = h; scanCx.drawImage(scanVid, 0, 0, w, h);
      var r = window.jsQR && jsQR(scanCx.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' });
      if (r && r.data && scanFound(r.data)) return;
    }
    scanTimer = setTimeout(scanTick, 150);
  }
  function startScan(asked) {
    scanWin.hidden = false; scanSay('Point the camera at the QR code.');
    var again = function () { if (document.body.getAttribute('data-tab') === 'imbas') startScan(true); };
    var cam = perms.camera && perms.camera.state;
    if (asked !== true && (cam === 'prompt' || cam === 'denied')) { scanSay('Camera permission needed.'); askPermission('camera', cam === 'denied', again); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.jsQR) { scanSay('Camera not available. Use your phone\'s normal camera.'); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }).then(function (s) {
      if (document.body.getAttribute('data-tab') !== 'imbas') { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      scanStream = s; scanVid.srcObject = s; scanVid.play(); scanTick();
    }).catch(function (err) {
      scanSay('Camera blocked. Allow the camera, or use your phone\'s normal camera.');
      if (err && err.name === 'NotAllowedError' && document.body.getAttribute('data-tab') === 'imbas') askPermission('camera', true, again);
    });
  }

  /* ---------- putar peta 360 darjah: dua jari, Shift + roda tetikus, atau butang ---------- */
  function turn(d) { map.setBearing(map.getBearing() + d, { animate: true, duration: 0.25 }); }
  $('#rotL').addEventListener('click', function () { turn(-15); });
  $('#rotR').addEventListener('click', function () { turn(15); });
  $('#btnNorth').addEventListener('click', function () { map.resetNorth(); });
  map.on('rotate', function () { $('#btnNorth svg').style.transform = 'rotate(' + (-map.getBearing()) + 'deg)'; });
  if ('ontouchstart' in window && !store.get('mpk_hint_rot', false)) {
    store.set('mpk_hint_rot', true); setTimeout(function () { toast('Rotate the map with two fingers.'); }, 1500);
  }

  /* ---------- paparan 360 dalam aplikasi (Google Street View Embed), tetingkap boleh diseret ---------- */
  function svKey() { return store.get('mpk_svkey', '') || window.MPK_STREETVIEW_KEY || ''; }
  var svWin = $('#svWin');
  (function () {
    var hd = $('#svHd'), drag = false, moved = false, y0 = 0, h0 = 0;
    function min() { return hd.offsetHeight; }
    function set(h) { svWin.style.height = Math.max(min(), Math.min(Math.round($('.app').clientHeight * 0.85), h)) + 'px'; }
    window.svOpenSize = function () { set(Math.round($('.app').clientHeight * 0.55)); };
    hd.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      drag = true; moved = false; y0 = e.clientY; h0 = svWin.offsetHeight;
      try { hd.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    });
    hd.addEventListener('pointermove', function (e) { if (!drag) return; var dy = e.clientY - y0; if (Math.abs(dy) > 4) moved = true; set(h0 - dy); });
    function end() { if (!drag) return; drag = false; if (!moved) { if (svWin.offsetHeight <= min() + 4) window.svOpenSize(); else set(0); } }
    hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
  })();
  function openStreet(l) {
    var key = svKey();
    if (!key) { window.open('https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + l.lat + ',' + l.lng, '_blank', 'noopener'); return; }
    $('#svTitle').textContent = '360° · ' + l.name;
    $('#svFrame').src = 'https://www.google.com/maps/embed/v1/streetview?key=' + encodeURIComponent(key) + '&location=' + l.lat + ',' + l.lng + '&radius=100&fov=90';
    svWin.hidden = false; window.svOpenSize();
  }
  function closeStreet() { svWin.hidden = true; $('#svFrame').src = 'about:blank'; }
  $('#svClose').addEventListener('click', closeStreet);
  $('#svKey').value = store.get('mpk_svkey', '');
  $('#svKey').addEventListener('change', function () { store.set('mpk_svkey', $('#svKey').value.trim()); store.set('mpk_dirty', true); paintDirty(); toast('\u2713 Saved'); });

  /* ---------- kad pasang (PWA) ---------- */
  var deferred = null, standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  var iOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function showInstall(txt) {
    if (standalone || store.get('mpk_noinstall', false)) return;
    if (txt) $('#installTxt').textContent = txt;
    $('#installCard').hidden = false;
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstall(); });
  if (iOS && /^https?:/.test(location.protocol)) { showInstall('Tap Share, then Add to Home Screen.'); $('#btnInstall').hidden = true; }
  $('#btnInstall').addEventListener('click', function () {
    if (!deferred) { toast('Open the browser menu, then choose Install app.'); return; }
    deferred.prompt(); deferred.userChoice.then(function () { deferred = null; $('#installCard').hidden = true; });
  });
  $('#btnInstall2').addEventListener('click', function () {
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; $('#installCard').hidden = true; }); }
    else if (standalone) toast('The app is already installed.');
    else if (iOS) toast('Tap Share, then Add to Home Screen.');
    else toast('Open the browser menu, then choose Install app.');
  });
  $('#btnInstallLater').addEventListener('click', function () { store.set('mpk_noinstall', true); $('#installCard').hidden = true; });
  window.addEventListener('offline', function () { toast('You are offline. The map and routes need internet.'); });



  /* ---------- helaian senarai lokasi: seret naik atau turun, permulaan sentiasa tertutup ---------- */
  var panelEl = $('.panel'), grab = $('#grab'), sheetOpen = false, sDrag = false, sMoved = false, sY = 0, sH = 0;
  function sheetMin() { return grab.offsetHeight + (parseFloat(getComputedStyle(panelEl).paddingBottom) || 0); }
  function sheetMax() { return Math.round($('.app').clientHeight * 0.6); }
  function setSheet(open, animate) {
    sheetOpen = open;
    panelEl.style.transition = animate === false ? 'none' : 'height .22s ease';
    panelEl.style.height = (open ? sheetMax() : sheetMin()) + 'px';
    panelEl.style.overflowY = open ? 'auto' : 'hidden';
    grab.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  panelEl.addEventListener('transitionend', function () { map.invalidateSize(); });
  grab.addEventListener('pointerdown', function (e) {
    sDrag = true; sMoved = false; sY = e.clientY; sH = panelEl.offsetHeight; panelEl.style.transition = 'none';
    try { grab.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
  });
  grab.addEventListener('pointermove', function (e) {
    if (!sDrag) return;
    var dy = e.clientY - sY; if (Math.abs(dy) > 4) sMoved = true;
    panelEl.style.height = Math.max(sheetMin(), Math.min(sheetMax(), sH - dy)) + 'px';
  });
  function endSheetDrag(e) {
    if (!sDrag) return; sDrag = false;
    if (!sMoved) { setSheet(!sheetOpen); return; }
    var dy = e.clientY - sY, mid = (sheetMin() + sheetMax()) / 2;
    setSheet(Math.abs(dy) > 30 ? dy < 0 : panelEl.offsetHeight > mid);
  }
  grab.addEventListener('pointerup', endSheetDrag);
  grab.addEventListener('pointercancel', endSheetDrag);
  grab.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSheet(!sheetOpen); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSheet(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setSheet(false); }
  });
  window.addEventListener('resize', function () { if (document.body.getAttribute('data-tab') === 'peta') setSheet(sheetOpen, false); });
  window.addEventListener('load', function () { setSheet(sheetOpen, false); map.invalidateSize(); });
  setSheet(false, false);

  /* ---------- mula ---------- */
  renderChips(); renderList(); renderFromSelect(); renderQr(); renderTests();
  applyHash();

  /* pulihkan sesi admin selepas semua bahagian di atas sedia */
  if (ss('mpk_admin') === '1') {
    admUnlock();
    if (ss('mpk_admin_back') === '1') { ss('mpk_admin_back', null); openAdmin('lokasi'); }
  }
})();
