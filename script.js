const modeToggle = document.getElementById('modeToggle');

const modeArt = {
  plane: { yin: 'assets/plane.gif', yang: 'assets/rocket-inverse.gif' },
  car: { yin: 'assets/car-moving.gif', yang: 'assets/deer-inverse.gif' }
};

const modeFavicons = { yin: 'assets/favicon.ico', yang: 'assets/favicon-yang.ico' };

function applyModeFavicon(mode) {
  const favicon = document.querySelector('link[rel="icon"]');
  if (favicon) {
    favicon.href = modeFavicons[mode];
  }
}

function applyModeArt(mode) {
  const plane = document.getElementById('planeGif');
  const car = document.querySelector('.car-gif');
  if (plane && plane.dataset.mode !== mode) {
    plane.src = modeArt.plane[mode];
    plane.dataset.mode = mode;
  }
  if (car && car.dataset.mode !== mode) {
    car.src = modeArt.car[mode];
    car.dataset.mode = mode;
  }
}

function setMode(mode) {
  if (document.documentElement.dataset.mode === mode) return;

  document.documentElement.dataset.mode = mode;
  localStorage.setItem('mode', mode);
  applyModeArt(mode);
  applyModeFavicon(mode);

  if (modeToggle) {
    modeToggle.textContent = mode === 'yang' ? 'Yang' : 'Yin';
  }
}

if (modeToggle) {
  modeToggle.addEventListener('click', function () {
    const nextMode = document.documentElement.dataset.mode === 'yang' ? 'yin' : 'yang';
    const loaderEl = document.getElementById('loader');

    if (!loaderEl) {
      setMode(nextMode);
      resetAnimations();
      return;
    }

    loaderEl.style.display = 'flex';
    void loaderEl.offsetWidth;
    loaderEl.style.opacity = '1';

    setTimeout(function () {
      setMode(nextMode);

      setTimeout(function () {
        loaderEl.style.opacity = '0';
        resetAnimations();

        setTimeout(function () {
          loaderEl.style.display = 'none';
        }, 500);
      }, 600);
    }, 500);
  });
}

setMode(localStorage.getItem('mode') === 'yang' ? 'yang' : 'yin');

let planeHideTimer;
let planeRestartTimer;
let carLoopTimer;

function carDuration() {
  const isMobile = window.innerWidth <= 992;
  if (document.documentElement.dataset.mode === 'yang') {
    return isMobile ? '4.7s' : '7.4s'; // the deer takes it easy
  }
  return isMobile ? '3s' : '5s';
}

function startAnimations() {
  const carContainer = document.getElementById('carContainer');

  if(carContainer) {
    const carAnimationDuration = carDuration();
    carContainer.style.animation = 'none';
    void carContainer.offsetWidth;
    carContainer.style.animation = `fadeInUp 1s ease 0s forwards, carRace ${carAnimationDuration} linear 0.5s forwards`;
    const carGif = document.querySelector('.car-gif');
    if(carGif) {
      carGif.style.animation = 'none';
      void carGif.offsetWidth;
      carGif.style.animation = document.documentElement.dataset.mode === 'yang'
        ? 'deerHop 0.5s ease-in-out infinite'
        : 'vibrate 0.2s linear infinite';
    }
    setupCarAnimationLoop();
  }

  setTimeout(setupPlaneAnimationLoop, 0); // this number decides when the plane animation starts
}

function setupPlaneAnimationLoop() {
  const plane = document.getElementById('planeGif');
  if(!plane) return;

  function restartPlaneAnimation() {
    plane.style.display = '';
    plane.style.opacity = '1';
    plane.style.animation = 'none';

    void plane.offsetWidth;

    const isYang = document.documentElement.dataset.mode === 'yang';
    const flightMs = isYang ? 11000 : 8000; // rocket cruises a bit slower
    plane.style.animation = `flyPlane ${flightMs / 1000}s ease-in-out forwards`;

    planeHideTimer = setTimeout(function () {
      plane.style.display = 'none';
      const restartGap = isYang ? 2000 : 4000; // rocket flies again a bit sooner
      planeRestartTimer = setTimeout(restartPlaneAnimation, restartGap);
    }, flightMs);
  }

  restartPlaneAnimation();
}

function setupCarAnimationLoop() {
  const carContainer = document.getElementById('carContainer');
  if(!carContainer) return;

  function restartCarAnimation() {
    const carAnimationDuration = carDuration();
    const delayTime = 100;

    carContainer.style.animation = 'none';
    carContainer.style.left = '-160px';

    void carContainer.offsetWidth;

    carContainer.style.animation = `fadeInUp 1s ease forwards, carRace ${carAnimationDuration} linear 0.1s forwards`;

    carLoopTimer = setTimeout(restartCarAnimation, (parseFloat(carAnimationDuration) * 1000) + delayTime);
  }

  const initialWait = parseFloat(carDuration()) * 1000 + 600;
  carLoopTimer = setTimeout(restartCarAnimation, initialWait);
}

