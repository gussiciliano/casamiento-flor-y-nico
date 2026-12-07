/* Florencia & Nicolás — interacciones de la web */
(function () {
  'use strict';

  var reduceMotion = false;
  try { reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  /* ---------- Cuenta regresiva ---------- */
  // Fecha del casamiento (hora de Argentina, UTC-3)
  var WEDDING = new Date('2027-01-29T11:00:00-03:00');
  var cd = {
    dias: document.querySelector('[data-cd="dias"]'),
    horas: document.querySelector('[data-cd="horas"]'),
    min: document.querySelector('[data-cd="min"]'),
    seg: document.querySelector('[data-cd="seg"]'),
    frase: document.querySelector('[data-cd="frase"]')
  };
  function pad(n) { return String(n).padStart(2, '0'); }
  function tick() {
    var diff = WEDDING.getTime() - Date.now();
    var done = diff <= 0;
    var restante = Math.max(0, diff);
    var dias = Math.floor(restante / 86400000);
    var horas = Math.floor((restante % 86400000) / 3600000);
    var min = Math.floor((restante % 3600000) / 60000);
    var seg = Math.floor((restante % 60000) / 1000);
    if (cd.dias) cd.dias.textContent = String(dias);
    if (cd.horas) cd.horas.textContent = pad(horas);
    if (cd.min) cd.min.textContent = pad(min);
    if (cd.seg) cd.seg.textContent = pad(seg);
    if (cd.frase) {
      cd.frase.textContent = done
        ? '¡ya nos casamos!'
        : (dias < 1 ? '¡falta nada!'
          : (dias < 30 ? 'ya casi, ¡preparate!' : 'y contando…'));
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Rosa que se abre al entrar en cada sección ---------- */
  var sections = document.querySelectorAll('.sec');
  if ('IntersectionObserver' in window) {
    sections.forEach(function (el) { el.classList.add('pre'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.remove('pre');
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    sections.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Fotos que se dan vuelta ---------- */
  document.querySelectorAll('[data-flip]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var inner = btn.querySelector('.flip-inner');
      var on = inner.classList.toggle('flipped');
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });

  /* ---------- Copiar datos bancarios ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var status = btn.querySelector('.copy-status');
      function done() {
        document.querySelectorAll('.copy-status').forEach(function (s) { s.textContent = 'Copiar'; });
        if (status) status.textContent = '¡Copiado!';
        clearTimeout(btn._t);
        btn._t = setTimeout(function () { if (status) status.textContent = 'Copiar'; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta); done();
      }
    });
  });

  /* ---------- Juego: 5 rosas escondidas ---------- */
  var found = [0, 0, 0, 0, 0];
  var dots = document.querySelectorAll('[data-rose-dot]');
  var msg = document.querySelector('[data-secret-msg]');
  var label = document.querySelector('[data-rose-label]');
  var openBtn = document.querySelector('[data-open-surprise]');
  var modal = document.querySelector('[data-surprise]');
  var lastFocus = null;

  function countFound() { return found.filter(Boolean).length; }
  function updateCounter() {
    var n = countFound();
    dots.forEach(function (d, i) { d.classList.toggle('on', !!found[i]); });
    if (label) label.setAttribute('aria-label', n + ' de 5 rosas encontradas');
    if (msg) {
      msg.textContent = n === 5
        ? '¡Encontraste los 5 detalles! Desbloqueaste el pack de stickers.'
        : (n === 0 ? 'Hay 5 detalles escondidos en la web. ¿Los encontrás?' : 'Llevás ' + n + ' de 5 detalles. ¡Seguí buscando!');
    }
    if (openBtn) openBtn.hidden = n !== 5;
  }

  document.querySelectorAll('[data-rose]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var i = Number(btn.getAttribute('data-rose'));
      if (found[i]) return;
      var n = countFound() + 1;
      found[i] = n;
      btn.classList.add('found');
      btn.setAttribute('aria-label', 'Rosa encontrada');
      var txt = btn.querySelector('.hr-txt');
      if (txt) txt.textContent = n === 5 ? '¡5 de 5!' : n + ' de 5';
      updateCounter();
      if (n === 5) setTimeout(openSurprise, 1300);
    });
  });

  function openSurprise() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var card = modal.querySelector('.surprise-card');
    if (card) card.scrollTop = 0;
    var c = modal.querySelector('[data-close-surprise]');
    if (c) c.focus();
  }
  function closeSurprise() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (openBtn) openBtn.addEventListener('click', openSurprise);
  document.querySelectorAll('[data-close-surprise]').forEach(function (b) { b.addEventListener('click', closeSurprise); });
  if (modal) modal.addEventListener('click', function (e) { if (e.target === modal) closeSurprise(); });
  document.addEventListener('keydown', function (e) {
    if (!modal || modal.hidden) return;
    if (e.key === 'Escape') { closeSurprise(); return; }
    // mantener el foco dentro del modal mientras está abierto
    if (e.key === 'Tab') {
      var focusables = modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Carrusel de fotos (coverflow) ---------- */
  var region = document.querySelector('[data-carousel]');
  if (region) {
    var cards = Array.prototype.slice.call(region.querySelectorAll('[data-slide]'));
    var bars = Array.prototype.slice.call(region.querySelectorAll('[data-dot]'));
    var stage = region.querySelector('.cf-stage');
    var N = cards.length, idx = 0, paused = false, timer = null;

    function render() {
      cards.forEach(function (card, i) {
        var d = i - idx;
        if (d > N / 2) d -= N;
        if (d < -N / 2) d += N;
        var ad = Math.abs(d);
        card.style.width = 'clamp(230px, 30vw, 340px)';
        card.style.aspectRatio = '3 / 4';
        card.style.zIndex = String(10 - ad);
        card.style.opacity = String(ad > 2 ? 0 : (ad === 2 ? 0.45 : (ad === 1 ? 0.85 : 1)));
        card.style.filter = ad === 0 ? 'none' : 'saturate(0.8) brightness(0.92)';
        card.style.boxShadow = ad === 0 ? '0 30px 60px rgba(46,58,44,0.28)' : '0 14px 30px rgba(46,58,44,0.16)';
        card.style.pointerEvents = ad > 2 ? 'none' : 'auto';
        card.style.transform = 'translate(-50%, -50%) translateX(' + (d * 62) + '%) scale(' + (1 - ad * 0.17) + ') rotateY(' + (-d * 18) + 'deg)';
        card.classList.toggle('active', ad === 0);
        card.tabIndex = ad <= 1 ? 0 : -1;
        if (ad === 0) card.setAttribute('aria-current', 'true'); else card.removeAttribute('aria-current');
      });
      bars.forEach(function (b, i) {
        var bar = b.querySelector('.cf-bar');
        bar.className = 'cf-bar';
        void bar.offsetWidth; // reinicia la animación
        if (i < idx) bar.classList.add('done');
        if (i === idx) { bar.classList.add('run'); if (paused) bar.classList.add('paused'); }
        if (i === idx) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    function go(i) { idx = ((i % N) + N) % N; render(); restart(); }
    function restart() {
      clearInterval(timer);
      if (reduceMotion) return;
      timer = setInterval(function () { if (!paused) { idx = (idx + 1) % N; render(); } }, 5000);
    }
    function setPaused(p) {
      paused = p;
      var run = region.querySelector('.cf-bar.run');
      if (run) run.classList.toggle('paused', p);
    }

    cards.forEach(function (c, i) { c.addEventListener('click', function () { if (i !== idx) go(i); }); });
    bars.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    region.querySelector('[data-car-prev]').addEventListener('click', function () { go(idx - 1); });
    region.querySelector('[data-car-next]').addEventListener('click', function () { go(idx + 1); });
    region.addEventListener('mouseenter', function () { setPaused(true); });
    region.addEventListener('mouseleave', function () { setPaused(false); });
    region.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    });
    var startX = null;
    stage.addEventListener('pointerdown', function (e) { startX = e.clientX; });
    stage.addEventListener('pointerup', function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX; startX = null;
      if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    });

    render();
    restart();
  }

  /* ---------- Música ---------- */
  var audio = document.querySelector('[data-audio]');
  var musicBtn = document.querySelector('[data-music]');
  if (audio && musicBtn) {
    var VOLUME = 0.38;
    var fadeTimer = null;
    var wantPlay = false;

    function setPlaying(on) {
      musicBtn.classList.toggle('playing', on);
      musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      var label = on ? 'Pausar música' : 'Poner música';
      musicBtn.setAttribute('aria-label', label);
      musicBtn.title = label;
    }

    function fadeTo(target, after) {
      clearInterval(fadeTimer);
      var start = audio.volume;
      var steps = 18;
      var i = 0;
      fadeTimer = setInterval(function () {
        i++;
        try { audio.volume = start + (target - start) * (i / steps); } catch (e) {}
        if (i >= steps) {
          clearInterval(fadeTimer);
          try { audio.volume = target; } catch (e) {}
          if (after) after();
        }
      }, 45);
    }

    musicBtn.addEventListener('click', function () {
      musicBtn.classList.remove('hint');
      if (!wantPlay) {
        wantPlay = true;
        try { audio.volume = 0; } catch (e) {}
        var p = audio.play();
        if (p && p.then) {
          p.then(function () {
            setPlaying(true);
            fadeTo(VOLUME);
          }, function () {
            wantPlay = false;
            setPlaying(false);
          });
        } else {
          setPlaying(true);
          fadeTo(VOLUME);
        }
      } else {
        wantPlay = false;
        setPlaying(false);
        fadeTo(0, function () { audio.pause(); });
      }
    });

    // si el audio se pausa o reanuda desde los controles del sistema
    audio.addEventListener('pause', function () {
      if (wantPlay) { wantPlay = false; setPlaying(false); }
    });
    audio.addEventListener('play', function () {
      if (!wantPlay) {
        wantPlay = true;
        setPlaying(true);
        try { audio.volume = VOLUME; } catch (e) {}
      }
    });

    // si el archivo no está o el navegador no puede reproducirlo, no mostramos el botón
    audio.addEventListener('error', function () { musicBtn.hidden = true; });
  }

  /* Mural de mensajes (Google Forms + Google Sheets) */
  var messageBoard = document.querySelector('[data-message-board]');
  if (messageBoard) {
    var sheetUrl = 'https://docs.google.com/spreadsheets/d/1_bZoa6idOl78Y3XmOxZ6JaXcpP4IBuXYV5OE9Lj6meQ/gviz/tq?tqx=out:csv';
    var messageList = messageBoard.querySelector('[data-message-list]');
    var messageStatus = messageBoard.querySelector('[data-message-status]');
    var refreshMessages = messageBoard.querySelector('[data-message-refresh]');
    var pagination = messageBoard.querySelector('[data-message-pagination]');
    var previousPage = messageBoard.querySelector('[data-message-prev]');
    var nextPage = messageBoard.querySelector('[data-message-next]');
    var pageLabel = messageBoard.querySelector('[data-message-page]');
    var pageSize = 6, currentPage = 1, messages = [];

    function parseCsv(csv) {
      var rows = [], row = [], field = '', quoted = false, closedQuote = false;
      for (var i = 0; i < csv.length; i++) {
        var char = csv[i];
        if (quoted) {
          if (char === '"' && csv[i + 1] === '"') { field += '"'; i++; }
          else if (char === '"') { quoted = false; closedQuote = true; }
          else field += char;
        } else if (char === '"' && !field && !closedQuote) {
          quoted = true;
        } else if (char === ',' || char === '\n' || char === '\r') {
          row.push(field); field = ''; closedQuote = false;
          if (char !== ',') {
            rows.push(row); row = [];
            if (char === '\r' && csv[i + 1] === '\n') i++;
          }
        } else {
          if (closedQuote || char === '"') throw new Error('CSV con comillas inválidas');
          field += char;
        }
      }
      if (quoted) throw new Error('CSV con comillas sin cerrar');
      if (field || row.length || closedQuote) { row.push(field); rows.push(row); }
      return rows;
    }

    function thumbnailUrl(url) {
      var filePath = url.pathname.match(/^\/file\/d\/([A-Za-z0-9_-]+)(?:\/|$)/);
      var id = filePath ? filePath[1] : url.searchParams.get('id');
      if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) return null;
      var thumbnail = new URL('https://drive.google.com/thumbnail');
      thumbnail.searchParams.set('id', id);
      thumbnail.searchParams.set('sz', 'w400');
      var resourceKey = url.searchParams.get('resourcekey');
      if (resourceKey) thumbnail.searchParams.set('resourcekey', resourceKey);
      return thumbnail.href;
    }

    function addPhotos(card, value) {
      if (!value || !value.trim()) return;
      var urls = value.split(',');
      var unavailable = false;
      urls.forEach(function (item) {
        var raw = (item || '').trim();
        if (!raw) return;
        var url;
        try { url = new URL(raw); }
        catch (error) { unavailable = true; return; }
        if (url.protocol !== 'https:' || (url.hostname !== 'drive.google.com' && url.hostname !== 'docs.google.com')) {
          unavailable = true;
          return;
        }
        var photo = document.createElement('span');
        photo.className = 'msg-photo';
        var preview = thumbnailUrl(url);
        var note = document.createElement('span');
        note.className = 'msg-photo-note';
        note.textContent = 'Vista previa no disponible.';
        if (preview) {
          var image = document.createElement('img');
          image.alt = 'Foto compartida para Florencia y Nicolás';
          image.loading = 'lazy';
          image.addEventListener('error', function () {
            image.hidden = true;
            photo.replaceChildren(note);
          });
          image.src = preview;
          photo.appendChild(image);
        } else {
          photo.appendChild(note);
        }
        card.appendChild(photo);
      });
      if (unavailable) {
        var note = document.createElement('p');
        note.className = 'msg-photo-note';
        note.textContent = 'No pudimos mostrar una foto adjunta.';
        card.appendChild(note);
      }
    }

    function drawMessagePage() {
      var totalPages = Math.ceil(messages.length / pageSize);
      currentPage = Math.min(currentPage, Math.max(totalPages, 1));
      var fragment = document.createDocumentFragment();
      messages.slice((currentPage - 1) * pageSize, currentPage * pageSize).forEach(function (message) {
        var card = document.createElement('article');
        card.className = 'msg-card';
        var name = document.createElement('p');
        name.className = 'msg-name';
        name.textContent = message.name;
        card.appendChild(name);
        if (message.text) {
          var body = document.createElement('p');
          body.className = 'msg-text';
          body.textContent = message.text;
          card.appendChild(body);
        }
        addPhotos(card, message.photo);
        fragment.appendChild(card);
      });
      messageList.replaceChildren(fragment);
      pagination.hidden = totalPages <= 1;
      previousPage.disabled = currentPage === 1;
      nextPage.disabled = currentPage >= totalPages;
      pageLabel.textContent = totalPages ? ('Página ' + currentPage + ' de ' + totalPages) : '';
    }

    function findHeader(headers, exact, fallback) {
      var i = headers.indexOf(exact);
      if (i >= 0) return i;
      for (var j = 0; j < headers.length; j++) {
        var h = (headers[j] || '').toLowerCase();
        if (h.indexOf(fallback) >= 0) return j;
      }
      return -1;
    }

    function renderMessages(csv) {
      var rows = parseCsv(csv.replace(/^\uFEFF/, ''));
      var headers = rows.shift() || [];
      var nameIndex = findHeader(headers, 'Tu nombre', 'nombre');
      var textIndex = findHeader(headers, 'Tu mensaje para Florencia y Nicolás', 'mensaje');
      var photoIndex = findHeader(headers, 'Si queres, subí una foto', 'foto');
      if (nameIndex < 0 || textIndex < 0) throw new Error('Faltan columnas en la planilla de mensajes');
      messages = rows.reverse().map(function (row) {
        return {
          name: (row[nameIndex] || '').trim() || 'Alguien que los quiere',
          text: (row[textIndex] || '').trim(),
          photo: photoIndex >= 0 ? (row[photoIndex] || '') : ''
        };
      }).filter(function (message) { return message.text || (message.photo && message.photo.trim()); });
      drawMessagePage();
      messageStatus.textContent = messages.length ? '' : 'Todavía no hay mensajes. ¡Dejá el primero!';
    }

    function loadMessages() {
      if (refreshMessages.disabled) return;
      refreshMessages.disabled = true;
      messageStatus.textContent = 'Cargando mensajes…';
      fetch(sheetUrl, { cache: 'no-store', credentials: 'omit' })
        .then(function (response) {
          if (!response.ok) throw new Error('No se pudo acceder a la planilla de mensajes');
          var ct = (response.headers.get('content-type') || '').toLowerCase();
          if (ct && ct.indexOf('text/html') >= 0) throw new Error('La planilla no está publicada como CSV');
          return response.text();
        })
        .then(renderMessages)
        .catch(function (error) {
          console.error('Error al cargar los mensajes:', error);
          messageStatus.textContent = 'No pudimos cargar los mensajes. Probá actualizar en unos minutos.';
        })
        .finally(function () { refreshMessages.disabled = false; });
    }

    refreshMessages.addEventListener('click', loadMessages);
    previousPage.addEventListener('click', function () {
      if (currentPage > 1) { currentPage--; drawMessagePage(); }
    });
    nextPage.addEventListener('click', function () {
      if (currentPage < Math.ceil(messages.length / pageSize)) { currentPage++; drawMessagePage(); }
    });
    function refreshVisibleMessages() {
      if (!document.hidden) loadMessages();
    }
    window.addEventListener('focus', refreshVisibleMessages);
    document.addEventListener('visibilitychange', refreshVisibleMessages);
    loadMessages();
    setInterval(refreshVisibleMessages, 30000);
  }

  /* Modal sorpresa de anillos */
  var ringsBtn = document.querySelector('[data-rings-btn]');
  var ringsModal = document.querySelector('[data-rings-modal]');
  var ringsClose = document.querySelector('[data-close-rings]');
  var ringsLastFocus = null;
  function openRingsModal() {
    if (!ringsModal) return;
    ringsLastFocus = document.activeElement;
    ringsModal.hidden = false;
    document.body.style.overflow = 'hidden';
    if (ringsClose) ringsClose.focus();
  }
  function closeRingsModal() {
    if (!ringsModal) return;
    ringsModal.hidden = true;
    // only restore scroll if the other surprise modal isn't open
    var surprise = document.querySelector('[data-surprise]');
    if (!surprise || surprise.hidden) document.body.style.overflow = '';
    if (ringsLastFocus && ringsLastFocus.focus) ringsLastFocus.focus();
  }
  if (ringsBtn) ringsBtn.addEventListener('click', openRingsModal);
  if (ringsClose) ringsClose.addEventListener('click', closeRingsModal);
  if (ringsModal) ringsModal.addEventListener('click', function (e) { if (e.target === ringsModal) closeRingsModal(); });
  document.addEventListener('keydown', function (e) {
    if (!ringsModal || ringsModal.hidden) return;
    if (e.key === 'Escape') closeRingsModal();
  });
})();
