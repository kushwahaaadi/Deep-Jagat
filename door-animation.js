/* =============================================
   DOOR ANIMATION — JavaScript
   Premium luxury cinematic door opening
   Uses GSAP for all animations
   ============================================= */

(function () {
  'use strict';

  // ── Guard: Skip if animation already played this session ──
  if (sessionStorage.getItem('doorAnimPlayed')) {
    return;
  }

  // ── Guard: Skip for reduced motion preference ──
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sessionStorage.setItem('doorAnimPlayed', '1');
    return;
  }

  // ── Wait for GSAP to be available ──
  function waitForGSAP(callback) {
    if (typeof gsap !== 'undefined') {
      callback();
    } else {
      var checkInterval = setInterval(function () {
        if (typeof gsap !== 'undefined') {
          clearInterval(checkInterval);
          callback();
        }
      }, 50);
    }
  }

  // ── Build the overlay DOM ──
  function createOverlayDOM() {
    var overlay = document.createElement('div');
    overlay.className = 'door-overlay';
    overlay.id = 'door-animation-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('role', 'presentation');

    overlay.innerHTML =
      '<div class="door-backdrop"></div>' +
      '<div class="door-light-rays"></div>' +
      '<div class="door-light"></div>' +
      '<div class="door-seam"></div>' +
      '<div class="door-scene">' +
        // LEFT door
        '<div class="door-panel door-panel--left">' +
          '<div class="door-surface"></div>' +
          '<div class="door-edge"></div>' +
          '<div class="door-edge-light"></div>' +
          '<div class="door-handle-container">' +
            '<div class="door-handle">' +
              createHandleSVG(false) +
              '<div class="door-handle-shine"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        // RIGHT door
        '<div class="door-panel door-panel--right">' +
          '<div class="door-surface"></div>' +
          '<div class="door-edge"></div>' +
          '<div class="door-edge-light"></div>' +
          '<div class="door-handle-container">' +
            '<div class="door-handle">' +
              createHandleSVG(true) +
              '<div class="door-handle-shine"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="door-brand">' +
        '<div class="door-brand__name">Deep Jagat</div>' +
        '<div class="door-brand__tagline">Premium Hardware</div>' +
      '</div>';

    return overlay;
  }

  // ── Generate ornate brass handle SVG ──
  function createHandleSVG(mirrored) {
    var transform = mirrored ? ' transform="scale(-1,1)" transform-origin="center"' : '';
    return '<svg viewBox="0 0 40 200" xmlns="http://www.w3.org/2000/svg"' + transform + '>' +
      '<defs>' +
        '<linearGradient id="brassGrad' + (mirrored ? 'R' : 'L') + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#d4a84b"/>' +
          '<stop offset="25%" stop-color="#c49a3c"/>' +
          '<stop offset="50%" stop-color="#e8c66a"/>' +
          '<stop offset="75%" stop-color="#b8892e"/>' +
          '<stop offset="100%" stop-color="#a07828"/>' +
        '</linearGradient>' +
        '<linearGradient id="brassDark' + (mirrored ? 'R' : 'L') + '" x1="0" y1="0" x2="1" y2="0">' +
          '<stop offset="0%" stop-color="#8a6420"/>' +
          '<stop offset="50%" stop-color="#a07828"/>' +
          '<stop offset="100%" stop-color="#6d5018"/>' +
        '</linearGradient>' +
      '</defs>' +
      // Top finial
      '<ellipse cx="20" cy="12" rx="6" ry="6" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.5"/>' +
      '<polygon points="16,12 20,4 24,12" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.4"/>' +
      // Top ornate cap
      '<rect x="14" y="16" width="12" height="6" rx="2" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.5"/>' +
      '<rect x="16" y="22" width="8" height="4" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')"/>' +
      // Upper decorative bulb
      '<ellipse cx="20" cy="34" rx="8" ry="7" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.5"/>' +
      '<ellipse cx="20" cy="34" rx="5" ry="4" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.3"/>' +
      // Neck
      '<rect x="17" y="40" width="6" height="8" rx="1" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')"/>' +
      // Backplate
      '<rect x="12" y="48" width="16" height="104" rx="8" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.8"/>' +
      '<rect x="15" y="52" width="10" height="96" rx="5" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.15"/>' +
      // Grip bars (horizontal ridges)
      '<rect x="14" y="60" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="70" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="80" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="90" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="100" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="110" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="120" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="130" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      '<rect x="14" y="140" width="12" height="2" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.25"/>' +
      // Lower neck
      '<rect x="17" y="152" width="6" height="8" rx="1" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')"/>' +
      // Lower decorative bulb
      '<ellipse cx="20" cy="167" rx="8" ry="7" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.5"/>' +
      '<ellipse cx="20" cy="167" rx="5" ry="4" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')" opacity="0.3"/>' +
      // Bottom cap
      '<rect x="16" y="174" width="8" height="4" rx="1" fill="url(#brassDark' + (mirrored ? 'R' : 'L') + ')"/>' +
      '<rect x="14" y="178" width="12" height="6" rx="2" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.5"/>' +
      // Bottom finial
      '<ellipse cx="20" cy="190" rx="6" ry="6" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.5"/>' +
      '<polygon points="16,190 20,198 24,190" fill="url(#brassGrad' + (mirrored ? 'R' : 'L') + ')" stroke="#6d5018" stroke-width="0.4"/>' +
    '</svg>';
  }

  // ── Run the cinematic animation sequence ──
  function runAnimation(overlay) {
    var leftDoor = overlay.querySelector('.door-panel--left');
    var rightDoor = overlay.querySelector('.door-panel--right');
    var leftHandle = leftDoor.querySelector('.door-handle-container');
    var rightHandle = rightDoor.querySelector('.door-handle-container');
    var leftShine = leftDoor.querySelector('.door-handle-shine');
    var rightShine = rightDoor.querySelector('.door-handle-shine');
    var doorLight = overlay.querySelector('.door-light');
    var doorLightRays = overlay.querySelector('.door-light-rays');
    var leftEdgeLight = leftDoor.querySelector('.door-edge-light');
    var rightEdgeLight = rightDoor.querySelector('.door-edge-light');
    var doorScene = overlay.querySelector('.door-scene');
    var doorBrand = overlay.querySelector('.door-brand');
    var doorSeam = overlay.querySelector('.door-seam');
    var doorBackdrop = overlay.querySelector('.door-backdrop');

    // Master timeline
    var tl = gsap.timeline({
      onComplete: function () {
        // Cleanup: remove overlay from DOM
        if (overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
        document.body.classList.remove('door-animation-active');
        // Mark as played
        sessionStorage.setItem('doorAnimPlayed', '1');
      }
    });

    // ── Phase 1: Brief pause with closed doors (0.4s) ──
    tl.to({}, { duration: 0.4 });

    // ── Phase 2: Handle interaction (0.3s) ──
    // Handles rotate slightly inward as if being pulled
    tl.to(leftHandle, {
      rotateZ: -8,
      duration: 0.15,
      ease: 'power2.in'
    }, '+=0');

    tl.to(rightHandle, {
      rotateZ: 8,
      duration: 0.15,
      ease: 'power2.in'
    }, '<');

    // Metallic shine sweeps across handles
    tl.to(leftShine, {
      opacity: 0.8,
      y: '-100%',
      duration: 0.25,
      ease: 'power1.inOut'
    }, '<');

    tl.to(rightShine, {
      opacity: 0.8,
      y: '-100%',
      duration: 0.25,
      ease: 'power1.inOut'
    }, '<');

    // Shine fades
    tl.to([leftShine, rightShine], {
      opacity: 0,
      duration: 0.1
    });

    // Handle settles back
    tl.to([leftHandle, rightHandle], {
      rotateZ: 0,
      duration: 0.12,
      ease: 'power2.out'
    }, '-=0.05');

    // ── Phase 3: Doors open with 3D perspective (2s) ──
    // The doors rotate outward from their outer hinges
    tl.to(leftDoor, {
      rotateY: -110,
      duration: 2.2,
      ease: 'power3.inOut'
    }, '+=0.05');

    tl.to(rightDoor, {
      rotateY: 110,
      duration: 2.2,
      ease: 'power3.inOut'
    }, '<');

    // Brand text fades as doors start opening
    tl.to(doorBrand, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in'
    }, '<');

    // Center seam fades
    tl.to(doorSeam, {
      opacity: 0,
      duration: 0.3,
      ease: 'none'
    }, '<');

    // ── Phase 4: Interior golden light (synced with door opening) ──
    tl.to(doorLight, {
      width: '100vw',
      opacity: 1,
      duration: 1.8,
      ease: 'power2.out'
    }, '<+=0.15');

    tl.to(doorLightRays, {
      opacity: 0.6,
      duration: 1.4,
      ease: 'power2.out'
    }, '<');

    // Edge glow on inner door edges
    tl.to([leftEdgeLight, rightEdgeLight], {
      opacity: 1,
      duration: 0.8,
      ease: 'power2.out'
    }, '<+=0.1');

    // ── Phase 5: Camera push-in (subtle zoom forward) ──
    tl.to(doorScene, {
      scale: 1.06,
      duration: 2.2,
      ease: 'power2.inOut'
    }, '<-=0.1');

    // ── Phase 6: Fade out the entire overlay ──
    tl.to(overlay, {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.inOut'
    }, '-=0.5');

    // Also fade the backdrop
    tl.to(doorBackdrop, {
      opacity: 0,
      duration: 0.5,
      ease: 'power2.in'
    }, '<');

    // Fade the light effects out
    tl.to([doorLight, doorLightRays], {
      opacity: 0,
      duration: 0.4,
      ease: 'power2.in'
    }, '<');
  }

  // ── Initialize ──
  function init() {
    // Lock scrolling
    document.body.classList.add('door-animation-active');

    // Create and insert overlay
    var overlay = createOverlayDOM();
    document.body.appendChild(overlay);

    // Wait for the door texture image to load, then start animation
    var img = new Image();
    img.onload = function () {
      waitForGSAP(function () {
        runAnimation(overlay);
      });
    };
    img.onerror = function () {
      // If image fails to load, still run animation (CSS bg may have loaded)
      waitForGSAP(function () {
        runAnimation(overlay);
      });
    };
    img.src = 'images/door_texture.png';
  }

  // ── Kick off when DOM is ready ──
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