function resetAnimations() {
  clearTimeout(planeHideTimer);
  clearTimeout(planeRestartTimer);
  clearTimeout(carLoopTimer);
  startAnimations();
}

(function () {
  const images = document.querySelectorAll('.hero img, header img');
  let loadedImages = 0;
  let hasLoaded = false;

  function finishLoading() {
    if (hasLoaded) return;
    hasLoaded = true;

    const loader = document.getElementById('loader');
    if(loader) {
      loader.style.opacity = '0';
      setTimeout(function () {
        loader.style.display = 'none';
        setTimeout(startAnimations, 100);
      }, 500);
    } else {
      setTimeout(startAnimations, 100);
    }
  }

  function checkAllImagesLoaded() {
    loadedImages++;
    if (loadedImages >= images.length) {
      finishLoading();
    }
  }

  if (images.length === 0) {
    finishLoading();
  } else {
    images.forEach(img => {
      img.loading = 'eager';
      if (img.complete) {
        checkAllImagesLoaded();
      } else {
        img.addEventListener('load', checkAllImagesLoaded);
        img.addEventListener('error', checkAllImagesLoaded);
      }
    });
  }
})();

const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const navLinks = document.getElementById('navLinks');

if(mobileMenuBtn && navLinks) {
  mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
    });
  });
}


document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if(targetId === '#') return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      const headerOffset = 80;
      const elementPosition = targetElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
      window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
      });
    }
  });
});

window.addEventListener('scroll', function () {
  const header = document.querySelector('header');
  if (header) {
    header.classList.toggle('scrolled', window.scrollY > 100);
  }

  const logo = document.querySelector('.logo');
  if (logo) {
    
    if (window.scrollY > window.innerHeight * 0.8) {
      logo.classList.add('show-logo');
    } else {
      logo.classList.remove('show-logo');
    }
  }
});

