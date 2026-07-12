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
      '<div class="door-overlay__floor"></div>' +
      '<div class="door-overlay__scene">' +
        // Left door
        '<div class="door-overlay__panel door-overlay__panel--left">' +
          '<div class="door-overlay__surface"></div>' +
          '<div class="door-overlay__edge"></div>' +
          '<div class="door-overlay__edge-glow"></div>' +
          '<div class="door-overlay__handle-wrap">' +
            '<div class="door-overlay__backplate"></div>' +
            '<div class="door-overlay__handle"></div>' +
          '</div>' +
        '</div>' +
        // Right door
        '<div class="door-overlay__panel door-overlay__panel--right">' +
          '<div class="door-overlay__surface"></div>' +
          '<div class="door-overlay__edge"></div>' +
          '<div class="door-overlay__edge-glow"></div>' +
          '<div class="door-overlay__handle-wrap">' +
            '<div class="door-overlay__backplate"></div>' +
            '<div class="door-overlay__handle"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      // Brand mark
      '<div class="door-overlay__brand">' +
        '<img src="images/logo.png" alt="Deep Jagat" class="site-logo-large">' +
      '</div>' +
      // Scroll hint
      '<div class="door-overlay__scroll-hint">' +
        '<span class="door-overlay__scroll-text">Scroll to Enter</span>' +
        '<span class="door-overlay__scroll-arrow"></span>' +
      '</div>';

    return el;
  }

  // ── Create the scroll spacer ──
  function createSpacer() {
    var spacer = document.createElement('div');
    spacer.className = 'door-scroll-spacer';
    spacer.id = 'door-scroll-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    return spacer;
  }

  // ── Initialize ──
  function init() {
    // Create & inject elements
    var overlay = createOverlay();
    var spacer = createSpacer();

    // The spacer goes as the very first child of body
    // The overlay is fixed, so it goes into body directly
    document.body.insertBefore(spacer, document.body.firstChild);
    document.body.appendChild(overlay);
    document.documentElement.classList.add('door-scroll-active');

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

    // ── Read scroll progress from spacer ──
    function getScrollProgress() {
      var spacerRect = spacer.getBoundingClientRect();
      var spacerHeight = spacer.offsetHeight;
      var viewH = window.innerHeight;

      // Progress is 0 when spacer top is at viewport top,
      // and 1 when spacer bottom reaches viewport bottom
      var scrolled = -spacerRect.top;
      var totalScroll = spacerHeight - viewH;

      if (totalScroll <= 0) return 0;
      return clamp(scrolled / totalScroll, 0, 1);
    }

    // ── Apply visual state for a given progress (0→1) ──
    function applyState(p) {
      // Eased progress for door angle (smoother feel)
      var easedDoor = easeOutQuart(p);

      // Door rotation
      var angle = easedDoor * MAX_DOOR_ANGLE;
      leftPanel.style.transform = 'rotateY(' + (-angle) + 'deg)';
      rightPanel.style.transform = 'rotateY(' + angle + 'deg)';

      // Golden light expands from center
      var lightWidth = easedDoor * MAX_LIGHT_VW;
      light.style.width = lightWidth + 'vw';
      light.style.opacity = clamp(easedDoor * 1.8, 0, 1);

      // Volumetric rays
      rays.style.opacity = clamp(easedDoor * 0.7, 0, 0.5);

      // Edge glow
      var glow = clamp(easedDoor * 2.5, 0, 1);
      leftGlow.style.opacity = glow;
      rightGlow.style.opacity = glow;

      // Seam fades quickly
      seam.style.opacity = clamp(1 - p * 5, 0, 1);

      // Brand fades out in the first 30% of scroll
      var brandOpacity = clamp(1 - p * 3.5, 0, 1);
      var brandScale = 1 - (p * 0.15);
      brand.style.opacity = brandOpacity;
      brand.style.transform = 'translate(-50%, -50%) scale(' + brandScale + ')';

      // Scroll hint fades out even faster
      scrollHint.style.opacity = clamp(1 - p * 6, 0, 1);

      // Subtle camera push-in
      var scaleVal = 1 + easedDoor * (MAX_SCENE_SCALE - 1);
      scene.style.transform = 'scale(' + scaleVal + ')';

      // Backdrop fades in last 20%
      if (p > 0.8) {
        var fadeProgress = (p - 0.8) / 0.2;
        overlay.style.opacity = 1 - fadeProgress;
      } else {
        overlay.style.opacity = 1;
      }
    }

    // ── Render loop with linear interpolation for smooth feel ──
    function renderLoop() {
      // Lerp current toward target (0.1 = smooth, 0.15 = responsive)
      currentProgress += (targetProgress - currentProgress) * 0.12;

      // Snap if very close
      if (Math.abs(currentProgress - targetProgress) < 0.001) {
        currentProgress = targetProgress;
      }

      applyState(currentProgress);

      // Check completion
      if (currentProgress >= 0.995 && !completed) {
        completed = true;
        cleanup();
        return;
      }

      rafId = requestAnimationFrame(renderLoop);
    }

    // ── Scroll handler (passive, just sets target) ──
    function onScroll() {
      targetProgress = getScrollProgress();
    }

    // ── Cleanup after animation completes ──
    function cleanup() {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);

      // Smooth remove: wait for final fade then destroy
      overlay.style.transition = 'opacity 0.4s ease';
      overlay.style.opacity = '0';

      setTimeout(function () {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (spacer.parentNode) spacer.parentNode.removeChild(spacer);
        document.documentElement.classList.remove('door-scroll-active');
        // Scroll to actual content top
        window.scrollTo({ top: 0, behavior: 'instant' });
      }, 450);
    }

    // ── Start ──
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(renderLoop);

    // Initial state (scroll may already be > 0 on reload)
    onScroll();
  }

  // ── Kick off when DOM ready ──
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
