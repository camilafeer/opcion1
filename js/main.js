/* ==========================================================================
   Regenerative Lab — Opción 1
   Cursor personalizado, navegación, modal de proyectos, índice de tecnología
   y visor 3D (Meta Quest 3 → Meta Ray-Ban) con Three.js
   ========================================================================== */
(function(){
  'use strict';
  var fine = window.matchMedia('(pointer: fine)').matches;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v,a,b){ return Math.min(b,Math.max(a,v)); }
  var currentLang = localStorage.getItem('regenlab-lang') === 'en' ? 'en' : 'es';
  var langListeners = [];

  /* ================= CURSOR ================= */
  var cursorDot, cursorRing, cursorLabel;
  if(fine && !reduced){
    cursorDot = document.getElementById('cursorDot');
    cursorRing = document.getElementById('cursorRing');
    cursorLabel = document.getElementById('cursorLabel');
    document.body.classList.add('has-cursor');
    var mx = innerWidth/2, my = innerHeight/2, rx = mx, ry = my;
    window.addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; });
    (function raf(){
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cursorDot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      cursorRing.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(raf);
    })();
    function bindCursorTargets(){
      document.querySelectorAll('a, button, .archive-item, .tech-row, [role="button"]').forEach(function(el){
        if(el.__cursorBound) return;
        el.__cursorBound = true;
        el.addEventListener('mouseenter', function(){
          cursorRing.classList.add('active');
          var label = el.getAttribute('data-cursor') || (el.classList.contains('archive-item') ? 'Ver' : '');
          if(label){ cursorLabel.textContent = label; cursorRing.classList.add('has-label'); }
        });
        el.addEventListener('mouseleave', function(){
          cursorRing.classList.remove('active','has-label');
          cursorLabel.textContent = '';
        });
      });
    }
    bindCursorTargets();
  }

  /* ================= NAV: header + fullscreen menu con preview ================= */
  var nav = document.getElementById('siteNav');
  var menuBtn = document.getElementById('menuBtn');
  var menuClose = document.getElementById('menuClose');
  var fullmenu = document.getElementById('fullmenu');

  function openMenu(){
    fullmenu.classList.add('open');
    fullmenu.setAttribute('aria-hidden','false');
    menuBtn.setAttribute('aria-expanded','true');
    nav.classList.add('menu-open');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu(){
    fullmenu.classList.remove('open');
    fullmenu.setAttribute('aria-hidden','true');
    menuBtn.setAttribute('aria-expanded','false');
    nav.classList.remove('menu-open');
    document.body.style.overflow = '';
  }
  menuBtn.addEventListener('click', function(){
    fullmenu.classList.contains('open') ? closeMenu() : openMenu();
  });
  menuClose.addEventListener('click', closeMenu);
  fullmenu.querySelectorAll('.fullmenu-links a').forEach(function(a){
    a.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && fullmenu.classList.contains('open')) closeMenu(); });

  window.addEventListener('scroll', function(){
    nav.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive:true });

  /* ================= IDIOMA: ES / EN para toda la página ================= */
  (function initLang(){
    var langBtn = document.getElementById('langBtn');
    if(!langBtn) return;

    /* elementos de texto: capturan su HTML original en español antes de aplicar cualquier idioma */
    var textEls = document.querySelectorAll('[data-en]');
    textEls.forEach(function(el){ el.dataset.es = el.innerHTML; });

    /* atributos: aria-label, alt y data-cursor tienen su propio par -en en el HTML */
    var ariaEls = document.querySelectorAll('[data-aria-en]');
    ariaEls.forEach(function(el){ el.dataset.ariaEs = el.getAttribute('aria-label') || ''; });
    var altEls = document.querySelectorAll('[data-alt-en]');
    altEls.forEach(function(el){ el.dataset.altEs = el.getAttribute('alt') || ''; });
    var cursorEls = document.querySelectorAll('[data-cursor-en]');
    cursorEls.forEach(function(el){ el.dataset.cursorEs = el.getAttribute('data-cursor') || ''; });

    var pageTitle = document.getElementById('pageTitle');
    var titleEs = pageTitle ? pageTitle.textContent : document.title;
    var pageDesc = document.getElementById('pageDesc');
    var descEs = pageDesc ? pageDesc.getAttribute('content') : '';

    function apply(lang){
      document.documentElement.lang = lang;
      textEls.forEach(function(el){ el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.es; });
      ariaEls.forEach(function(el){ el.setAttribute('aria-label', lang === 'en' ? el.dataset.ariaEn : el.dataset.ariaEs); });
      altEls.forEach(function(el){ el.setAttribute('alt', lang === 'en' ? el.dataset.altEn : el.dataset.altEs); });
      cursorEls.forEach(function(el){ el.setAttribute('data-cursor', lang === 'en' ? el.dataset.cursorEn : el.dataset.cursorEs); });
      if(pageTitle){ document.title = lang === 'en' ? pageTitle.dataset.en : titleEs; }
      if(pageDesc){ pageDesc.setAttribute('content', lang === 'en' ? pageDesc.dataset.en : descEs); }
      langBtn.textContent = lang === 'es' ? 'EN' : 'ES';
      langBtn.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
      localStorage.setItem('regenlab-lang', lang);
      currentLang = lang;
      langListeners.forEach(function(fn){ fn(lang); });
    }
    langBtn.addEventListener('click', function(){ apply(currentLang === 'es' ? 'en' : 'es'); });
    apply(currentLang);
  })();

  /* ================= HERO: entrada escalonada ================= */
  var hero = document.querySelector('.hero');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ hero.classList.add('loaded'); }); });

  /* ================= MANIFIESTO: palabra que cicla con el scroll ================= */
  (function initManifesto(){
    var section = document.querySelector('.manifesto');
    var wordEl = document.getElementById('manifestoWord');
    if(!section || !wordEl || reduced) return;
    var words = {
      es: ['regenerar','reconectar','reimaginar','reconstruir'],
      en: ['regenerate','reconnect','reimagine','rebuild']
    };
    var idx = 0;
    var current = wordEl.querySelector('span');
    current.textContent = words[currentLang][idx];

    function setWord(newIdx){
      if(newIdx === idx) return;
      idx = newIdx;
      var outEl = current;
      outEl.classList.remove('in'); outEl.classList.add('out');
      var span = document.createElement('span');
      span.className = 'in';
      span.textContent = words[currentLang][idx];
      wordEl.appendChild(span);
      current = span;
      setTimeout(function(){ if(outEl.parentNode) outEl.parentNode.removeChild(outEl); }, 400);
    }
    langListeners.push(function(lang){ current.textContent = words[lang][idx]; });

    function onScroll(){
      var r = section.getBoundingClientRect();
      var total = section.offsetHeight - window.innerHeight;
      if(total <= 0) return;
      var progress = clamp(-r.top / total, 0, 1);
      var count = words.es.length;
      var newIdx = Math.min(count - 1, Math.floor(progress * count));
      setWord(newIdx);
    }
    window.addEventListener('scroll', onScroll, { passive:true });
    onScroll();
  })();

  /* ================= ARCHIVO ================= */
  var entries = document.querySelectorAll('.archive-item');

  /* ================= CASE MODAL (ficha del specimen) ================= */
  var caseModal = document.getElementById('caseModal');
  var caseModalClose = document.getElementById('caseModalClose');
  var caseModalImg = document.getElementById('caseModalImg');
  var caseModalCat = document.getElementById('caseModalCat');
  var caseModalTitle = document.getElementById('caseModalTitle');
  var caseModalDesc = document.getElementById('caseModalDesc');
  var caseModalStatus = document.getElementById('caseModalStatus');
  var caseModalYear = document.getElementById('caseModalYear');
  var caseModalHardware = document.getElementById('caseModalHardware');
  var caseModalEngine = document.getElementById('caseModalEngine');
  var caseModalTags = document.getElementById('caseModalTags');
  var caseModalVideo = document.getElementById('caseModalVideo');
  var caseModalVideoUI = document.getElementById('caseModalVideoUI');
  var caseModalPlayBtn = document.getElementById('caseModalPlayBtn');
  var caseModalMuteBtn = document.getElementById('caseModalMuteBtn');
  var caseModalDur = document.getElementById('caseModalDur');
  var caseModalVisual = document.getElementById('caseModalVisual');
  var caseModalInner = caseModal.querySelector('.case-modal-inner');
  var lastFocusedEntry = null;

  /* marca las entradas que tienen video para distinguirlas en la grilla */
  entries.forEach(function(entry){
    if(entry.dataset.video){
      entry.classList.add('has-video');
      var badge = document.createElement('span');
      badge.className = 'archive-videobadge mono';
      badge.setAttribute('aria-hidden','true');
      badge.textContent = 'REC ' + (entry.dataset.duration || '');
      entry.appendChild(badge);
    }
  });

  /* carga el video de la entrada en el modal; si no hay, muestra la imagen */
  function loadCaseMedia(d){
    if(d.video){
      caseModalVisual.classList.add('is-video');
      if(d.poster) caseModalVideo.poster = d.poster; else caseModalVideo.removeAttribute('poster');
      caseModalVideo.src = d.video;
      caseModalVideo.muted = true;
      caseModalVideo.load();
      caseModalDur.textContent = d.duration || '';
      caseModalVideoUI.hidden = false;
      var play = caseModalVideo.play();
      if(play && play.catch) play.catch(function(){ /* autoplay bloqueado: queda en pausa */ });
      syncVideoUI();
    } else {
      caseModalVisual.classList.remove('is-video');
      caseModalVideoUI.hidden = true;
      caseModalVideo.pause();
      caseModalVideo.removeAttribute('src');
      caseModalVideo.load();
    }
  }
  function syncVideoUI(){
    caseModalVisual.classList.toggle('is-paused', caseModalVideo.paused);
    caseModalVisual.classList.toggle('is-muted', caseModalVideo.muted);
  }
  caseModalPlayBtn.addEventListener('click', function(){
    caseModalVideo.paused ? caseModalVideo.play() : caseModalVideo.pause();
  });
  caseModalMuteBtn.addEventListener('click', function(){
    caseModalVideo.muted = !caseModalVideo.muted;
    syncVideoUI();
  });
  caseModalVideo.addEventListener('play', syncVideoUI);
  caseModalVideo.addEventListener('pause', syncVideoUI);

  function fillCaseText(d){
    var en = currentLang === 'en';
    caseModalCat.textContent = (en && d.catEn) || d.cat;
    caseModalTitle.textContent = (en && d.titleEn) || d.title;
    caseModalDesc.textContent = (en && d.descEn) || d.desc;
    caseModalStatus.textContent = d.status === 'live'
      ? (en ? 'Available now' : 'Disponible ahora')
      : (en ? 'In development' : 'En desarrollo');
    caseModalYear.textContent = d.year;
    caseModalHardware.textContent = d.hardware;
    caseModalEngine.textContent = d.engine;
    caseModalTags.innerHTML = '';
    var tags = ((en && d.tagsEn) || d.tags).split(',');
    tags.forEach(function(t){
      var span = document.createElement('span');
      span.textContent = t;
      caseModalTags.appendChild(span);
    });
  }
  function openCase(entry){
    lastFocusedEntry = entry;
    var d = entry.dataset;
    caseModalImg.src = d.image || '';
    loadCaseMedia(d);
    fillCaseText(d);
    caseModalInner.scrollTop = 0;
    caseModal.classList.add('open');
    caseModal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    caseModalClose.focus();
  }
  langListeners.push(function(){
    if(caseModal.classList.contains('open') && lastFocusedEntry) fillCaseText(lastFocusedEntry.dataset);
  });
  function closeCase(){
    caseModal.classList.remove('open');
    caseModal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    caseModalVideo.pause();
    caseModalVideo.removeAttribute('src');
    caseModalVideo.load();
    if(lastFocusedEntry) lastFocusedEntry.focus();
  }
  entries.forEach(function(entry){
    entry.addEventListener('click', function(){ openCase(entry); });
    entry.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openCase(entry); }
    });
  });
  caseModalClose.addEventListener('click', closeCase);
  caseModal.addEventListener('click', function(e){ if(e.target === caseModal) closeCase(); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && caseModal.classList.contains('open')) closeCase();
    if(e.key === 'Tab' && caseModal.classList.contains('open')){
      var focusables = caseModal.querySelectorAll('a,button');
      if(!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length-1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });

  /* ================= TECNOLOGÍA: índice explorable ================= */
  (function initTech(){
    var rows = document.querySelectorAll('.tech-row');
    if(!rows.length) return;
    var tag = document.querySelector('.tech-detail-tag');
    var desc = document.getElementById('techDetailDesc');
    var data = {
      vr: { tag:'Virtual Reality', desc:'Entornos completamente sintéticos diseñados para la presencia total del cuerpo.', descEn:'Fully synthetic environments designed for the full presence of the body.' },
      mr: { tag:'Mixed Reality', desc:'Capas digitales que conviven y persisten en el espacio físico real.', descEn:'Digital layers that coexist with and persist in real physical space.' },
      xr: { tag:'Extended Reality', desc:'El espectro completo entre lo físico y lo virtual, según el contexto de cada proyecto.', descEn:'The full spectrum between the physical and the virtual, shaped by each project’s context.' },
      ai: { tag:'Artificial Intelligence', desc:'Visión por computadora, generación y comprensión de escena en tiempo real.', descEn:'Computer vision, generation and real-time scene understanding.' },
      '3d': { tag:'Digital Worlds', desc:'Escaneo, fotogrametría y mundos construidos a escala real.', descEn:'Scanning, photogrammetry and worlds built at real-world scale.' },
      wearables: { tag:'Spatial Interfaces', desc:'Gafas y dispositivos que llevan el cómputo puesto, siempre disponibles.', descEn:'Glasses and devices that wear the computing itself, always available.' }
    };
    var activeKey = 'vr';
    function setActive(key){
      var d = data[key];
      if(!d) return;
      activeKey = key;
      rows.forEach(function(r){ r.classList.toggle('active', r.dataset.tech === key); });
      tag.textContent = d.tag;
      desc.textContent = currentLang === 'en' ? d.descEn : d.desc;
    }
    rows.forEach(function(row){
      row.addEventListener('mouseenter', function(){ if(fine) setActive(row.dataset.tech); });
      row.addEventListener('click', function(){ setActive(row.dataset.tech); });
      row.addEventListener('focus', function(){ setActive(row.dataset.tech); });
    });
    langListeners.push(function(){ setActive(activeKey); });
  })();

  /* ================= DEVICE: Meta Quest 3 → Meta Ray-Ban (modelos reales, giran con el scroll) ================= */
  (function initDevice(){
    var wrap = document.getElementById('manifesto');
    var canvas = document.getElementById('deviceCanvas');
    if(!wrap || !canvas) return;
    if(reduced) return;

    if(location.protocol === 'file:'){
      console.warn('Regenerative Lab: los modelos 3D no cargan abriendo el archivo directamente (file://). Sirve la carpeta con un servidor local.');
      return;
    }
    if(typeof THREE === 'undefined' || !THREE.GLTFLoader){
      console.warn('Regenerative Lab: Three.js o GLTFLoader no disponibles.');
      return;
    }

    var renderer, scene, camera, questGroup, raybanGroup, sweepLight, keyLight;
    var questExt = null, raybanExt = null;
    var ready = false, inView = false;
    var P1 = 0.32, P2 = 0.68;
    var CAM_FOV = 26;
    var CAM_PADDING = 1.06;
    var MIN_CAM_Z = 4;
    var BASE_CAM_Z = 10.6;
    var ROT_MAX = Math.PI * 2;

    /* distancia de cámara necesaria para que un rectángulo de semi-ancho
       "halfW" y semi-alto "halfH" quepa justo dentro del frustum, según el
       aspect real del contenedor. */
    function distanceToFitBox(halfW, halfH, aspect){
      var vFov = CAM_FOV * Math.PI/180;
      var hFov = 2 * Math.atan(Math.tan(vFov/2) * aspect);
      var dv = halfH / Math.tan(vFov/2);
      var dh = halfW / Math.tan(hFov/2);
      return Math.max(dv, dh) * CAM_PADDING;
    }

    /* semi-extensiones del objeto (ya escalado/centrado) en su espacio
       local, antes de aplicar la rotación del grupo. "wMax" es el ancho
       proyectado máximo posible en CUALQUIER ángulo de giro en Y (la
       diagonal en el plano XZ) — con eso la cámara se fija una sola vez,
       sin moverse nunca mientras el objeto rota. */
    function localExtents(obj){
      var box = new THREE.Box3().setFromObject(obj);
      var hx = Math.max(Math.abs(box.min.x), Math.abs(box.max.x));
      var hy = Math.max(Math.abs(box.min.y), Math.abs(box.max.y));
      var hz = Math.max(Math.abs(box.min.z), Math.abs(box.max.z));
      return { hy:hy, wMax:Math.sqrt(hx*hx + hz*hz) };
    }

    /* cámara fija: se calcula una sola vez (al cargar cada modelo y al
       redimensionar), cubriendo el peor ángulo de rotación posible de
       ambos modelos, así nunca hace falta mover ni alejar la cámara. */
    function updateFixedCamera(){
      if(!camera) return;
      var z = MIN_CAM_Z;
      if(questExt) z = Math.max(z, distanceToFitBox(questExt.wMax, questExt.hy, camera.aspect));
      if(raybanExt) z = Math.max(z, distanceToFitBox(raybanExt.wMax, raybanExt.hy, camera.aspect));
      BASE_CAM_Z = z;
    }

    function smoothstep(t){ return t*t*(3-2*t); }
    /* fade 0->1, eased, solo entre los límites locales [a,b] de crossT */
    function segFade(t, a, b){
      if(t <= a) return 0;
      if(t >= b) return 1;
      return smoothstep((t-a)/(b-a));
    }

    /* opacidad estilo "producto premium": cada mesh se vuelve transparente y
       se desactiva depthWrite mientras cruza, para que no queden artefactos
       de orden de dibujado entre las dos geometrías. */
    function setGroupOpacity(group, val){
      group.traverse(function(o){
        if(o.isMesh && o.material){
          var mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(function(m){
            if(m.__baseOpacity === undefined) m.__baseOpacity = (m.opacity !== undefined) ? m.opacity : 1;
            m.transparent = true;
            m.opacity = m.__baseOpacity * val;
            m.depthWrite = val >= 0.999;
          });
        }
      });
    }

    function fitAndCenter(obj, targetSize){
      var box = new THREE.Box3().setFromObject(obj);
      var size = new THREE.Vector3(); box.getSize(size);
      var center = new THREE.Vector3(); box.getCenter(center);
      var maxDim = Math.max(size.x, size.y, size.z) || 1;
      var scale = targetSize / maxDim;
      obj.scale.setScalar(scale);
      obj.position.set(-center.x*scale, -center.y*scale, -center.z*scale);
      obj.traverse(function(o3){ if(o3.isMesh){ o3.castShadow = true; } });
      return size.y * scale;
    }

    function resize(){
      var r = canvas.getBoundingClientRect();
      if(!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      updateFixedCamera();
      camera.position.set(0, 0, BASE_CAM_Z);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
    }


    function getProgress(){
      var r = wrap.getBoundingClientRect();
      var total = wrap.offsetHeight - window.innerHeight;
      if(total <= 0) return 0;
      return clamp(-r.top/total, 0, 1);
    }

    function frame(){
      if(!inView) return;
      var p = getProgress();

      var crossT = 0;
      if(p <= P1){ crossT = 0; }
      else if(p >= P2){ crossT = 1; }
      else { crossT = (p-P1)/(P2-P1); }
      /* presentación tipo keynote: Quest se desvanece del todo, en el mismo
         lugar, antes de que Ray-Ban empiece a aparecer — sin desplazamiento
         lateral (eso era lo que empujaba el modelo fuera del contenedor y
         se veía cortado). Un breve respiro en negro entre ambos, como un
         corte limpio de presentación. */
      var questVis = 1 - segFade(crossT, 0.0, 0.49);
      var raybanVis = segFade(crossT, 0.51, 1.0);

      questGroup.visible = questVis > 0.01;
      raybanGroup.visible = raybanVis > 0.01;
      setGroupOpacity(questGroup, questVis);
      setGroupOpacity(raybanGroup, raybanVis);
      questGroup.position.x = 0;
      raybanGroup.position.x = 0;

      var rot = p * ROT_MAX;
      questGroup.rotation.set(0, rot, 0);
      raybanGroup.rotation.set(0, rot, 0);

      /* la cámara queda fija en BASE_CAM_Z (calculada una sola vez en
         updateFixedCamera) — nunca se mueve ni se aleja mientras el objeto
         gira, solo el objeto rota en su lugar. */

      /* halo violeta sutil, concentrado en el punto medio del cruce. */
      var gap = (crossT - 0.5) / 0.5;
      var glow = Math.exp(-(gap*gap) * 2.2);
      if(sweepLight){
        sweepLight.intensity = glow * 2.4;
      }

      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }

    function init(){
      renderer = new THREE.WebGLRenderer({ canvas:canvas, antialias:true, alpha:true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.outputEncoding = THREE.sRGBEncoding;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
      camera.position.set(0, 0, BASE_CAM_Z);

      scene.add(new THREE.AmbientLight(0xffffff, .8));
      keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
      keyLight.position.set(3, 4.5, 5);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4; keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4; keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.camera.near = 0.5; keyLight.shadow.camera.far = 15;
      keyLight.shadow.bias = -0.0015;
      keyLight.shadow.radius = 4;
      scene.add(keyLight);
      var fill = new THREE.DirectionalLight(0x8a72ff, .5); fill.position.set(-4,-1,-4); scene.add(fill);
      var rim = new THREE.DirectionalLight(0xc9baff, .55); rim.position.set(-2,3,-5); scene.add(rim);

      sweepLight = new THREE.PointLight(0x9b7bff, 0, 10, 2);
      sweepLight.position.set(0, 1.4, 4);
      scene.add(sweepLight);

      var groundGeo = new THREE.PlaneGeometry(24, 24);
      groundGeo.rotateX(-Math.PI/2);
      var ground = new THREE.Mesh(groundGeo, new THREE.ShadowMaterial({ opacity:.32 }));
      ground.position.y = -0.9;
      ground.receiveShadow = true;
      scene.add(ground);

      questGroup = new THREE.Group();
      raybanGroup = new THREE.Group();
      raybanGroup.visible = false;
      scene.add(questGroup, raybanGroup);

      resize();
      window.addEventListener('resize', resize);

      var loader = new THREE.GLTFLoader();
      var loadedCount = 0, errorCount = 0;
      function onOneLoaded(failed){
        loadedCount++;
        if(failed) errorCount++;
        if(loadedCount === 2){
          if(errorCount < 2){
            ready = true;
            if(inView) requestAnimationFrame(frame);
          } else {
            console.warn('Regenerative Lab: no se pudieron cargar los modelos 3D. Revisa que las rutas /models/... existan junto a este archivo HTML.');
          }
        }
      }
      var VERT_OFFSET = -0.1;
      loader.load('models/meta-quest-3/source/Quest3.glb', function(gltf){
        var h = fitAndCenter(gltf.scene, 4.0);
        gltf.scene.position.y += VERT_OFFSET;
        ground.position.y = -(h/2) - 0.04 + VERT_OFFSET;
        questExt = localExtents(gltf.scene);
        questGroup.add(gltf.scene);
        resize();
        onOneLoaded(false);
      }, undefined, function(err){ console.warn('Regenerative Lab: no se pudo cargar Quest3.glb', err); onOneLoaded(true); });

      loader.load('models/ray-ban-meta-smart-glasses-3d-model/source/Untitled.glb', function(gltf){
        fitAndCenter(gltf.scene, 3.2);
        gltf.scene.position.y += VERT_OFFSET;
        raybanExt = localExtents(gltf.scene);
        raybanGroup.add(gltf.scene);
        resize();
        onOneLoaded(false);
      }, undefined, function(err){ console.warn('Regenerative Lab: no se pudo cargar Ray-Ban.glb', err); onOneLoaded(true); });
    }

    if('IntersectionObserver' in window){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(e){
          inView = e.isIntersecting;
          if(inView && ready) requestAnimationFrame(frame);
        });
      }, { threshold:0.02 });
      io.observe(wrap);
    } else { inView = true; }

    try{ init(); }catch(err){ console.warn('Regenerative Lab: escena 3D del dispositivo desactivada', err); }
  })();

  /* ================= REVEAL ON SCROLL ================= */
  var revealEls = document.querySelectorAll('.reveal, .clip-reveal');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entriesList){
      entriesList.forEach(function(entry){
        if(entry.isIntersecting){ entry.target.classList.add('in-view'); io.unobserve(entry.target); }
      });
    }, { threshold:.15 });
    revealEls.forEach(function(el){ io.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in-view'); });
  }
})();