const scrollToTopBox = document.getElementById('scrollToTopBox');
if(scrollToTopBox) {
  let lastScrollTop = 0;

  window.addEventListener('scroll', function () {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const clientHeight = document.documentElement.clientHeight;
    const scrollHeight = document.documentElement.scrollHeight;
    const margin = clientHeight * 0.25;
    const visible = scrollTop < lastScrollTop && scrollTop > margin && scrollTop + clientHeight < scrollHeight - margin;

    scrollToTopBox.classList.toggle('show', visible);
    lastScrollTop = scrollTop;
  });

  scrollToTopBox.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


const blogSearch = document.getElementById('blogSearch');
if (blogSearch) {
  const blogCards = Array.from(document.querySelectorAll('#blogGrid .blog-card'));
  const blogSearchEmpty = document.getElementById('blogSearchEmpty');
  const blogSearchBtn = document.getElementById('blogSearchBtn');

  function unwrapHighlights(root) {
    root.querySelectorAll('mark.search-highlight').forEach(function (mark) {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  }

  function highlightText(root, query) {
    const lower = query.toLowerCase();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const textNodes = [];

    while (walker.nextNode()) {
      textNodes.push(walker.currentNode);
    }

    textNodes.forEach(function (node) {
      const text = node.nodeValue;
      const index = text.toLowerCase().indexOf(lower);

      if (index === -1) return;

      const fragment = document.createDocumentFragment();
      let last = 0;
      let match = index;

      while (match !== -1) {
        fragment.appendChild(document.createTextNode(text.slice(last, match)));

        const mark = document.createElement('mark');
        mark.className = 'search-highlight';
        mark.textContent = text.slice(match, match + query.length);
        fragment.appendChild(mark);

        last = match + query.length;
        match = text.toLowerCase().indexOf(lower, last);
      }

      fragment.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(fragment, node);
    });
  }

  function filterBlogs() {
    const query = blogSearch.value.trim();
    const lower = query.toLowerCase();
    let visible = 0;

    blogCards.forEach(function (card) {
      const text = card.querySelector('.blog-text');
      if (!text) return;

      unwrapHighlights(text);

      const match = !query || text.textContent.toLowerCase().indexOf(lower) !== -1;
      card.style.display = match ? '' : 'none';

      if (match) {
        visible++;
        if (query) highlightText(text, query);
      }
    });

    if (blogSearchEmpty) {
      blogSearchEmpty.hidden = visible !== 0;
    }
  }

  blogSearch.addEventListener('input', filterBlogs);

  if (blogSearchBtn) {
    blogSearchBtn.addEventListener('click', function () {
      filterBlogs();
      blogSearch.focus();
    });
  }
}


const lightboxOverlay = document.getElementById('lightboxOverlay');
const lightboxImg = document.getElementById('lightboxImg');
const zoomInBtn = document.getElementById('zoomInBtn');
const zoomOutBtn = document.getElementById('zoomOutBtn');
const lightboxBack = document.getElementById('lightboxBack');
const lightboxClose = document.getElementById('lightboxClose');

let currentZoom = 1;
let translateX = 0;
let translateY = 0;
let isDragging = false;
let startX = 0, startY = 0;

function openLightbox(src, alt) {
  lightboxImg.src = src;
  lightboxImg.alt = alt;
  currentZoom = 1;
  translateX = 0;
  translateY = 0;
  updateTransform();
  lightboxOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightboxOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

function updateTransform() {
  lightboxImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentZoom})`;
}

function zoomIn() {
  currentZoom = Math.min(currentZoom + 0.25, 4);
  updateTransform();
}

function zoomOut() {
  currentZoom = Math.max(currentZoom - 0.25, 1);
  if (currentZoom === 1) {
    translateX = 0;
    translateY = 0;
    updateTransform();
  } else {
    updateTransform();
  }
}


document.querySelectorAll('.graffiti-img').forEach(img => {
  img.addEventListener('click', () => {
    openLightbox(img.src, img.alt);
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightboxBack) lightboxBack.addEventListener('click', closeLightbox);
if (zoomInBtn) zoomInBtn.addEventListener('click', zoomIn);
if (zoomOutBtn) zoomOutBtn.addEventListener('click', zoomOut);


if (lightboxOverlay) {
  lightboxOverlay.addEventListener('click', (e) => {
    if (e.target === lightboxOverlay) closeLightbox();
  });
}


document.addEventListener('keydown', (e) => {
  if (!lightboxOverlay || !lightboxOverlay.classList.contains('active')) return;
  if (e.key === 'Escape' || e.key === 'Backspace') closeLightbox();
  if (e.key === '+' || e.key === '=') zoomIn();
  if (e.key === '-' || e.key === '_') zoomOut();
});


if (lightboxImg) {
  lightboxImg.addEventListener('mousedown', (e) => {
    if (currentZoom > 1) {
      isDragging = true;
      startX = e.clientX - translateX;
      startY = e.clientY - translateY;
      lightboxImg.classList.add('dragging');
      e.preventDefault();
    }
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      translateX = e.clientX - startX;
      translateY = e.clientY - startY;
      updateTransform();
    }
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      lightboxImg.classList.remove('dragging');
    }
  });


  lightboxImg.addEventListener('touchstart', (e) => {
    if (currentZoom > 1 && e.touches.length === 1) {
      isDragging = true;
      startX = e.touches[0].clientX - translateX;
      startY = e.touches[0].clientY - translateY;
    }
  }, { passive: true });

  lightboxImg.addEventListener('touchmove', (e) => {
    if (isDragging && e.touches.length === 1) {
      e.preventDefault();
      translateX = e.touches[0].clientX - startX;
      translateY = e.touches[0].clientY - startY;
      updateTransform();
    }
  }, { passive: false });

  lightboxImg.addEventListener('touchend', () => {
    isDragging = false;
  });
}

if (lightboxOverlay) {
  lightboxOverlay.addEventListener('wheel', (e) => {
    if (lightboxOverlay.classList.contains('active')) {
      e.preventDefault();
      if (e.deltaY < 0) zoomIn();
      else zoomOut();
    }
  }, { passive: false });
}

function toggleBionic(id, btn) {
  const fullText = document.getElementById(id);
  if (!fullText) return;

  if (!fullText.dataset.originalHtml) {
    const clone = fullText.cloneNode(true);

    clone.querySelectorAll('mark.search-highlight').forEach(function (mark) {
      mark.replaceWith(document.createTextNode(mark.textContent));
    });

    clone.normalize();

    clone.querySelectorAll('[style]').forEach(function (el) {
      el.style.removeProperty('mask-image');
      el.style.removeProperty('-webkit-mask-image');
      el.style.removeProperty('opacity');
      el.style.removeProperty('scale');

      if (!el.getAttribute('style')) {
        el.removeAttribute('style');
      }
    });

    fullText.dataset.originalHtml = clone.innerHTML;
  }

  if (fullText.classList.contains('bionic-active')) {

    fullText.innerHTML = fullText.dataset.originalHtml;
    fullText.classList.remove('bionic-active');

    const visibleBtn = fullText.querySelector('[data-bionic-toggle]') || btn;
    visibleBtn.innerText = 'Bionic Mode';
  } else {

    let html = fullText.dataset.originalHtml;
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    function processNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        const words = text.split(/(\s+)/);
        const fragment = document.createDocumentFragment();
        
        words.forEach(word => {
          if (word.trim() === '' || word.length < 2) {
            fragment.appendChild(document.createTextNode(word));
          } else {
            const match = word.match(/^([a-zA-Z0-9']+)([\s\S]*)$/);
            if (match) {
              const w = match[1];
              const rest = match[2];
              const half = Math.ceil(w.length / 2);
              const strong = document.createElement('strong');
              strong.textContent = w.substring(0, half);
              fragment.appendChild(strong);
              fragment.appendChild(document.createTextNode(w.substring(half) + rest));
            } else {
              fragment.appendChild(document.createTextNode(word));
            }
          }
        });
        node.parentNode.replaceChild(fragment, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.classList && node.classList.contains('blog-article-actions')) return;
        Array.from(node.childNodes).forEach(processNode);
      }
    }
    
    Array.from(doc.body.childNodes).forEach(processNode);
    fullText.innerHTML = doc.body.innerHTML;
    fullText.classList.add('bionic-active');

    const visibleBtn = fullText.querySelector('[data-bionic-toggle]') || btn;
    visibleBtn.innerText = 'Normal Mode';
  }
}

function setupScrollFade() {
  const fadeSelectors = [
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'p',
    'img',
    'svg',
    '.btn',
    '.tag',
    '.contact-link',
    '.blog-date',
    '.tech-name',
    '.tech-type',
    '.hero-intro-text'
  ];

  const elements = Array.from(document.querySelectorAll(fadeSelectors.join(','))).filter(function (el) {
    return !el.closest('header') &&
      !el.closest('.lightbox-overlay') &&
      !el.closest('.blog-article') &&
      !el.classList.contains('car-gif') &&
      !el.classList.contains('plane-gif');
  });

  if (elements.length === 0) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  const fadeRange = 140;
  let ticking = false;
  let headerHeight = 80;
  const masks = new Array(elements.length);

  function measure() {
    const header = document.querySelector('header');
    headerHeight = header ? header.getBoundingClientRect().height : 80;
  }

  function update() {
    ticking = false;
    const viewportHeight = window.innerHeight;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const factor = Math.min(1, scrollY / (viewportHeight * 0.3));
    const zoneEnd = headerHeight + fadeRange * factor;
    const zoneStart = zoneEnd - fadeRange;
    const rects = new Array(elements.length);

    for (let i = 0; i < elements.length; i++) {
      rects[i] = elements[i].getBoundingClientRect();
    }

    for (let i = 0; i < elements.length; i++) {
      const el = elements[i];
      const rect = rects[i];

      if (rect.height === 0) continue;

      const localStart = zoneStart - rect.top;
      const localEnd = zoneEnd - rect.top;
      let mask;

      if (localEnd <= 0) {
        mask = 'none';
      } else if (localStart >= rect.height) {
        mask = 'linear-gradient(transparent, transparent)';
      } else {
        const alpha = localStart < 0 ? Math.min(1, -localStart / fadeRange) : 0;
        const firstStop = localStart > 0
          ? 'transparent 0px, transparent ' + localStart.toFixed(1) + 'px'
          : 'rgba(0, 0, 0, ' + alpha.toFixed(3) + ') 0px';
        mask = 'linear-gradient(to bottom, ' + firstStop + ', black ' + localEnd.toFixed(1) + 'px)';
      }

      if (masks[i] !== mask) {
        el.style.maskImage = mask;
        el.style.webkitMaskImage = mask;
        masks[i] = mask;
      }
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  measure();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    measure();
    onScroll();
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) onScroll();
  });
  update();
}

setupScrollFade();

(function () {
  const footer = document.querySelector('footer');
  if (!footer) return;

  const routes = {
    504: [[0, 17], [37, 17], [37, 27], [69, 27], [69, 15], [101, 15], [101, 27], [145, 27], [145, 21], [189, 21], [189, 9], [221, 9], [221, 27], [253, 27], [253, 21], [297, 21], [297, 32], [329, 32], [329, 21], [369, 21], [369, 9], [417, 9], [417, 3], [475, 3], [475, 17], [504, 17]],
    240: [[0, 17], [33, 17], [33, 3], [65, 3], [65, 21], [99, 21], [99, 15], [135, 15], [135, 32], [169, 32], [169, 27], [211, 27], [211, 17], [240, 17]]
  };

  const extendedRoutes = {};
  Object.keys(routes).forEach(function (key) {
    const pts = routes[key];
    const pad = 24;
    extendedRoutes[key] = [[-pad, pts[0][1]]].concat(pts, [[parseInt(key, 10) + pad, pts[pts.length - 1][1]]]);
  });

  const specs = [
    { className: 'footer-ball-square', rollScale: 1, baseSpeed: 13, viewBox: '0 0 13 13', size: 13, offset: 6.2, hopHeight: 7.0, phase: 0, startHop: 0.0, turn: 90, roll: 'tumble', base: 'M1 0h11v1h-11zM0 1h13v1h-13zM0 2h13v1h-13zM0 3h13v1h-13zM0 4h13v1h-13zM0 5h13v1h-13zM0 6h13v1h-13zM0 7h13v1h-13zM0 8h13v1h-13zM0 9h13v1h-13zM0 10h13v1h-13zM0 11h13v1h-13zM1 12h11v1h-11z', shade: 'M12 1h1v1h-1zM12 2h1v1h-1zM12 3h1v1h-1zM12 4h1v1h-1zM12 5h1v1h-1zM12 6h1v1h-1zM10 7h1v1h-1zM12 7h1v1h-1zM8 8h1v1h-1zM10 8h3v1h-3zM9 9h1v1h-1zM12 9h1v1h-1zM3 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM2 11h1v1h-1zM9 11h1v1h-1zM12 11h1v1h-1zM1 12h11v1h-11z', light: 'M1 0h11v1h-11zM0 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM0 3h1v1h-1zM2 3h2v1h-2zM0 4h1v1h-1zM2 4h1v1h-1zM5 4h1v1h-1zM0 5h2v1h-2zM0 6h2v1h-2zM0 7h1v1h-1zM0 8h1v1h-1zM0 9h1v1h-1zM0 10h1v1h-1zM0 11h1v1h-1z' },
    { className: 'footer-ball-circle', rollScale: 1, baseSpeed: 13, viewBox: '0 0 15 15', size: 14, offset: 6.3, hopHeight: 12.0, phase: 0.34, startHop: 10.5, turn: 0, roll: 'spin', base: 'M5 0h5v1h-5zM3 1h9v1h-9zM2 2h11v1h-11zM1 3h13v1h-13zM1 4h13v1h-13zM0 5h15v1h-15zM0 6h15v1h-15zM0 7h15v1h-15zM0 8h15v1h-15zM0 9h15v1h-15zM1 10h13v1h-13zM1 11h13v1h-13zM2 12h11v1h-11zM3 13h9v1h-9zM5 14h5v1h-5z', shade: 'M13 4h1v1h-1zM14 5h1v1h-1zM14 6h1v1h-1zM14 7h1v1h-1zM14 8h1v1h-1zM14 9h1v1h-1zM13 10h1v1h-1zM13 11h1v1h-1zM12 12h1v1h-1zM4 13h1v1h-1zM10 13h2v1h-2zM5 14h5v1h-5z', light: 'M5 0h4v1h-4zM3 1h2v1h-2zM2 2h1v1h-1zM4 2h1v1h-1zM1 3h1v1h-1zM4 3h2v1h-2zM1 4h1v1h-1zM3 4h4v1h-4zM0 5h1v1h-1zM0 6h1v1h-1zM0 7h1v1h-1zM0 8h1v1h-1z' },
    { className: 'footer-ball-triangle', rollScale: 1.2, baseSpeed: 10.5, viewBox: '0 0 15 15', size: 15, offset: 7.2, hopHeight: 6.4, phase: 0.67, startHop: 1.96, turn: 120, roll: 'tumble', base: 'M7 1h1v1h-1zM6 2h3v1h-3zM6 3h3v1h-3zM5 4h5v1h-5zM5 5h5v1h-5zM4 6h7v1h-7zM4 7h7v1h-7zM3 8h9v1h-9zM3 9h9v1h-9zM2 10h11v1h-11zM1 11h13v1h-13zM1 12h13v1h-13zM0 13h15v1h-15z', shade: 'M8 2h1v1h-1zM8 3h1v1h-1zM8 4h2v1h-2zM8 5h2v1h-2zM8 6h3v1h-3zM9 7h2v1h-2zM9 8h3v1h-3zM9 9h3v1h-3zM9 10h4v1h-4zM9 11h5v1h-5zM9 12h5v1h-5zM4 13h11v1h-11z', light: 'M6 2h2v1h-2zM6 3h1v1h-1zM5 4h2v1h-2zM5 5h2v1h-2zM4 6h3v1h-3zM4 7h2v1h-2zM3 8h3v1h-3zM3 9h3v1h-3zM2 10h4v1h-4zM2 11h4v1h-4z' }
  ];

  const palette = { yin: '#FF9B45', yang: '#f26c5d' };
  const mobileQuery = window.matchMedia('(max-width: 640px)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const balls = specs.map(function (spec) {
    const el = document.createElement('div');
    el.className = 'footer-ball ' + spec.className;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="' + spec.viewBox + '" aria-hidden="true"><path class="ball-base" d="' + spec.base +
      '"/><path class="ball-shade" d="' + spec.shade + '"/><path class="ball-light" d="' + spec.light + '"/></svg>';
    footer.appendChild(el);
    return {
      el: el,
      svg: el.querySelector('svg'),
      spec: spec,
      segments: [],
      total: 0,
      routeWidth: 504,
      cell: 3,
      progress: 0,
      travel: 0,
      centerX: 0,
      marginX: spec.size * 0.8 + 1,
      insetStart: 0,
      insetEnd: 0,
      speed: 13,
      hop: spec.startHop,
      hopVel: 0,
      bounceScale: 1,
      squash: 0
    };
  });

  function assignColors() {
    const mode = document.documentElement.dataset.mode === 'yang' ? 'yang' : 'yin';
    const other = mode === 'yang' ? 'yin' : 'yang';
    balls.forEach(function (ball, i) {
      ball.el.style.setProperty('--ball-color', i === 1 ? palette[mode] : palette[other]);
    });
  }

  function shapeSupport(spec, angle, ux, uy) {
    if (spec.className === 'footer-ball-circle') return spec.size / 2;
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    let pts;
    if (spec.className === 'footer-ball-square') {
      const a = spec.size / 2;
      pts = [[-a, -a], [a, -a], [a, a], [-a, a]];
    } else {
      const hw = spec.size / 2;
      const hh = 6.5;
      pts = [[0, -hh], [-hw, hh], [hw, hh]];
    }
    let max = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const x = pts[i][0];
      const y = pts[i][1];
      const rx = x * cos - y * sin;
      const ry = x * sin + y * cos;
      const proj = rx * ux + ry * uy;
      if (proj > max) max = proj;
    }
    return max;
  }

  function shapeAngle(ball) {
    if (ball.spec.roll === 'tumble') {
      const step = ball.travel / (ball.spec.size * 0.95 * (ball.spec.rollScale || 1));
      const whole = Math.floor(step);
      let flip = (step - whole) / 0.55;
      if (flip > 1) flip = 1;
      const eased = flip * flip * (3 - 2 * flip);
      return (whole + eased) * ball.spec.turn;
    }
    return ball.travel * 180 / (Math.PI * (ball.spec.size / 2));
  }

  function offsetRoute(points, spec, angle, insetStart, insetEnd) {
    const raw = [];
    for (let i = 1; i < points.length; i++) {
      const dx = points[i][0] - points[i - 1][0];
      const dy = points[i][1] - points[i - 1][1];
      const len = Math.hypot(dx, dy);
      raw.push({ ux: dx / len, uy: dy / len, nx: dy / len, ny: -dx / len });
    }
    const ds = raw.map(function (seg) {
      const support = shapeSupport(spec, angle, -seg.nx, -seg.ny);
      return 1 + support - 0.25;
    });
    const offset = [];
    const first = raw[0];
    offset.push([
      points[0][0] + first.ux * insetStart + first.nx * ds[0],
      points[0][1] + first.uy * insetStart + first.ny * ds[0]
    ]);
    for (let i = 1; i < raw.length; i++) {
      const prev = raw[i - 1];
      const next = raw[i];
      const dot = prev.ux * next.ux + prev.uy * next.uy;
      if (dot > 0.99) {
        offset.push([
          points[i][0] + prev.nx * ds[i - 1],
          points[i][1] + prev.ny * ds[i - 1]
        ]);
      } else {
        offset.push([
          points[i][0] + prev.nx * ds[i - 1] + next.nx * ds[i],
          points[i][1] + prev.ny * ds[i - 1] + next.ny * ds[i]
        ]);
      }
    }
    const lastIdx = raw.length - 1;
    const last = raw[lastIdx];
    const end = points[points.length - 1];
    offset.push([
      end[0] - last.ux * insetEnd + last.nx * ds[lastIdx],
      end[1] - last.uy * insetEnd + last.ny * ds[lastIdx]
    ]);
    return offset;
  }

  function buildSegments(points) {
    const segments = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i][0] - points[i - 1][0];
      const dy = points[i][1] - points[i - 1][1];
      const len = Math.hypot(dx, dy);
      segments.push({
        x: points[i - 1][0],
        y: points[i - 1][1],
        dx: dx,
        dy: dy,
        len: len,
        start: total,
        slope: len ? dy / len : 0
      });
      total += len;
    }
    return { segments: segments, total: total };
  }

  function launchVelocity(ball, hop) {
    const rest = Math.max(0, ball.spec.hopHeight - hop);
    return Math.sqrt(2 * 110 * rest);
  }

  function updateGeometry(ball) {
    const angle = shapeAngle(ball);
    const built = buildSegments(offsetRoute(extendedRoutes[ball.routeWidth], ball.spec, angle, 0, 0));
    ball.segments = built.segments;
    ball.total = built.total;
  }

  function placeBall(ball) {
    const segs = ball.segments;
    if (!segs.length) return;
    const dist = ball.progress * ball.total;
    let seg = segs[segs.length - 1];
    for (let i = 0; i < segs.length; i++) {
      if (dist <= segs[i].start + segs[i].len || i === segs.length - 1) {
        seg = segs[i];
        break;
      }
    }
    const t = seg.len ? Math.max(0, Math.min(1, (dist - seg.start) / seg.len)) : 0;
    const gx = seg.x + seg.dx * t;
    const gy = seg.y + seg.dy * t;
    ball.centerX = gx;
    const half = ball.cell * ball.spec.size / 2;
    const angle = shapeAngle(ball);
    ball.el.style.transform = 'translate(' + (gx * ball.cell - half).toFixed(1) + 'px, ' +
      (gy * ball.cell - half - ball.hop * ball.cell).toFixed(1) + 'px) rotate(' + angle.toFixed(1) + 'deg)';
    let sx = 1;
    let sy = 1;
    if (ball.squash > 0) {
      const k = Math.min(1, ball.squash / 0.16);
      sx = 1 + 0.15 * k;
      sy = 1 - 0.15 * k;
    } else {
      const stretch = Math.min(0.05, Math.abs(ball.hopVel) * 0.0015);
      sy = 1 + stretch;
      sx = 1 - stretch * 0.5;
    }
    ball.svg.style.transform = 'scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    ball.el.style.opacity = '1';
  }

  function layoutBall(ball) {
    const width = mobileQuery.matches ? 240 : 504;
    ball.routeWidth = width;
    ball.cell = footer.clientWidth / width;
    ball.el.style.width = (ball.cell * ball.spec.size) + 'px';
    ball.el.style.height = (ball.cell * ball.spec.size) + 'px';
    const built = buildSegments(offsetRoute(extendedRoutes[width], ball.spec, 0, 0, 0));
    ball.travel = ball.progress * built.total;
    updateGeometry(ball);
    placeBall(ball);
  }

  function currentSlope(ball) {
    const dist = ball.progress * ball.total;
    for (let i = 0; i < ball.segments.length; i++) {
      if (dist <= ball.segments[i].start + ball.segments[i].len) return ball.segments[i].slope;
    }
    return 0;
  }

  function minGap(a, b) {
    return (a.spec.size + b.spec.size) * 0.5 + 12;
  }

  function ballRadius(ball) {
    if (ball.spec.className === 'footer-ball-circle') return ball.spec.size / 2;
    if (ball.spec.className === 'footer-ball-square') return ball.spec.size * 0.71;
    return ball.spec.size * 0.67;
  }

  function positionAt(ball, progress) {
    const segs = ball.segments;
    if (!segs.length) return [0, 0];
    const dist = progress * ball.total;
    let seg = segs[segs.length - 1];
    for (let i = 0; i < segs.length; i++) {
      if (dist <= segs[i].start + segs[i].len || i === segs.length - 1) {
        seg = segs[i];
        break;
      }
    }
    const t = seg.len ? Math.max(0, Math.min(1, (dist - seg.start) / seg.len)) : 0;
    return [seg.x + seg.dx * t, seg.y + seg.dy * t];
  }

  function resolvePair(a, b, needCells) {
    const pa = positionAt(a, a.progress);
    const pb = positionAt(b, b.progress);
    const dist = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
    if (dist >= needCells) return false;
    const deficit = needCells - dist;
    const pushA = (deficit * 0.7) / Math.max(1, a.total);
    const pushB = (deficit * 0.7) / Math.max(1, b.total);
    if (a.progress > 0) a.progress = Math.max(0, a.progress - pushA);
    if (b.progress < 1) b.progress = Math.min(1, b.progress + pushB);
    if (a.progress === 0 && b.progress === 1) return false;
    return true;
  }

  function separateBalls() {
    for (let pass = 0; pass < 4; pass++) {
      let changed = false;
      const order = balls.slice().sort(function (a, b) { return a.progress - b.progress; });
      for (let i = 1; i < order.length; i++) {
        const behind = order[i - 1];
        const ahead = order[i];
        const gap = minGap(behind, ahead) / Math.min(behind.total, ahead.total);
        if (ahead.progress - behind.progress < gap) {
          const push = gap - (ahead.progress - behind.progress);
          if (behind.progress > 0) behind.progress = Math.max(0, behind.progress - push);
          else ahead.progress = Math.min(1, ahead.progress + push);
          if (ahead.progress - behind.progress < gap) {
            behind.progress = Math.max(0, ahead.progress - gap);
          }
          changed = true;
        }
      }
      for (let i = 0; i < order.length; i++) {
        for (let j = i + 1; j < order.length; j++) {
          const a = order[i];
          const b = order[j];
          const need = ballRadius(a) + ballRadius(b) + 8;
          if (resolvePair(a, b, need)) changed = true;
        }
      }
      if (!changed) break;
    }
  }

  let lastTime = 0;
  let frameId = null;
  let visible = false;

  function frame(now) {
    if (!visible) return;
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];
      if (ball.squash > 0) ball.squash = Math.max(0, ball.squash - dt);
      const slope = currentSlope(ball);
      const baseSpeed = ball.spec.baseSpeed * ball.speedFactor;
      ball.speed += slope * 17 * dt * ball.speedFactor;
      ball.speed += (baseSpeed - ball.speed) * 0.09 * dt;
      if (ball.speed < 4.5) ball.speed = 4.5;
      else if (ball.speed > 24) ball.speed = 24;
      const step = ball.speed * dt;
      ball.travel += step;
      ball.progress += step / ball.total;

      const inZone = ball.centerX > ball.marginX && ball.centerX < ball.routeWidth - ball.marginX;
      if (inZone) {
        if (ball.hop === 0 && ball.hopVel === 0) {
          ball.hopVel = launchVelocity(ball, 0) * ball.bounceScale;
        }
        ball.hopVel -= 110 * dt;
        ball.hop += ball.hopVel * dt;
        if (ball.hop <= 0) {
          const impact = Math.abs(ball.hopVel);
          ball.hop = 0;
          ball.bounceScale = 0.95 + Math.random() * 0.1;
          ball.hopVel = launchVelocity(ball, 0) * ball.bounceScale;
          if (impact > 8) ball.squash = 0.16;
        }
      } else if (ball.hop > 0) {
        ball.hopVel -= 220 * dt;
        ball.hop += ball.hopVel * dt;
        if (ball.hop <= 0) {
          ball.hop = 0;
          ball.hopVel = 0;
        }
      } else {
        ball.hop = 0;
        ball.hopVel = 0;
      }

      if (ball.progress >= 1) {
        ball.progress -= 1;
        ball.travel = ball.progress * ball.total;
        ball.speedFactor = 0.9 + Math.random() * 0.2;
        ball.speed = ball.spec.baseSpeed * ball.speedFactor;
        ball.hop = 0;
        ball.bounceScale = 1;
        ball.hopVel = 0;
        ball.squash = 0;
      }
    }

    for (let i = 0; i < balls.length; i++) updateGeometry(balls[i]);
    separateBalls();
    for (let i = 0; i < balls.length; i++) placeBall(balls[i]);
    frameId = requestAnimationFrame(frame);
  }

  function start() {
    if (frameId || reduceMotion.matches) return;
    lastTime = 0;
    frameId = requestAnimationFrame(frame);
  }

  function stop() {
    if (frameId) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
  }

  const initialPhases = [0.08, 0.41, 0.74].map(function (v) {
    return Math.max(0.02, Math.min(0.96, v + (Math.random() - 0.5) * 0.14));
  });
  for (let i = initialPhases.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = initialPhases[i];
    initialPhases[i] = initialPhases[j];
    initialPhases[j] = t;
  }
  balls.forEach(function (ball, i) {
    ball.progress = initialPhases[i];
    ball.speedFactor = 0.94 + Math.random() * 0.12;
    ball.speed = ball.spec.baseSpeed * ball.speedFactor;
    ball.hopVel = launchVelocity(ball, ball.hop);
  });
  balls.forEach(layoutBall);
  assignColors();

  new MutationObserver(assignColors).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-mode']
  });

  if (reduceMotion.matches) {
    balls.forEach(function (ball) { ball.el.style.display = 'none'; });
    return;
  }

  const footerObserver = new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) start();
    else stop();
  }, { rootMargin: '120px' });

  footerObserver.observe(footer);
  window.addEventListener('resize', function () {
    balls.forEach(layoutBall);
  });
})();

(function () {
  const target = document.querySelector('.footer-commit-time');
  if (!target) return;
  const api = 'https://api.github.com/search/commits?q=author:aurumz-rgb&sort=committer-date&order=desc&per_page=1';
  const cacheKey = 'latestProfileCommit';
  let cached = null;
  try {
    cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
  } catch (e) {
    cached = null;
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  if (cached && cached.text) {
    target.textContent = cached.text;
    if (Date.now() - cached.ts < 300000) return;
  }

  fetch(api, { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (res) {
      if (!res.ok) throw new Error('request failed');
      return res.json();
    })
    .then(function (data) {
      const items = data && data.items;
      if (!Array.isArray(items) || !items.length) return;
      const commit = items[0].commit || {};
      const iso = commit.committer ? commit.committer.date : commit.author && commit.author.date;
      const text = formatDate(iso);
      if (!text) return;
      target.textContent = text;
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ text: text, ts: Date.now() }));
      } catch (e) {
      }
    })
    .catch(function () {});
})();
