/* =============================================
   SCROLL-DRIVEN DOOR OPENING — JavaScript
   Pure vanilla JS with requestAnimationFrame
   Doors open smoothly as user scrolls down
   ============================================= */

(function () {
  'use strict';

  // ── Respect reduced motion ──
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  // ── Smooth easing ──
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  // ── Clamp utility ──
  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  // ── Build the overlay DOM ──
  function createOverlay() {
    var el = document.createElement('div');
    el.className = 'door-overlay';
    el.id = 'door-overlay';
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('role', 'presentation');

    el.innerHTML =
      '<div class="door-overlay__backdrop"></div>' +
      '<div class="door-overlay__rays"></div>' +
      '<div class="door-overlay__light"></div>' +
      '<div class="door-overlay__seam"></div>' +
      '<div class="door-overlay__scene">' +
        // Left door
        '<div class="door-overlay__panel door-overlay__panel--left">' +
          '<div class="door-overlay__surface"></div>' +
          '<div class="door-overlay__edge"></div>' +
          '<div class="door-overlay__edge-glow"></div>' +
          '<div class="door-overlay__handle-wrap">' +
            '<img class="door-overlay__product-handle" src="door handle for animation.png" alt="Door Handle">' +
          '</div>' +
        '</div>' +
        // Right door
        '<div class="door-overlay__panel door-overlay__panel--right">' +
          '<div class="door-overlay__surface"></div>' +
          '<div class="door-overlay__edge"></div>' +
          '<div class="door-overlay__edge-glow"></div>' +
          '<div class="door-overlay__handle-wrap">' +
            '<img class="door-overlay__product-handle" src="door handle for animation.png" alt="Door Handle">' +
          '</div>' +
        '</div>' +
      '</div>' +
      // Brand mark
      '<div class="door-overlay__brand">' +
        '<div class="door-overlay__brand-inner">' +
          '<svg class="door-overlay__svg-logo" viewBox="0 0 460 90" xmlns="http://www.w3.org/2000/svg">' +
            '<defs>' +
              '<linearGradient id="luxuryGold" x1="0%" y1="0%" x2="100%" y2="100%">' +
                '<stop offset="0%" stop-color="#E8C66A" />' +
                '<stop offset="30%" stop-color="#FDF1B0" />' +
                '<stop offset="70%" stop-color="#C49A3C" />' +
                '<stop offset="100%" stop-color="#8A6420" />' +
              '</linearGradient>' +
              '<filter id="logo-shadow" x="-20%" y="-20%" width="140%" height="140%">' +
                '<feDropShadow dx="0" dy="6" stdDeviation="12" flood-color="#000000" flood-opacity="0.9"/>' +
              '</filter>' +
            '</defs>' +
            '<text x="50%" y="55%" text-anchor="middle" dominant-baseline="middle" font-family="\'Hanken Grotesk\', sans-serif" font-weight="700" font-size="46" letter-spacing="16" fill="url(#luxuryGold)" filter="url(#logo-shadow)">DEEP JAGAT</text>' +
          '</svg>' +
          '<div class="door-overlay__tagline">PREMIUM LOCKS & ARCHITECTURAL HARDWARE</div>' +
        '</div>' +
      '</div>' +
      // Scroll hint
      '<div class="door-overlay__scroll-hint">' +
        '<div class="door-overlay__scroll-pulse">↓</div>' +
        '<span class="door-overlay__scroll-text">SCROLL TO ENTER</span>' +
      '</div>';

    return el;
  }

  // ── Initialize ──
  function init() {
    // Create & inject elements
    var overlay = createOverlay();

    // The overlay is fixed, so it goes into body directly
    document.body.appendChild(overlay);
    document.documentElement.classList.add('door-scroll-active');
    document.body.classList.add('door-scroll-active');

    // Grab elements for animation
    var leftPanel = overlay.querySelector('.door-overlay__panel--left');
    var rightPanel = overlay.querySelector('.door-overlay__panel--right');
    var light = overlay.querySelector('.door-overlay__light');
    var rays = overlay.querySelector('.door-overlay__rays');
    var seam = overlay.querySelector('.door-overlay__seam');
    var backdrop = overlay.querySelector('.door-overlay__backdrop');
    var brand = overlay.querySelector('.door-overlay__brand');
    var scrollHint = overlay.querySelector('.door-overlay__scroll-hint');
    var leftGlow = leftPanel.querySelector('.door-overlay__edge-glow');
    var rightGlow = rightPanel.querySelector('.door-overlay__edge-glow');
    var scene = overlay.querySelector('.door-overlay__scene');

    // Animation constants
    var MAX_DOOR_ANGLE = 110;
    var MAX_LIGHT_VW = 120;
    var MAX_SCENE_SCALE = 1.1;
    var completed = false;

    // Smoothed value for interpolation (lerp for buttery feel)
    var currentProgress = 0;
    var targetProgress = 0;
    var rafId = null;

    // ── Virtual Scroll (Wheel & Touch) ──
    var touchStartY = 0;
    
    function onWheel(e) {
      if (completed) return;
      e.preventDefault();
      targetProgress += e.deltaY / 1000;
      targetProgress = clamp(targetProgress, 0, 1);
    }
    
    function onTouchStart(e) {
      if (completed) return;
      touchStartY = e.touches[0].clientY;
    }
    
    function onTouchMove(e) {
      if (completed) return;
      var touchY = e.touches[0].clientY;
      var delta = touchStartY - touchY;
      touchStartY = touchY;
      targetProgress += delta / 350; // Increased touch sensitivity for mobile
      targetProgress = clamp(targetProgress, 0, 1);
    }

    // ── Apply visual state for a given progress (0→1) ──
    function applyState(p) {
      var easedDoor = easeOutQuart(p);

      var angle = easedDoor * MAX_DOOR_ANGLE;
      leftPanel.style.transform = 'rotateY(' + (-angle) + 'deg)';
      rightPanel.style.transform = 'rotateY(' + angle + 'deg)';

      var lightWidth = easedDoor * MAX_LIGHT_VW;
      light.style.width = lightWidth + 'vw';
      light.style.opacity = 0; // Removed white light fade

      rays.style.opacity = 0; // Removed rays fade

      var glow = clamp(easedDoor * 2.5, 0, 1);
      leftGlow.style.opacity = glow;
      rightGlow.style.opacity = glow;

      seam.style.opacity = clamp(1 - p * 5, 0, 1);

      var brandOpacity = clamp(1 - p * 3.5, 0, 1);
      var brandScale = 1 - (p * 0.15);
      
      if (p > 0) {
        brand.style.animation = 'none';
        scrollHint.style.animation = 'none';
      }
      
      brand.style.opacity = brandOpacity;
      brand.style.transform = 'translate(-50%, -50%) scale(' + brandScale + ')';

      scrollHint.style.opacity = clamp(1 - p * 6, 0, 1);

      var scaleVal = 1 + easedDoor * (MAX_SCENE_SCALE - 1);
      scene.style.transform = 'scale(' + scaleVal + ')';
      
      backdrop.style.opacity = clamp(1 - easedDoor * 1.5, 0, 1);

      if (p > 0.8) {
        var fadeProgress = (p - 0.8) / 0.2;
        overlay.style.opacity = 1 - fadeProgress;
      } else {
        overlay.style.opacity = 1;
      }
    }

    // ── Render loop with linear interpolation for smooth feel ──
    function renderLoop() {
      currentProgress += (targetProgress - currentProgress) * 0.12;

      if (Math.abs(currentProgress - targetProgress) < 0.001) {
        currentProgress = targetProgress;
      }

      applyState(currentProgress);

      if (currentProgress >= 0.995 && !completed) {
        completed = true;
        cleanup();
        return;
      }

      rafId = requestAnimationFrame(renderLoop);
    }

    // ── Cleanup after animation completes ──
    function cleanup() {
      window.removeEventListener('wheel', onWheel, { passive: false });
      window.removeEventListener('touchstart', onTouchStart, { passive: false });
      window.removeEventListener('touchmove', onTouchMove, { passive: false });
      
      if (rafId) cancelAnimationFrame(rafId);

      // Smooth remove: wait for final fade then destroy
      overlay.style.transition = 'opacity 0.4s ease';
      overlay.style.opacity = '0';

      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        document.documentElement.classList.remove('door-scroll-active');
        document.body.classList.remove('door-scroll-active');
        // Ensure we are exactly at the top
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 450);
    }

    // ── Start ──
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    
    rafId = requestAnimationFrame(renderLoop);

  }

  // ── Kick off when DOM ready ──
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
