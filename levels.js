const loaderOverlay = document.getElementById('loaderOverlay');

// Hide loader after 1 second
setTimeout(() => {
  loaderOverlay.style.display = 'none';
}, 1000);

// Simple JS-only position overrides you can edit at runtime.
// Set pixel values (number) or CSS strings ('120px', '10%') or null to use computed defaults.
// Example to override: window.TOOL_POSITIONS = { nitric: { left: 1200, top: 720 }, chuck: { left: 120, top: 480 } };
window.TOOL_POSITIONS = window.TOOL_POSITIONS || {
  nitric: { left: 2500, top: 650, right: null, bottom: null },
  chuck: { left: null, top: null, right: null, bottom: null }
};

// Global helper to reliably activate the correct UI button for a tool name.
// Works whether the identifier is on the <img> or the <button> element.
function activateButtonForTool(toolName) {
  try {
    // clear any leftover .active on buttons or imgs in the container
    try { document.querySelectorAll('.btn-container .active').forEach(el => el.classList.remove('active')); } catch (e) { }
    const MAP = {
      rub: 'img[src*="rubbtn"]',
      chuck: 'img[src*="chuckbtn"]',
      crayon: 'img[src*="crayonbtn"]',
      gum: '#btnGumImg',
      nitric: '#btnNitricImg',
      foam: '#btnFoamWrapper',
      roller: '#btnRollerWrapper'
    };
    const sel = MAP[toolName];
    if (!sel) return null;
    let el = null;
    try { el = document.querySelector(sel); } catch (e) { el = null; }
    if (!el) return null;
    if (el.tagName && el.tagName.toLowerCase() === 'img') {
      const btn = el.closest('button');
      if (btn) return btn.classList.add('active');
      return el.classList.add('active');
    }
    if (el.tagName && el.tagName.toLowerCase() === 'button') {
      return el.classList.add('active');
    }
    const maybeBtn = el.closest && el.closest('button');
    if (maybeBtn) return maybeBtn.classList.add('active');
  } catch (e) { /* ignore */ }
}

/* GIF helper: show a small gif next to the tool, and a stone-specific gif when it reaches the stone.
   This is non-invasive: it creates/updates `#toolGif` and `#stoneToolGif` elements under document.body/stoneWrapper.
*/
function ensureGifElements() {
  try {
    if (!document.getElementById('toolGif')) {
      const el = document.createElement('div');
      el.id = 'toolGif';
      // class allows CSS control: .tool-gif and modifiers like .tool-gif--rub
      el.className = 'tool-gif';
      el.style.position = 'absolute';
      el.style.pointerEvents = 'none';
      el.style.zIndex = '10000';
      el.style.display = 'none';
      const img = document.createElement('img'); img.id = 'toolGifImg'; img.className = 'tool-gif__img'; el.appendChild(img);
      document.body.appendChild(el);
    }
    if (!document.getElementById('stoneToolGif')) {
      const el = document.createElement('div');
      el.id = 'stoneToolGif';
      // class allows CSS control: .stone-tool-gif and modifiers like .stone-tool-gif--foam
      el.className = 'stone-tool-gif';
      el.style.position = 'absolute';
      el.style.pointerEvents = 'none';
      el.style.zIndex = '5000';
      el.style.display = 'none';
      const img = document.createElement('img'); img.id = 'stoneToolGifImg'; img.className = 'stone-tool-gif__img'; el.appendChild(img);
      // append to body so it's not affected by #stoneWrapper img rules and can be positioned using viewport coords
      try { document.body.appendChild(el); } catch (e) { try { (document.querySelector('body') || document.documentElement).appendChild(el); } catch (e) { } }
    }
  } catch (e) { /* ignore */ }
}

function showToolGif(name, anchorEl) {
  try {
    ensureGifElements();
    const el = document.getElementById('toolGif');
    const img = document.getElementById('toolGifImg');
    if (!el || !img) return;
    // map names to gif asset (use same gif for tool and stone as requested)
    const map = {
      rub: './assets/Button.gif',
      chuck: './assets/Button.gif',
      crayon: './assets/Button.gif',
      gum: './assets/Button.gif',
      nitric: './assets/Button.gif',
      foam: './assets/Button.gif',
      roller: './assets/Button.gif'
    };
    const src = map[name] || './assets/Button.gif';
    img.src = src;
    // mark the element so CSS can target per-tool sizes/positions
    try { el.dataset.tool = name; el.className = 'tool-gif tool-gif--' + name; img.className = 'tool-gif__img'; } catch (e) { }
    // position near anchor element if provided, otherwise center-top
    let left = window.innerWidth / 2; let top = 120;
    if (anchorEl && anchorEl.getBoundingClientRect) {
      const r = anchorEl.getBoundingClientRect();
      left = r.left + (r.width / 2);
      top = r.top - 60;
    }
    el.style.left = left + 'px'; el.style.top = top + 'px';
    try { el.classList.add('show'); el.style.opacity = '1'; } catch (e) { }
  } catch (e) { /* ignore */ }
}

function hideToolGif() {
  try { const el = document.getElementById('toolGif'); if (el) { try { el.classList.remove('show'); } catch (e) { } el.style.opacity = '0'; } } catch (e) { }
}

// Per-tool inline overrides for stone GIFs. These are applied as CSS custom properties
// on the container so they take effect even if external CSS is complex or uses !important.
const STONE_GIF_OVERRIDES = {
  rub: { width: 110, offsetX: 0, offsetY: 0 },
  chuck: { width: 380, offsetX: 0, offsetY: 0 },
  crayon: { width: 420, offsetX: 0, offsetY: 0 },
  gum: { width: 180, offsetX: 0, offsetY: 0 },
  nitric: { width: 200, offsetX: 0, offsetY: 0 },
  foam: { width: 360, offsetX: 0, offsetY: 0 },
  roller: { width: 520, offsetX: 0, offsetY: 0 }
};

function showStoneGif(name) {
  try {
    ensureGifElements();
    const el = document.getElementById('stoneToolGif');
    const img = document.getElementById('stoneToolGifImg');
    if (!el || !img) return;
    const map = {
      rub: './assets/Button.gif',
      chuck: './assets/Button.gif',
      crayon: './assets/Button.gif',
      gum: './assets/Button.gif',
      nitric: './assets/Button.gif',
      foam: './assets/Button.gif',
      roller: './assets/Button.gif'
    };
    img.src = map[name] || './assets/Button.gif';
    // center on stone (resolve stone wrapper at runtime). If not found, center in viewport.
    try {
      const sWrap = document.getElementById('stoneWrapper') || document.querySelector('div[style*="left: 300px; top: -80px"]');
      if (sWrap && sWrap.getBoundingClientRect) {
        const r = sWrap.getBoundingClientRect();
        el.style.left = (r.left + (r.width / 2)) + 'px';
        el.style.top = (r.top + (r.height / 2)) + 'px';
      } else {
        // fallback: center in viewport
        el.style.left = (window.innerWidth / 2) + 'px';
        el.style.top = (Math.max(120, window.innerHeight / 2)) + 'px';
      }
      try { el.dataset.tool = name; el.className = 'stone-tool-gif stone-tool-gif--' + name; img.className = 'stone-tool-gif__img'; } catch (e) { }
      try {
        // Apply inline CSS custom properties from overrides map so they win over complex stylesheet rules
        const o = (STONE_GIF_OVERRIDES && STONE_GIF_OVERRIDES[name]) || {};
        if (o && typeof o.width !== 'undefined') el.style.setProperty('--stone-gif-width', (o.width + 'px'));
        if (o && typeof o.offsetX !== 'undefined') el.style.setProperty('--stone-gif-offset-x', (o.offsetX + 'px'));
        if (o && typeof o.offsetY !== 'undefined') el.style.setProperty('--stone-gif-offset-y', (o.offsetY + 'px'));
        el.classList.add('show'); el.style.opacity = '1';
      } catch (e) { }
    } catch (e) { /* ignore */ }
  } catch (e) { /* ignore */ }
}

function hideStoneGif() { try { const el = document.getElementById('stoneToolGif'); if (el) { try { el.classList.remove('show'); } catch (e) { } el.style.opacity = '0'; } } catch (e) { } }


// More robust helper: nudge the nitric wrapper left by `px` pixels.
// - If the element exists, tries immediately and will retry a few times (in case GSAP or other code repositions it).
// - If the element doesn't exist after retries, it updates TOOL_POSITIONS.nitric.left as a bias for future creation.
window.nudgeNitricLeft = function (px, opts) {
  try {
    px = Number(px) || 0;
    opts = opts || {};
    const retries = Number(opts.retries || 6);
    const delay = Number(opts.delay || 120);
    let attempts = 0;

    function applyBias() {
      window.TOOL_POSITIONS = window.TOOL_POSITIONS || {};
      window.TOOL_POSITIONS.nitric = window.TOOL_POSITIONS.nitric || {};
      const existing = window.TOOL_POSITIONS.nitric.left;
      if (typeof existing === 'number') {
        window.TOOL_POSITIONS.nitric.left = existing - px;
      } else if (typeof existing === 'string' && existing.endsWith('px')) {
        const n = parseFloat(existing);
        if (!isNaN(n)) window.TOOL_POSITIONS.nitric.left = (n - px) + 'px';
        else window.TOOL_POSITIONS.nitric.left = (window.innerWidth - 800) - px;
      } else {
        // default placement: roughly window width - 800px, then nudge left
        window.TOOL_POSITIONS.nitric.left = (window.innerWidth - 900) - px;
      }
      console.log('nudgeNitricLeft: applied TOOL_POSITIONS bias ->', window.TOOL_POSITIONS.nitric.left);
    }

    function tryOnce() {
      attempts++;
      const el = document.getElementById('nitricWrapper');
      if (el) {
        try {
          // prefer computed left if available
          const cs = getComputedStyle(el);
          let curLeft = (cs && cs.left && cs.left !== 'auto') ? parseFloat(cs.left) : null;
          if (curLeft === null || isNaN(curLeft)) curLeft = el.offsetLeft || 0;
          el.style.position = 'absolute';
          el.style.left = (curLeft - px) + 'px';
          console.log('nudgeNitricLeft: moved existing #nitricWrapper left by', px, '-> new left:', el.style.left);
          return; // done
        } catch (e) { console.warn('nudgeNitricLeft apply failed, will retry', e); }
      }

      if (attempts < retries) {
        setTimeout(tryOnce, delay);
      } else {
        // fallback: set bias for future creation
        applyBias();
      }
    }

    tryOnce();
  } catch (e) { console.warn('nudgeNitricLeft outer failed', e); }
};

function switchLanguage(lang) {
  const body = document.body;
  const langBtns = document.querySelectorAll('.lang-btn');

  langBtns.forEach(btn => btn.classList.remove('active'));

  if (lang === 'ar') {
    body.classList.add('arabic');
    langBtns[1].classList.add('active'); // AR button
  } else {
    body.classList.remove('arabic');
    langBtns[0].classList.add('active'); // EN button
  }
}

// spawnRoller: after foam completes, slide in a roller tool with preview and make it draggable.
function spawnRoller() {
  try {
    const winW = (document.documentElement.clientWidth || window.innerWidth);
    const winH = (document.documentElement.clientHeight || window.innerHeight);
    let roller = document.getElementById('rollerWrapper');
    if (!roller) {
      roller = document.createElement('div');
      roller.id = 'rollerWrapper';
      roller.style.position = 'absolute';
      roller.style.width = '789px';
      roller.style.height = '925px';
      roller.style.display = 'flex';
      roller.style.alignItems = 'center';
      roller.style.justifyContent = 'center';
      roller.style.zIndex = '46';
      const ri = document.createElement('img');
      ri.id = 'rollerImg';
      // prefer a roller asset, but fall back to rub/roller alternatives if missing
      try { ri.src = './assets/roller.png'; } catch (e) { ri.src = './assets/rub.png'; }
      ri.style.width = '789px';
      ri.style.height = '925px';
      ri.style.pointerEvents = 'none';
      ri.onerror = function () { try { this.onerror = null; this.src = './assets/ruberic.png'; } catch (e) { } };
      roller.appendChild(ri);
      document.body.appendChild(roller);
    }

    // create the roller preview (smaller) in the global preview container
    let preview = document.getElementById('rollerPreviewImg');
    if (!preview) {
      preview = document.createElement('img');
      preview.id = 'rollerPreviewImg';
      preview.className = 'tool-preview global';
      preview.style.position = 'absolute';
      preview.style.width = '525.4px';
      preview.style.height = 'auto';
      preview.style.pointerEvents = 'none';
      preview.style.opacity = '0';
      preview.style.zIndex = '4600';
      // Make it display:block so positioning (left/top) can be applied immediately
      preview.style.display = 'block';

      // Fallback chain for preview sources; try each until one loads.
      const previewCandidates = ['./assets/rollerpreviewimg.png', './assets/roller_preview.png', './assets/rub_preview.png', './assets/rub.png'];
      let tryIndex = 0;
      preview.onload = function () {
        console.debug('roller preview loaded:', preview.src);
      };
      preview.onerror = function () {
        try {
          console.warn('roller preview failed to load:', preview.src);
          if (tryIndex < previewCandidates.length - 1) {
            tryIndex++;
            preview.onerror = arguments.callee; // keep the handler
            preview.src = previewCandidates[tryIndex];
            console.debug('trying roller preview fallback:', preview.src);
          } else {
            // all fallbacks failed - hide the preview element but keep it in DOM for debugging
            console.error('All roller preview fallbacks failed. Preview will remain hidden.');
            try { preview.style.display = 'none'; preview.style.opacity = '0'; } catch (e) { }
          }
        } catch (e) { console.warn('roller preview onerror handler failed', e); }
      };
      // start with primary
      preview.src = previewCandidates[0];

      const container = document.getElementById('toolPreviewContainer') || document.body;
      container.appendChild(preview);
      console.debug('roller preview element created and appended to', container.id || 'body');
    }

    // position roller off-screen to the right and slide in
    roller.style.left = (winW + 300) + 'px';
    roller.style.top = Math.max(120, Math.round(winH / 2) - 40) + 'px';
    roller.style.transform = 'translate(-50%, -50%)';
    roller.style.opacity = '0';

    // Keep the preview hidden while the roller is off-screen; we'll position & show it
    // after the roller finishes sliding in so it appears to the right of the roller.
    try {
      if (preview) {
        preview.style.display = 'none';
        preview.style.opacity = '0';
        preview.classList.remove('show');
      }
    } catch (e) { }

    gsap.to(roller, {
      left: (winW - 420) + 'px', opacity: 1, duration: 0.6, ease: 'power2.out', onComplete: function () {
        try {
          // set active tool to roller and then position the preview next to the roller and fade it in
          try { setActiveTool('roller'); } catch (e) { }
          try { if (typeof activateButtonForTool === 'function') activateButtonForTool('roller'); } catch (e) { }
          try {
            if (preview && roller) {
              // Compute a safer position so the preview doesn't get placed off-screen.
              try {
                const wRect = roller.getBoundingClientRect();
                const pRect = preview.getBoundingClientRect();
                const pWidth = (pRect && pRect.width) ? pRect.width : (parseFloat(preview.style.width) || 220);
                // preferred x: just to the right of the roller
                let x = wRect.right + Math.max(60, Math.round(pWidth * 0.25));
                // clamp so the preview center stays within viewport (leave 20px margin)
                const maxCenterX = window.innerWidth - 20 - (pWidth / 2);
                if (x > maxCenterX) x = maxCenterX;
                // compute vertical center of roller
                const y = wRect.top + (wRect.height / 2);
                // apply position (positionPreviewNextTo also handles CSS var overrides, so check those first)
                const leftVar = getComputedStyle(preview).getPropertyValue('--preview-left').trim();
                const rightVar = getComputedStyle(preview).getPropertyValue('--preview-right').trim();
                const topVar = getComputedStyle(preview).getPropertyValue('--preview-top').trim();
                const bottomVar = getComputedStyle(preview).getPropertyValue('--preview-bottom').trim();
                if (!leftVar && !rightVar) preview.style.left = x + 'px';
                if (!topVar && !bottomVar) preview.style.top = y + 'px';
                console.debug('Positioning roller preview at', { src: preview.src, left: preview.style.left, top: preview.style.top, computedX: x, computedY: y });
              } catch (e) { console.warn('roller preview positioning failed', e); }
              preview.style.display = 'block';
              preview.classList.add('show');
              try { gsap.to(preview, { opacity: 1, duration: 0.45 }); } catch (e) { preview.style.opacity = '1'; }
            }
          } catch (e) { }
        } catch (e) { }
      }
    });

    // make draggable
    if (window.Draggable) {
      const rollerDr = Draggable.create(roller, { type: 'x,y', bounds: document.body, inertia: true })[0];
      roller.addEventListener('pointerdown', function (e) { try { rollerDr.startDrag(e); } catch (_) { } }, { passive: false });

      let rollerDone = false;
      const checkRollerToStone = () => {
        try {
          const rRect = roller.getBoundingClientRect();
          const sRect = stoneWrapper.getBoundingClientRect();
          const rCx = rRect.left + rRect.width / 2;
          const rCy = rRect.top + rRect.height / 2;
          const sCx = sRect.left + sRect.width / 2;
          const sCy = sRect.top + sRect.height / 2;
          const dx = rCx - sCx; const dy = rCy - sCy;
          const dist = Math.hypot(dx, dy);
          const thr = Math.max(60, (rRect.width + sRect.width) / 6);
          if (dist < thr && !rollerDone) {
            rollerDone = true;
            try { rollerDr.disable(); } catch (e) { }
            // immediately hide the draggable roller so it doesn't overlap the stone-scoped roller
            try {
              roller.style.pointerEvents = 'none';
              // fade it out quickly so the stoneRoller is the only visible roller
              try { gsap.to(roller, { opacity: 0, duration: 0.12, ease: 'power1.out' }); } catch (e) { roller.style.opacity = '0'; }
              // also hide the global preview immediately
              try { if (preview) { preview.classList.remove('show'); preview.style.opacity = '0'; preview.style.display = 'none'; } } catch (e) { }
            } catch (e) { }

            // create a stone-scoped roller so we can animate bottom->top
            try {
              let stoneRoller = document.getElementById('stoneRollerImg');
              if (!stoneRoller && stoneWrapper) {
                stoneRoller = document.createElement('img');
                stoneRoller.id = 'stoneRollerImg';
                // use same visual as roller image if available
                try { stoneRoller.src = document.getElementById('rollerImg') ? document.getElementById('rollerImg').src : './assets/roller.png'; } catch (e) { stoneRoller.src = './assets/roller.png'; }
                stoneRoller.style.position = 'absolute';
                // start at bottom center of stone
                stoneRoller.style.left = '50%';
                stoneRoller.style.top = '92%';
                stoneRoller.style.transform = 'translate(-50%, 0)';
                // width scaled to stone width so it fits nicely
                try {
                  const sRect = stoneWrapper.getBoundingClientRect();
                  const w = Math.max(100, Math.min(Math.round(sRect.width * 0.6), 700));
                  stoneRoller.style.width = w + 'px';
                } catch (e) { stoneRoller.style.width = '420px'; }
                stoneRoller.style.pointerEvents = 'none';
                stoneRoller.style.zIndex = '55';
                stoneRoller.style.opacity = '0';
                stoneWrapper.appendChild(stoneRoller);
              }

              // animate the stone-scoped roller from bottom to top (one pass)
              if (stoneRoller) {
                gsap.to(stoneRoller, { opacity: 1, duration: 0.22 });
                const sRect = stoneWrapper.getBoundingClientRect();
                const moveY = -(Math.round(sRect.height * 0.7));
                const tlRoll = gsap.timeline();
                tlRoll.to(stoneRoller, { y: moveY, duration: 0.9, ease: 'power1.inOut' })
                  .to(stoneRoller, { y: 0, duration: 0.5, ease: 'power1.inOut' });

                // after the pass, run the shrink + cleanup
                tlRoll.eventCallback('onComplete', function () {
                  try {
                    try { hideToolGif(); showStoneGif('roller'); } catch (e) { }
                    // NOTE: removed visual 'shrink' effect on the drawing overlay per request.
                    // Ensure any accidental transform is cleared so the drawing stays at normal size.
                    try {
                      const gifOverlay = document.getElementById('gifOverlay');
                      if (gifOverlay) {
                        const img = gifOverlay.querySelector('img');
                        if (img) {
                          try { img.style.transformOrigin = '50% 50%'; } catch (e) { }
                          try { gsap.set(img, { scale: 1 }); } catch (e) { img.style.transform = ''; }
                        }
                      }
                    } catch (e) { /* ignore */ }

                    // fade out stoneRoller then remove
                    try { gsap.to(stoneRoller, { opacity: 0, duration: 0.45, delay: 0.25, onComplete: () => { try { stoneRoller.remove(); } catch (e) { } } }); } catch (e) { try { stoneRoller.remove(); } catch (e) { } }

                    // fade out preview and roller, then remove
                    try { if (preview) gsap.to(preview, { opacity: 0, duration: 0.45, onComplete: () => { try { preview.classList.remove('show'); } catch (e) { } } }); } catch (e) { }
                    gsap.to(roller, { x: (document.documentElement.clientWidth || window.innerWidth) + 200, opacity: 0, duration: 0.8, ease: 'power2.in', delay: 0.35, onComplete: () => { try { roller.remove(); } catch (e) { } } });

                  } catch (e) { /* ignore */ }
                });
              } else {
                // fallback: directly shrink + cleanup if stoneRoller couldn't be created
                try {
                  // Clear any transform that may have been applied previously; do NOT shrink.
                  const gifOverlay = document.getElementById('gifOverlay');
                  if (gifOverlay) {
                    const img = gifOverlay.querySelector('img');
                    if (img) {
                      try { img.style.transformOrigin = '50% 50%'; } catch (e) { }
                      try { gsap.set(img, { scale: 1 }); } catch (e) { img.style.transform = ''; }
                    }
                  }
                } catch (e) { }
                try { if (preview) gsap.to(preview, { opacity: 0, duration: 0.45, onComplete: () => { try { preview.classList.remove('show'); } catch (e) { } } }); } catch (e) { }
                gsap.to(roller, { x: (document.documentElement.clientWidth || window.innerWidth) + 200, opacity: 0, duration: 0.8, ease: 'power2.in', delay: 0.35, onComplete: () => { try { roller.remove(); } catch (e) { } } });
              }
            } catch (e) { /* ignore overall */ }
          }
        } catch (e) { /* ignore */ }
      };

      const rollerInterval = setInterval(checkRollerToStone, 250);
      roller.addEventListener('pointerup', () => { try { checkRollerToStone(); clearInterval(rollerInterval); } catch (e) { } }, { passive: true });
    }
  } catch (e) { console.warn('spawnRoller failed', e); }
}

// Small runtime adjustments to keep the glow and dust centered above the stone regardless of DOM ordering
window.addEventListener('DOMContentLoaded', function () {
  try {
    const stoneWrapper = document.getElementById('stoneWrapper') || document.querySelector('div[style*="left: 300px; top: -80px"]');
    if (!stoneWrapper) {
      console.warn('stoneWrapper not found at DOMContentLoaded, glows/dust centering might fail.');
      return;
    }

    // Handle the initial dust image (dustwhite.png)
    const dustWhiteDiv = document.querySelector('div[style*="left: 600px; top: -200px"]');
    const dustWhiteImg = dustWhiteDiv ? dustWhiteDiv.querySelector('img') : null;
    if (dustWhiteImg && dustWhiteImg.parentElement !== stoneWrapper) {
      dustWhiteImg.style.position = 'absolute';
      dustWhiteImg.style.left = '50%';
      dustWhiteImg.style.top = '50%';
      dustWhiteImg.style.transform = 'translate(-50%, -50%)';
      dustWhiteImg.style.pointerEvents = 'none';
      dustWhiteImg.style.opacity = '0'; // Ensure it starts hidden
      dustWhiteImg.style.transition = 'opacity 400ms ease';
      stoneWrapper.appendChild(dustWhiteImg);
      if (dustWhiteDiv.children.length === 0) dustWhiteDiv.remove(); // Remove empty parent
    }

    // Handle the black dust overlay (black.png)
    const dustBlackDiv = document.getElementById('dustWrapper') || document.querySelector('div[style*="left: 400px; top:px"]');
    const dustBlackImg = dustBlackDiv ? dustBlackDiv.querySelector('img') : null;
    if (dustBlackImg && dustBlackImg.parentElement !== stoneWrapper) {
      dustBlackImg.style.position = 'absolute';
      dustBlackImg.style.left = '50%';
      dustBlackImg.style.top = '50%';
      dustBlackImg.style.transform = 'translate(-50%, -50%)';
      dustBlackImg.style.pointerEvents = 'none';
      dustBlackImg.style.opacity = '0'; // Ensure it starts hidden
      dustBlackImg.style.transition = 'opacity 400ms ease';
      stoneWrapper.appendChild(dustBlackImg);
      if (dustBlackDiv.children.length === 0) dustBlackDiv.remove(); // Remove empty parent
    }

  } catch (e) { console.warn('DOM reposition failed', e); }
});

function tryInit(attempt = 0) {
  const MAX_ATTEMPTS = 6;
  const rubWrapper = document.getElementById('rubWrapper');
  const rubImg = document.getElementById('rubImg');
  let rubGlow = rubWrapper ? rubWrapper.querySelector('#rubGlow') : null;

  const stoneImgEl = document.querySelector('img[src*="Stonecopy.png"]') || document.querySelector('img[src*="Stonecopy"]');
  const stoneWrapper = document.getElementById('stoneWrapper') || (stoneImgEl ? stoneImgEl.closest('div') : document.querySelector('div[style*="left: 300px; top: -80px"]'));

  let dustImg = document.querySelector('img[src*="black.png"]');
  if (!dustImg) {
    const dustBlackDiv = document.getElementById('dustWrapper') || document.querySelector('div[style*="left: 400px; top:px"]');
    if (dustBlackDiv) dustImg = dustBlackDiv.querySelector('img');
  }

  const missing = [];
  if (!rubWrapper) missing.push('rubWrapper');
  if (!rubImg) missing.push('rubImg');
  if (!rubGlow) missing.push('rubGlow');
  if (!stoneWrapper) missing.push('stoneWrapper');
  if (!dustImg) missing.push('dustImg (black.png)');
  if (missing.length) {
    if (attempt < MAX_ATTEMPTS) {
      setTimeout(() => tryInit(attempt + 1), 150);
      return;
    }
    console.warn('Required elements missing for GSAP interactions after retries:', missing.join(', '));
    return;
  }

  console.log('GSAP init: elements found, initializing draggable');

  // Use the global activateButtonForTool(toolName) helper defined above

  function setActiveTool(name) {
    // remove .active from any element inside the btn container (buttons or imgs)
    try { document.querySelectorAll('.btn-container .active').forEach(el => el.classList.remove('active')); } catch (e) { }

    // Use helper to activate the proper button for this tool name
    try { activateButtonForTool(name); } catch (e) { }
    try {
      // Remove any existing preview flags
      document.querySelectorAll('#rubWrapper, #chuckWrapper, #crayonWrapper, #gumarabicWrapper, #nitricWrapper').forEach(el => { try { if (el && el.classList) el.classList.remove('show-preview'); } catch (e) { } });
      // Map tool name to wrapper id and add show-preview to that wrapper
      let wrapperId = null;
      if (name === 'rub') wrapperId = 'rubWrapper';
      else if (name === 'chuck') wrapperId = 'chuckWrapper';
      else if (name === 'crayon') wrapperId = 'crayonWrapper';
      else if (name === 'foam') wrapperId = 'foamWrapper';
      else if (name === 'gum') wrapperId = 'gumarabicWrapper';
      else if (name === 'nitric') wrapperId = 'nitricWrapper';
      if (wrapperId) {
        const w = document.getElementById(wrapperId);
        if (w && w.classList) w.classList.add('show-preview');
      }
    } catch (e) { /* ignore */ }
    // Also update global preview images: show the preview for the active tool
    try {
      hideAllPreviews();
      const map = {
        rub: 'rubPreviewImg',
        chuck: 'chuckPreviewImg',
        crayon: 'crayonPreviewImg',
        foam: 'foamPreviewImg',
        gum: 'gumPreviewImg',
        nitric: 'nitricPreviewImg'
      };
      const pid = map[name];
      if (pid) {
        const preview = document.getElementById(pid);
        const wrapper = document.getElementById(name === 'gum' ? 'gumarabicWrapper' : (name + 'Wrapper'));
        if (preview && wrapper) {
          positionPreviewNextTo(preview, wrapper);
          preview.classList.add('show');
        }
      }
    } catch (e) { /* ignore */ }
    // Show the tool-specific GIF near the tool when it becomes active
    try { if (typeof showToolGif === 'function') showToolGif(name); } catch (e) { }
  }

  function hideAllPreviews() {
    try { document.querySelectorAll('.tool-preview.global').forEach(img => { img.classList.remove('show'); }); } catch (e) { }
  }

  function positionPreviewNextTo(previewEl, wrapperEl) {
    try {
      const wRect = wrapperEl.getBoundingClientRect();
      const container = document.getElementById('toolPreviewContainer');
      if (!container) return;
      // place preview to the right of the wrapper, vertically centered
      const x = Math.min(window.innerWidth - 10, wRect.right + 220);
      const y = wRect.top + (wRect.height / 2);
      // If CSS variables are set for positioning, prefer them and don't override
      const leftVar = getComputedStyle(previewEl).getPropertyValue('--preview-left').trim();
      const rightVar = getComputedStyle(previewEl).getPropertyValue('--preview-right').trim();
      const topVar = getComputedStyle(previewEl).getPropertyValue('--preview-top').trim();
      const bottomVar = getComputedStyle(previewEl).getPropertyValue('--preview-bottom').trim();
      if (!leftVar && !rightVar) previewEl.style.left = x + 'px';
      if (!topVar && !bottomVar) previewEl.style.top = y + 'px';
    } catch (e) { /* ignore */ }
  }

  function setProgress(percent) {
    try {
      percent = Math.max(0, Math.min(100, percent));
      const segments = Array.from(document.querySelectorAll('.progress-segment'));
      if (!segments.length) return;
      const total = segments.length;
      const exact = (percent / 100) * total;
      const fillCount = Math.floor(exact);
      const half = (exact - fillCount) >= 0.5;
      segments.forEach((s, i) => {
        s.classList.remove('active'); s.classList.remove('half');
        if (i < fillCount) s.classList.add('active');
        else if (i === fillCount && half) s.classList.add('half');
      });
    } catch (e) { /* ignore */ }
  }

  function setStageText(txt) {
    try {
      const st = document.getElementById('bottomStageText');
      if (!st) return;
      st.textContent = txt || '';
    } catch (e) { /* ignore */ }
  }

  window.setProgress = setProgress;
  window.setStageText = setStageText;

  // Hoisted handler so multiple draggable paths can call the same completion logic
  function onCrayonHitStone() {
    try {
      const crayonWrapper = document.getElementById('crayonWrapper');
      if (!crayonWrapper) return;
      const crayonGlow = crayonWrapper.querySelector('.crayon-glow');
      const stoneBlackRightGlow = document.getElementById('stoneBlackRightGlow');
      if (crayonGlow) try { gsap.to(crayonGlow, { opacity: 0, duration: 0.3 }); } catch (e) { }
      if (stoneBlackRightGlow) try { gsap.to(stoneBlackRightGlow, { opacity: 0, duration: 0.3 }); } catch (e) { }

      try {
        gsap.to(crayonWrapper, { opacity: 0, duration: 0.8, ease: 'power1.out', onComplete: () => { try { crayonWrapper.style.display = 'none'; } catch (e) { } } });
      } catch (e) { }

      try {
        let gifOverlay = document.getElementById('gifOverlay');
        if (!gifOverlay) {
          gifOverlay = document.createElement('div');
          gifOverlay.id = 'gifOverlay';
          gifOverlay.style.position = 'absolute';
          gifOverlay.style.left = '631.5px';
          gifOverlay.style.top = '549px';
          gifOverlay.style.transform = 'translate(-50%, -50%)';
          gifOverlay.style.pointerEvents = 'none';
          gifOverlay.style.zIndex = '10';
          const gifImg = document.createElement('img');
          gifImg.src = './assets/drawing.png';
          gifImg.style.width = '558.39px';
          gifImg.style.height = '481.19px';
          gifImg.style.objectFit = 'contain';
          gifOverlay.appendChild(gifImg);
          if (stoneWrapper) stoneWrapper.appendChild(gifOverlay);
        }
        gifOverlay.style.opacity = '0';
        gsap.to(gifOverlay, { opacity: 1, duration: 0.6, ease: 'power1.out' });
        try { hideToolGif(); showStoneGif('crayon'); } catch (e) { }
      } catch (e) { }

      // spawn gum and subsequent nitric flow after a short delay (mirrors previous inline logic)
      setTimeout(() => {
        try {
          let gum = document.getElementById('gumarabicWrapper');
          if (!gum) {
            gum = document.createElement('div');
            gum.id = 'gumarabicWrapper';
            gum.style.position = 'absolute';
            gum.style.width = '140px';
            gum.style.height = 'auto';
            gum.style.display = 'flex';
            gum.style.alignItems = 'center';
            gum.style.justifyContent = 'center';
            gum.style.zIndex = '30';
            const gi = document.createElement('img');
            gi.src = './assets/gumarabic.png';
            gi.style.width = '140px';
            gi.id = 'gumarabicImg';
            gum.appendChild(gi);
            document.body.appendChild(gum);
          }
          // position gum near the crayon (or using CSS for 4K)
          gsap.set(gum, { clearProps: 'x,y,transform,opacity' });
          try {
            if (window.innerWidth >= 2560) {
              gum.style.right = (document.getElementById('crayonWrapper') || {}).style?.right || '';
              gum.style.bottom = (document.getElementById('crayonWrapper') || {}).style?.bottom || '';
              gum.style.left = 'auto';
              gum.style.top = 'auto';
            } else {
              const cRect = (document.getElementById('crayonWrapper') || {}).getBoundingClientRect ? document.getElementById('crayonWrapper').getBoundingClientRect() : null;
              if (cRect) { gum.style.left = (cRect.left + window.scrollX) + 'px'; gum.style.top = (cRect.top + window.scrollY) + 'px'; }
            }
          } catch (e) { }
          gum.style.opacity = '0';
          gsap.to(gum, { opacity: 1, duration: 0.4, onComplete: () => { try { setActiveTool('gum'); try { /* ensure button highlights even if id is on img */ activateButtonForTool('gum'); } catch (e) { } } catch (e) { } } });

          const mini1 = document.createElement('div'); mini1.className = 'mini-ripple';
          const ring1 = document.createElement('div'); ring1.className = 'ring'; mini1.appendChild(ring1);
          gum.appendChild(mini1);

          const mini2 = document.createElement('div'); mini2.className = 'mini-ripple';
          mini2.style.left = '50%'; mini2.style.top = '92%';
          const ring2 = document.createElement('div'); ring2.className = 'ring'; mini2.appendChild(ring2);
          if (stoneWrapper) stoneWrapper.appendChild(mini2);

          if (window.Draggable) {
            const gumDr = Draggable.create(gum, { type: 'x,y', bounds: document.body, inertia: true })[0];
            gum.addEventListener('pointerdown', function (e) { try { gumDr.startDrag(e); } catch (_) { } }, { passive: false });

            // wait for gum to be dragged to the stone
            let gumCheckInterval = null;
            const checkGumToStone = () => {
              try {
                const gumRect = gum.getBoundingClientRect();
                const stoneRect = stoneWrapper.getBoundingClientRect();
                const gumCenterX = gumRect.left + gumRect.width / 2;
                const gumCenterY = gumRect.top + gumRect.height / 2;
                const stoneCenterX = stoneRect.left + stoneRect.width / 2;
                const stoneCenterY = stoneRect.top + stoneRect.height / 2;
                const dx = gumCenterX - stoneCenterX; const dy = gumCenterY - stoneCenterY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const threshold = Math.max(60, (stoneRect.width + gumRect.width) / 6);
                if (dist < threshold) {
                  clearInterval(gumCheckInterval);
                  try { gumDr.disable(); } catch (e) { }

                  try {
                    let gumStoneImg = document.getElementById('gumStoneImg');
                    if (!gumStoneImg && stoneWrapper) {
                      gumStoneImg = document.createElement('img');
                      gumStoneImg.id = 'gumStoneImg';
                      gumStoneImg.src = './assets/gum.png';
                      gumStoneImg.style.position = 'absolute';
                      gumStoneImg.style.left = '48%';
                      gumStoneImg.style.top = '60%';
                      gumStoneImg.style.transform = 'translate(-50%, -50%)';
                      try {
                        const computed = window.getComputedStyle(gumStoneImg);
                        const hasInlineWidth = !!gumStoneImg.style.width;
                        const computedWidth = parseFloat(computed.width) || 0;
                        if (!hasInlineWidth && computedWidth < 2) {
                          const w = Math.max(80, Math.min(180, Math.round(stoneRect.width * 0.28)));
                          gumStoneImg.style.width = w + 'px';
                        }
                      } catch (e) { try { gumStoneImg.style.width = '30px'; } catch (_) { } }
                      gumStoneImg.style.pointerEvents = 'none';
                      gumStoneImg.style.opacity = '0';
                      gumStoneImg.onerror = function () { try { this.onerror = null; this.src = './assets/gumarabic.png'; } catch (e) { } };
                      stoneWrapper.appendChild(gumStoneImg);
                    }
                    if (gumStoneImg) gsap.to(gumStoneImg, { opacity: 1, duration: 0.6, ease: 'power1.out' });
                  } catch (e) { }

                  gsap.to(gum, {
                    delay: 0.35,
                    x: (document.documentElement.clientWidth || window.innerWidth) + 200,
                    opacity: 0,
                    duration: 0.9,
                    ease: 'power2.in',
                    onComplete: () => {
                      try { gum.remove(); } catch (e) { }
                      // spawn nitric acid from the right
                      try {
                        let nitric = document.getElementById('nitricWrapper');
                        if (!nitric) {
                          nitric = document.createElement('div');
                          nitric.id = 'nitricWrapper';
                          nitric.style.position = 'absolute';
                          // make wrapper width match requested size
                          nitric.style.width = '800px';
                          nitric.style.height = 'auto';
                       

                          nitric.style.display = 'flex';
                          nitric.style.alignItems = 'center';
                          nitric.style.justifyContent = 'center';
                          nitric.style.zIndex = '5000';
                          nitric.style.pointerEvents = 'auto';

                          const ni = document.createElement('img');
                          ni.id = 'nitricImg';
                          // use the simpler nitric image and a larger display size
                          ni.src = './assets/nitricacid.png';
                          // make nitric image bigger for visibility
                          ni.style.width = '1107.76px';
                          ni.style.height = '1199.26px';
                          ni.style.display = 'block';
                          ni.style.pointerEvents = 'none';
                          try { console.log('creating nitric element, src=', ni.src); } catch (e) { }
                          ni.onload = function () { try { console.log('nitric image loaded OK'); } catch (e) { } };
                          ni.onerror = function () { try { console.warn('nitric image failed to load, falling back to nitricpre.png', ni.src); this.onerror = null; this.src = './assets/nitricpre.png'; } catch (e) { } };

                          nitric.appendChild(ni);
                          document.body.appendChild(nitric);

                          // place absolutely with explicit coordinates (avoid CSS class that forces fixed)
                          try {
                            // ensure any global 'nitric-floating' class does not override absolute positioning
                            try { nitric.classList.remove('nitric-floating'); } catch (e) { }
                            // Allow JS overrides via window.TOOL_POSITIONS.nitric
                            const cfg = (window.TOOL_POSITIONS && window.TOOL_POSITIONS.nitric) || {};
                            function applyCoord(name, fallback) {
                              try {
                                const v = cfg && cfg[name];
                                let valueStr;
                                if (v === null || typeof v === 'undefined') {
                                  valueStr = fallback;
                                } else if (typeof v === 'number') {
                                  valueStr = v + 'px';
                                } else {
                                  valueStr = String(v);
                                }
                                // Use inline !important so JS placement wins even if the stylesheet uses !important
                                try {
                                  nitric.style.setProperty(name, valueStr, 'important');
                                } catch (e) {
                                  // fallback to normal assignment if setProperty isn't available
                                  nitric.style[name] = valueStr;
                                }
                              } catch (e) { /* ignore */ }
                            }

                            const defaultLeft = Math.max(30, Math.round(window.innerWidth - 1400)) + 'px';
                            const defaultTop = Math.max(80, Math.round(window.innerHeight - 500)) + 'px';
                            applyCoord('left', defaultLeft);
                            // apply top, then nudge downward slightly so nitric sits a bit below its default
                            applyCoord('top', defaultTop);
                            try {
                              // if top is numeric (px), add 30px; otherwise leave as-is
                              const curTop = nitric.style.top;
                              if (curTop && typeof curTop === 'string' && curTop.trim().endsWith('px')) {
                                const topVal = parseFloat(curTop);
                                if (!isNaN(topVal)) {
                                  // move slightly upward by 30px (user requested "on top")
                                  const newTop = (topVal - 70) + 'px';
                                  try { nitric.style.setProperty('top', newTop, 'important'); } catch (e) { nitric.style.top = newTop; }
                                }
                              }
                            } catch (e) { /* ignore nudging errors */ }
                            // Simple immediate nudge: shift left by 200px to satisfy user request
                            try {
                              const nudgex = 200;
                              // if left is specified (not 'auto'), subtract nudgex
                              const curLeft = (nitric.style.left && nitric.style.left !== 'auto') ? parseFloat(nitric.style.left) : null;
                              if (curLeft !== null && !isNaN(curLeft)) {
                                nitric.style.left = (curLeft - nudgex) + 'px';
                                nitric.style.right = 'auto';
                              } else {
                                // left was auto — compute a sensible left based on defaultLeft and nudge
                                const baseLeft = parseFloat(defaultLeft) || (window.innerWidth - 640);
                                nitric.style.left = (baseLeft - nudgex) + 'px';
                                nitric.style.right = 'auto';
                              }
                            } catch (e) { /* ignore nudge errors */ }
                            // fallback for right/bottom if provided in cfg
                            applyCoord('right', cfg && cfg.right ? (typeof cfg.right === 'number' ? cfg.right + 'px' : cfg.right) : 'auto');
                            applyCoord('bottom', cfg && cfg.bottom ? (typeof cfg.bottom === 'number' ? cfg.bottom + 'px' : cfg.bottom) : 'auto');
                          } catch (e) { try { nitric.style.left = (window.innerWidth - 840) + 'px'; nitric.style.top = (window.innerHeight - 180) + 'px'; } catch (e) { } }

                          nitric.style.opacity = '0';
                          gsap.to(nitric, { opacity: 1, duration: 0.45 });

                          try { console.log('defensive: calling setActiveTool("nitric") now'); } catch (e) { }
                          try { if (typeof setActiveTool === 'function') setActiveTool('nitric'); } catch (e) { }
                          // also mark the nitric button active if present (use helper)
                          try { if (typeof activateButtonForTool === 'function') activateButtonForTool('nitric'); } catch (e) { }
                        }

                        if (window.Draggable) {
                          const nitricDr = Draggable.create(nitric, { type: 'x,y', bounds: document.body, inertia: true })[0];
                          nitric.addEventListener('pointerdown', function (e) { try { nitricDr.startDrag(e); } catch (_) { } }, { passive: false });

                          let nitricDone = false;
                          const checkNitricToStone = () => {
                            try {
                              const nRect = nitric.getBoundingClientRect();
                              const sRect = stoneWrapper.getBoundingClientRect();
                              const nCx = nRect.left + nRect.width / 2;
                              const nCy = nRect.top + nRect.height / 2;
                              const sCx = sRect.left + sRect.width / 2;
                              const sCy = sRect.top + sRect.height / 2;
                              const dx = nCx - sCx; const dy = nCy - sCy;
                              const dist = Math.hypot(dx, dy);
                              const thr = Math.max(60, (nRect.width + sRect.width) / 6);
                              if (dist < thr && !nitricDone) {
                                nitricDone = true;
                                try { nitricDr.disable(); } catch (e) { }

                                try {
                                  let nitricStone = document.getElementById('nitricStoneImg');
                                  if (!nitricStone && stoneWrapper) {
                                    nitricStone = document.createElement('img');
                                    nitricStone.id = 'nitricStoneImg';
                                    nitricStone.src = './assets/nitric.png';
                                    nitricStone.style.position = 'absolute';
                                    nitricStone.style.left = '60%';
                                    nitricStone.style.top = '90%';
                                    nitricStone.style.transform = 'translate(-50%, -50%)';
                                    try { const computed = window.getComputedStyle(nitricStone); const hasInlineWidth = !!nitricStone.style.width; const computedWidth = parseFloat(computed.width) || 0; if (!hasInlineWidth && computedWidth < 2) { const w = Math.max(60, Math.min(160, Math.round(sRect.width * 0.18))); nitricStone.style.width = w + 'px'; } } catch (e) { try { nitricStone.style.width = '100px'; } catch (_) { } }
                                    nitricStone.style.pointerEvents = 'none';
                                    nitricStone.style.opacity = '0';
                                    nitricStone.onerror = function () { try { this.onerror = null; this.src = './assets/nitricacid.png'; } catch (e) { } };
                                    stoneWrapper.appendChild(nitricStone);
                                  }
                                  if (nitricStone) gsap.to(nitricStone, { opacity: 1, duration: 0.6, ease: 'power1.out' });
                                  try { hideToolGif(); showStoneGif('nitric'); } catch (e) { }
                                } catch (e) { /* ignore */ }

                                gsap.to(nitric, { delay: 0.35, x: (document.documentElement.clientWidth || window.innerWidth) + 200, opacity: 0, duration: 0.9, ease: 'power2.in', onComplete: () => { try { nitric.remove(); } catch (e) { } try { spawnFoam(); } catch (e) { } } });
                              }
                            } catch (e) { /* ignore */ }
                          };

                          const nitricInterval = setInterval(checkNitricToStone, 300);
                          nitric.addEventListener('pointerup', () => { try { checkNitricToStone(); clearInterval(nitricInterval); } catch (e) { } }, { passive: true });
                        }
                      } catch (e) { console.warn('nitric spawn failed', e); }
                    }
                  });

                  // advance final progress / stage
                  setProgress(100);
                  setStageText('Finished');
                }
              } catch (e) { }
            };

            gumCheckInterval = setInterval(checkGumToStone, 300);
            gum.addEventListener('pointerup', checkGumToStone, { passive: true });
          }
        } catch (e) { console.warn('gumarabic spawn failed', e); }
      }, 700);

      setProgress(100);
      setStageText('Drawing complete');
    } catch (e) { console.warn('onCrayonHitStone failed', e); }
  }

  setActiveTool('rub');

  const chuckWrapperEl = document.getElementById('chuckWrapper');
  const instructionsP = document.querySelector('div[style*="right: 170px; bottom: -110px"] p');

  // Ensure dust overlays start hidden (handled by DOMContentLoaded, but double-check)
  if (document.querySelector('img[src*="dustwhite.png"]')) document.querySelector('img[src*="dustwhite.png"]').style.opacity = '0';
  if (dustImg) dustImg.style.opacity = '0';

  if (rubGlow) {
    rubGlow.style.position = 'absolute';
    rubGlow.style.left = '50%';
    rubGlow.style.top = '50%';
    rubGlow.style.transform = 'translate(-50%, -50%)';
    rubGlow.style.zIndex = '1';
    rubGlow.className = 'rub-glow ripple';
    rubImg.style.position = 'relative';
    rubImg.style.zIndex = '2';
  }


  let stoneWhiteGlow = document.createElement('div');
  stoneWhiteGlow.id = 'stoneWhiteGlow';
  stoneWhiteGlow.className = 'stone-glow-white ripple';
  if (stoneWrapper) stoneWrapper.appendChild(stoneWhiteGlow);

  rubWrapper.addEventListener('pointerdown', function () {
    if (rubGlow) {
      gsap.to(rubGlow, { opacity: 0, duration: 0.3 });
    }
  });

  gsap.registerPlugin(Draggable);

  let completed = false;

  function centerOf(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r };
  }

  // Return true when the crayon center is within a small target zone on the stone
  function isCrayonInTargetZone(crayonC, stoneRect) {
    try {
      const targetX = stoneRect.left + stoneRect.width * 0.5; // center X of stone
      const targetY = stoneRect.top + stoneRect.height * 0.5; // center Y of stone
      const dx = crayonC.x - targetX;
      const dy = crayonC.y - targetY;
      // radius as a fraction of stone width; tuned so touching the side won't trigger
      const radius = Math.max(60, Math.min(220, Math.round(stoneRect.width * 0.12)));
      return Math.hypot(dx, dy) < radius;
    } catch (e) { return false; }
  }

  function checkCollision() {
    if (completed) return;
    const rubC = centerOf(rubWrapper);
    const stoneC = centerOf(stoneWrapper);
    const dx = rubC.x - stoneC.x;
    const dy = rubC.y - stoneC.y;
    const dist = Math.hypot(dx, dy);
    const threshold = (rubC.rect.width + stoneC.rect.width) * 0.45;
    if (dist < threshold) {
      completed = true;
      onRubHitStone();
    }
    try { hideToolGif(); showStoneGif('gum'); } catch (e) { }
  }

  function onRubHitStone() {
    const stoneWhiteGlow = document.getElementById('stoneWhiteGlow');
    if (stoneWhiteGlow) gsap.to(stoneWhiteGlow, { opacity: 0, duration: 0.3 });
    if (rubGlow) gsap.to(rubGlow, { opacity: 0, duration: 0.3 });

    gsap.to(dustImg, { opacity: 1, duration: 0.5, ease: 'power1.out' });
    try { hideToolGif(); showStoneGif('rub'); } catch (e) { }

    const offX = (document.documentElement.clientWidth || window.innerWidth) + 300;
    gsap.to(rubWrapper, {
      x: offX, opacity: 0, duration: 0.8, ease: 'power2.in', onComplete: () => {
        rubWrapper.style.display = 'none';
      }
    });

    if (chuckWrapperEl) {
      // only show/position chuck replacement on 4K screens
      if (window.innerWidth >= 2560) {
        try {
          // Clear inline GSAP transforms before applying new styles
          gsap.set(chuckWrapperEl, { clearProps: 'x,y,transform,opacity' });
          chuckWrapperEl.style.position = 'absolute';

          // Check for 4K and apply CSS-driven position
          if (window.innerWidth >= 2560) {
            // Let CSS media query handle right/bottom/width/height for #chuckWrapper
            // Nudge left slightly for better visibility
            const leftVal = 2390 - 40; // nudge left by 40px
            chuckWrapperEl.style.left = leftVal + 'px';
            chuckWrapperEl.style.top = '970px';
          } else {
            const rRect = rubWrapper.getBoundingClientRect();
            // Nudge left a small amount so it sits a little to the left of the rub wrapper
            const nudge = 40;
            chuckWrapperEl.style.left = (rRect.left + window.scrollX - nudge) + 'px';
            chuckWrapperEl.style.top = (rRect.top + window.scrollY) + 'px';
          }

          // Allow positioning to be controlled from JS via window.TOOL_POSITIONS (easy overrides)
          try {
            chuckWrapperEl.classList.add('chuck-floating');
            const cfg = (window.TOOL_POSITIONS && window.TOOL_POSITIONS.chuck) || {};
            function setIf(name, fallback) {
              try {
                const v = cfg && cfg[name];
                if (v === null || typeof v === 'undefined') {
                  // keep existing inline if present, otherwise use fallback
                  if (!chuckWrapperEl.style[name]) chuckWrapperEl.style[name] = fallback;
                } else if (typeof v === 'number') {
                  chuckWrapperEl.style[name] = v + 'px';
                } else {
                  chuckWrapperEl.style[name] = String(v);
                }
              } catch (e) { /* ignore */ }
            }
            // derive sensible fallback from existing inline placement
            const fallbackLeft = chuckWrapperEl.style.left || '200px';
            const fallbackTop = chuckWrapperEl.style.top || 'auto';
            setIf('left', fallbackLeft);
            setIf('right', chuckWrapperEl.style.right || 'auto');
            setIf('top', fallbackTop);
            setIf('bottom', chuckWrapperEl.style.bottom || 'auto');
          } catch (e) { }

          chuckWrapperEl.style.opacity = '0';
          chuckWrapperEl.style.display = 'flex';
          chuckWrapperEl.style.width = '1700px';

          let chuckGlow = document.createElement('div');
          chuckGlow.className = 'chuck-glow ripple';
          chuckWrapperEl.appendChild(chuckGlow);

          let stoneBlackGlow = document.createElement('div');
          stoneBlackGlow.id = 'stoneBlackGlow';
          stoneBlackGlow.className = 'stone-glow-black-center ripple';
          if (stoneWrapper) stoneWrapper.appendChild(stoneBlackGlow);

          chuckWrapperEl.addEventListener('pointerdown', function () {
            const currentChuckGlow = chuckWrapperEl.querySelector('.chuck-glow');
            if (currentChuckGlow) {
              gsap.to(currentChuckGlow, { opacity: 0, duration: 0.3 });
              currentChuckGlow.classList.remove('ripple');
            }
          });

          gsap.to(chuckWrapperEl, { opacity: 1, duration: 0.6, ease: 'power2.out', onComplete: () => { setActiveTool('chuck'); setProgress(33); setStageText('Drag the grainer to the\nsurface of the stone to\nstart smoothing the surface.'); try { document.querySelectorAll('#rubWrapper, #chuckWrapper, #crayonWrapper, #gumarabicWrapper, #nitricWrapper').forEach(el => { try { if (el && el.classList) el.classList.remove('show-preview'); } catch (e) { } }); const w = document.getElementById('chuckWrapper'); if (w && w.classList) w.classList.add('show-preview'); } catch (e) { } } });
        } catch (e) { console.warn('Could not position chuck replacement', e); }
      }
    }

    if (instructionsP) instructionsP.innerHTML = 'Drag the grainer to the <br>surface of the stone to start <br>smoothing the surface.';
  }

  const drag = Draggable.create(rubWrapper, {
    type: 'x,y',
    edgeResistance: 0.65,
    bounds: document.body,
    inertia: true,
    onDragStart: function () {
      if (completed) return;
      rubWrapper.classList.add('dragging');
      try { hideToolGif(); } catch (e) { }
    },
    onDrag: function () {
      checkCollision();
    },
    onDragEnd: function () {
      rubWrapper.classList.remove('dragging');
    }
  })[0];

  const chuckImg = document.getElementById('chuckImg');
  let chuckRot = 0;
  let lastAngle = null;
  let rotationsCompleted = 0;
  let chuckActive = true;
  let chuckAutoRotating = false;

  // helper to run the chuck-complete sequence (extracted so both manual rotation and auto-rotate can use it)
  function completeChuck() {
    if (!chuckActive) return; // already finishing
    chuckActive = false;
    chuckAutoRotating = false;
    try {
      try { hideToolGif(); showStoneGif('chuck'); } catch (e) { }
      const chuckGlow = chuckWrapperEl.querySelector('.chuck-glow');
      const stoneBlackGlow = document.getElementById('stoneBlackGlow');
      if (chuckGlow) gsap.to(chuckGlow, { opacity: 0, duration: 0.3 });
      if (stoneBlackGlow) gsap.to(stoneBlackGlow, { opacity: 0, duration: 0.3 });

      gsap.to(dustImg, {
        opacity: 0, duration: 0.6, ease: 'power1.out', onComplete: () => {
          try {
            gsap.to(chuckWrapperEl, {
              x: (document.documentElement.clientWidth || window.innerWidth) + 200, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: () => {
                try { chuckWrapperEl.style.display = 'none'; } catch (e) { }
              }
            });

            let crayonWrapper = document.getElementById('crayonWrapper');
            if (!crayonWrapper) {
              crayonWrapper = document.createElement('div');
              crayonWrapper.id = 'crayonWrapper';
              crayonWrapper.className = 'crayon';
              crayonWrapper.style.position = 'absolute';
              crayonWrapper.style.top = 'absolute';
              crayonWrapper.style.width = '220px'; // Base size
              crayonWrapper.style.height = 'auto';
              crayonWrapper.style.display = 'flex';
              crayonWrapper.style.alignItems = 'center';
              crayonWrapper.style.justifyContent = 'center';
              const ci = document.createElement('img');
              ci.id = 'crayonImg';
              ci.src = './assets/crayon.png';
              ci.style.width = '220px'; // Base size
              ci.style.position = 'relative';
              ci.style.zIndex = '2';
              crayonWrapper.appendChild(ci);

              let crayonGlow = document.createElement('div');
              crayonGlow.className = 'crayon-glow ripple';
              crayonWrapper.appendChild(crayonGlow);

              document.body.appendChild(crayonWrapper);
            }
            // Position crayon using CSS for 4K, or previous tool's rect for others
            gsap.set(crayonWrapper, { clearProps: 'x,y,transform,opacity' });
            if (window.innerWidth >= 2560) {
              try {
                // nudge the chuck replacement slightly upward for better alignment
                crayonWrapper.style.right = chuckWrapperEl.style.right;
                crayonWrapper.style.bottom = (parseFloat(chuckWrapperEl.style.bottom) || 0) + 10 + 'px';
                crayonWrapper.style.left = 'auto'; crayonWrapper.style.top = 'auto';
              } catch (e) { }
            } else {
              try {
                const cRect = chuckWrapperEl.getBoundingClientRect();
                crayonWrapper.style.left = (cRect.left + window.scrollX) + 'px';
                // move crayon a bit upward relative to chuck
                crayonWrapper.style.top = (cRect.top + window.scrollY - 8) + 'px';
              } catch (e) { }
            }
            crayonWrapper.style.opacity = '0';
            crayonWrapper.style.display = 'flex';

            let stoneBlackRightGlow = document.createElement('div');
            stoneBlackRightGlow.id = 'stoneBlackRightGlow';
            stoneBlackRightGlow.className = 'stone-glow-black-right ripple';
            if (stoneWrapper) stoneWrapper.appendChild(stoneBlackRightGlow);

            gsap.to(crayonWrapper, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', onComplete: () => { try { setActiveTool('crayon'); setStageText('Take the crayon to the surface\nof your stone to start writing'); } catch (e) { } } });

            // add draggable for crayon shortly after
            setTimeout(() => {
              try {
                if (window.Draggable && crayonWrapper) {
                  let crayonCompleted = false;
                  const crayonDr = Draggable.create(crayonWrapper, {
                    type: 'x,y', bounds: document.body, edgeResistance: 0.65, inertia: true,
                    onDragStart() { crayonWrapper.classList.add('dragging'); },
                    onDrag() {
                      if (crayonCompleted) return;
                      const crayonC = centerOf(crayonWrapper);
                      const stoneC = centerOf(stoneWrapper);
                      const dx = crayonC.x - stoneC.x;
                      const dy = crayonC.y - stoneC.y;
                      // require the crayon to reach a specific target zone on the stone
                      if (isCrayonInTargetZone(crayonC, stoneC.rect)) {
                        crayonCompleted = true;
                        try { crayonDr.disable(); } catch (e) { }
                        // trigger crayon hit logic if needed (existing code handles it)
                        try { if (typeof onCrayonHitStone === 'function') onCrayonHitStone(); } catch (e) { }
                      }
                    },
                    onDragEnd() { crayonWrapper.classList.remove('dragging'); }
                  })[0];
                }
              } catch (e) { }
            }, 120);

          } catch (err) { console.warn('crayon replacement failed', err); }
        }
      });
    } catch (e) { /* ignore */ }
  }

  if (chuckWrapperEl && chuckImg) {
    const chuckDrag = Draggable.create(chuckWrapperEl, {
      type: 'x,y',
      edgeResistance: 0.65,
      bounds: document.body,
      inertia: true,
      onDragStart: function () {
        chuckWrapperEl.classList.add('dragging');
        lastAngle = null;
      },
      onDrag: function () {
        try {
          if (!chuckActive) return;
          const cRect = chuckWrapperEl.getBoundingClientRect();
          const sRect = stoneWrapper.getBoundingClientRect();
          const cCx = cRect.left + cRect.width / 2;
          const cCy = cRect.top + cRect.height / 2;
          const sCx = sRect.left + sRect.width / 2;
          const sCy = sRect.top + sRect.height / 2;
          const dx = cCx - sCx; const dy = cCy - sCy;
          const dist = Math.hypot(dx, dy);
          const simpleThresh = Math.max(60, (cRect.width + sRect.width) / 5);
          if (dist < simpleThresh) {
            try {
              // disable the draggable to prevent further movement conflicts
              try { if (typeof chuckDrag !== 'undefined' && chuckDrag) chuckDrag.disable(); } catch (e) { }
              // remove pointermove/up listeners used for rotation to avoid double-handling
              try { window.removeEventListener('pointermove', onPointerMoveChuck); window.removeEventListener('pointerup', onPointerUpChuck); } catch (e) { }
              // clear pointer tracking
              try { chuckPointerId = null; lastAngle = null; } catch (e) { }
              try { completeChuck(); } catch (e) { }
            } catch (e) { }
          }
        } catch (e) { /* ignore */ }
      },
      onDragEnd: function () {
        chuckWrapperEl.classList.remove('dragging');
      }
    })[0];

    chuckWrapperEl.addEventListener('pointerdown', function (e) { e.preventDefault(); try { chuckDrag.startDrag(e); } catch (_) { } }, { passive: false });

    let chuckPointerId = null;
    function onPointerDownChuck(e) {
      chuckPointerId = e.pointerId || 'mouse';
      lastAngle = null;
      try { e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId); } catch (e) { }
      window.addEventListener('pointermove', onPointerMoveChuck, { passive: false });
      window.addEventListener('pointerup', onPointerUpChuck);
    }

    function onPointerMoveChuck(e) {
      if (!chuckPointerId || (chuckPointerId !== 'mouse' && e.pointerId !== chuckPointerId)) return;
      const chuckC = centerOf(chuckWrapperEl);
      const stoneC = centerOf(stoneWrapper);
      const dx = chuckC.x - stoneC.x;
      const dy = chuckC.y - stoneC.y;
      const dist = Math.hypot(dx, dy);
      const overlapThreshold = (chuckC.rect.width + stoneC.rect.width) * 0.6;
      if (dist < overlapThreshold && chuckActive) {
        const angle = Math.atan2(e.clientY - chuckC.y, e.clientX - chuckC.x) * 180 / Math.PI;
        if (lastAngle !== null) {
          let delta = angle - lastAngle;
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          chuckRot += delta;
          chuckImg.style.transform = `rotate(${chuckRot}deg)`;
          const fulls = Math.floor(Math.abs(chuckRot) / 360);
          if (fulls > rotationsCompleted) {
            rotationsCompleted = fulls;
            if (rotationsCompleted >= 2) {
              chuckActive = false;

              const chuckGlow = chuckWrapperEl.querySelector('.chuck-glow');
              const stoneBlackGlow = document.getElementById('stoneBlackGlow');
              if (chuckGlow) gsap.to(chuckGlow, { opacity: 0, duration: 0.3 });
              if (stoneBlackGlow) gsap.to(stoneBlackGlow, { opacity: 0, duration: 0.3 });

              gsap.to(dustImg, {
                opacity: 0, duration: 0.6, ease: 'power1.out', onComplete: () => {
                  try {
                    gsap.to(chuckWrapperEl, {
                      x: (document.documentElement.clientWidth || window.innerWidth) + 200, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: () => {
                        chuckWrapperEl.style.display = 'none';
                      }
                    });

                    let crayonWrapper = document.getElementById('crayonWrapper');
                    if (!crayonWrapper) {
                      crayonWrapper = document.createElement('div');
                      crayonWrapper.id = 'crayonWrapper';
                      crayonWrapper.className = 'crayon';
                      crayonWrapper.style.position = 'absolute';
                      crayonWrapper.style.width = '220px'; // Base size
                      crayonWrapper.style.height = 'auto';
                      crayonWrapper.style.display = 'flex';
                      crayonWrapper.style.alignItems = 'center';
                      crayonWrapper.style.justifyContent = 'center';
                      const ci = document.createElement('img');
                      ci.id = 'crayonImg';
                      ci.src = './assets/crayon.png';
                      ci.style.width = '220px'; // Base size
                      ci.style.position = 'relative';
                      ci.style.zIndex = '2';
                      crayonWrapper.appendChild(ci);

                      let crayonGlow = document.createElement('div');
                      crayonGlow.className = 'crayon-glow ripple';
                      crayonWrapper.appendChild(crayonGlow);

                      document.body.appendChild(crayonWrapper);
                    }
                    // Position crayon using CSS for 4K, or previous tool's rect for others
                    gsap.set(crayonWrapper, { clearProps: 'x,y,transform,opacity' });
                    if (window.innerWidth >= 2560) {
                      crayonWrapper.style.right = chuckWrapperEl.style.right;
                      crayonWrapper.style.bottom = chuckWrapperEl.style.bottom;
                      crayonWrapper.style.left = 'auto';
                      crayonWrapper.style.top = 'auto';
                    } else {
                      const cRect = chuckWrapperEl.getBoundingClientRect();
                      crayonWrapper.style.left = (cRect.left + window.scrollX) + 'px';
                      crayonWrapper.style.top = (cRect.top + window.scrollY) + 'px';
                    }
                    crayonWrapper.style.opacity = '0';
                    crayonWrapper.style.display = 'flex';

                    let stoneBlackRightGlow = document.createElement('div');
                    stoneBlackRightGlow.id = 'stoneBlackRightGlow';
                    stoneBlackRightGlow.className = 'stone-glow-black-right ripple';
                    if (stoneWrapper) stoneWrapper.appendChild(stoneBlackRightGlow);

                    gsap.to(crayonWrapper, { opacity: 1, x: 0, duration: 0.5, ease: 'power2.out', onComplete: () => { setActiveTool('crayon'); setStageText('Take the crayon to the surface\nof your stone to start writing'); try { document.querySelectorAll('#rubWrapper, #chuckWrapper, #crayonWrapper, #gumarabicWrapper, #nitricWrapper').forEach(el => { try { if (el && el.classList) el.classList.remove('show-preview'); } catch (e) { } }); const w = document.getElementById('crayonWrapper'); if (w && w.classList) w.classList.add('show-preview'); } catch (e) { } } });

                    crayonWrapper.addEventListener('pointerdown', function () {
                      const crayonGlow = crayonWrapper.querySelector('.crayon-glow');
                      if (crayonGlow) {
                        gsap.to(crayonGlow, { opacity: 0, duration: 0.3 });
                        crayonGlow.classList.remove('ripple');
                      }
                    });

                    setTimeout(() => {
                      if (window.Draggable && crayonWrapper) {
                        let crayonCompleted = false;
                        const crayonDr = Draggable.create(crayonWrapper, {
                          type: 'x,y', bounds: document.body, edgeResistance: 0.65, inertia: true,
                          onDragStart() { crayonWrapper.classList.add('dragging'); },
                          onDrag() {
                            if (crayonCompleted) return;
                            const crayonC = centerOf(crayonWrapper);
                            const stoneC = centerOf(stoneWrapper);
                            const dx = crayonC.x - stoneC.x;
                            const dy = crayonC.y - stoneC.y;
                            // require crayon to hit the target zone on the stone (avoid side-touch triggers)
                            if (isCrayonInTargetZone(crayonC, stoneC.rect)) {
                              crayonCompleted = true;
                              onCrayonHitStone();
                            }
                          },
                          onDragEnd() { crayonWrapper.classList.remove('dragging'); }
                        })[0];

                        // Use the hoisted onCrayonHitStone handler instead of a duplicate function here.
                        // Add a diagnostic log so we can confirm at runtime which handler executes.
                        try {
                          crayonWrapper.addEventListener('pointerdown', function (e) { e.preventDefault(); try { crayonDr.startDrag(e); } catch (_) { } }, { passive: false });
                        } catch (e) { /* ignore */ }
                        try { console.debug('crayon draggable created - will call hoisted onCrayonHitStone on overlap'); } catch (e) { }
                      }
                    }, 120);
                    setProgress(66); // Chuck complete, now crayon
                    setStageText('Draw on the stone');
                  } catch (err) { console.warn('crayon replacement failed', err); }
                }
              });
            }
          }
        }
        lastAngle = angle;
      }
    }

    function onPointerUpChuck(e) {
      try { e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId); } catch (e) { }
      window.removeEventListener('pointermove', onPointerMoveChuck);
      window.removeEventListener('pointerup', onPointerUpChuck);
      chuckPointerId = null;
      lastAngle = null;
    }

    chuckWrapperEl.addEventListener('pointerdown', onPointerDownChuck, { passive: false });
  }
}

window.addEventListener('load', function () { tryInit(0); });
window.addEventListener('load', function () {
  try { if (window.setProgress) setProgress(0); if (window.setStageText) setStageText('Prepare stone'); } catch (e) { }
});

// wire foam UI button (if present) to spawnFoam when clicked
try {
  const btnFoam = document.getElementById('btnFoamWrapper') || document.getElementById('btnFoamImg');
  if (btnFoam) {
    btnFoam.addEventListener('click', function (e) { e.preventDefault(); try { spawnFoam(); } catch (err) { } });
  }
} catch (e) { /* ignore */ }

// spawnFoam: create a draggable foam image that slides in and when dragged to the stone
// will auto-rotate the preview (itfoam_preview.png) and then complete.
function spawnFoam() {
  try {
    let foam = document.getElementById('foamWrapper');
    if (!foam) {
      foam = document.createElement('div');
      foam.id = 'foamWrapper';
      foam.style.position = 'absolute';
      // foam (sponge) size set per user request
      foam.style.width = '1195px';
      foam.style.height = '713px';
      foam.style.display = 'flex';
      foam.style.alignItems = 'center';
      foam.style.justifyContent = 'center';
      foam.style.zIndex = '35';
      const fi = document.createElement('img');
      fi.id = 'foamImg';
      fi.src = './assets/foam.png';
      // larger foam image (requested size)
      fi.style.width = '1195px';
      fi.style.height = '713px';
      fi.style.pointerEvents = 'none';
      foam.appendChild(fi);
      document.body.appendChild(foam);
    }

    // slide in from right — use explicit left/top so CSS doesn't hide the element
    try { console.log('spawnFoam: creating foam element'); } catch (e) { }
    // ensure global foam preview is available for this spawn (undo any prior hiding)
    try { const fpgReset = document.getElementById('foamPreviewImg'); if (fpgReset) { fpgReset.style.display = ''; fpgReset.style.opacity = '0'; fpgReset.style.zIndex = ''; fpgReset.style.pointerEvents = ''; fpgReset.classList.remove('show'); } } catch (e) { }
    const winW = (document.documentElement.clientWidth || window.innerWidth);
    const winH = (document.documentElement.clientHeight || window.innerHeight);
    // position off-screen to the right initially
    foam.style.left = (winW + 340) + 'px';
    foam.style.top = Math.max(120, Math.round(winH / 2) - 40) + 'px';
    foam.style.transform = 'translate(-50%, -30%)';
    foam.style.opacity = '0';
    // when foam enters, hide nitric preview (global previews will be shown via setActiveTool)
    try {
      const nitricPreview = document.getElementById('nitricPreviewImg');
      if (nitricPreview) nitricPreview.classList.remove('show');
    } catch (e) { /* ignore */ }

    try { console.log('spawnFoam: animating foam in'); } catch (e) { }
    // ensure foam UI is active when foam arrives
    try { if (typeof setActiveTool === 'function') setActiveTool('foam'); } catch (e) { }
    try { if (typeof activateButtonForTool === 'function') activateButtonForTool('foam'); } catch (e) { }
    // Defensive: ensure nitric button is not left active when foam activates
    try {
      const btnNitImg = document.getElementById('btnNitricImg');
      if (btnNitImg) {
        try { btnNitImg.classList.remove('active'); } catch (e) { }
        try { const pb = btnNitImg.closest && btnNitImg.closest('button'); if (pb) pb.classList.remove('active'); } catch (e) { }
      }
      const btnNitWrap = document.getElementById('btnNitricWrapper'); if (btnNitWrap && btnNitWrap.classList) try { btnNitWrap.classList.remove('active'); } catch (e) { }
    } catch (e) { }
    gsap.to(foam, {
      left: (winW - 320) + 'px', opacity: 1, duration: 0.6, ease: 'power2.out', onComplete: function () {
        try { setActiveTool('foam'); } catch (e) { }
        try {
          const fpg = document.getElementById('foamPreviewImg');
          if (fpg && stoneWrapper) {
            // position preview to the right of the foam/stone using helper then offset further right
            try {
              positionPreviewNextTo(fpg, stoneWrapper);
              // nudge the preview further right so it sits clearly beside the foam
              const currentLeft = parseFloat(fpg.style.left) || 10;
              fpg.style.left = '900px';
            } catch (e) {
              try {
                const sRect = stoneWrapper.getBoundingClientRect();
                const x = Math.min(window.innerWidth - 60, Math.round(sRect.right + 1700));
                const y = Math.round(sRect.top + (sRect.height / 2));
                fpg.style.position = 'absolute';
                fpg.style.left = x + 'px';
                fpg.style.top = y + 'px';
              } catch (e) { }
            }
            // ensure it's above other elements while visible — only show if not intentionally hidden
            try {
              if (fpg.style.display !== 'none') {
                fpg.style.zIndex = '4500';
                try { gsap.to(fpg, { opacity: 1, duration: 0.35, ease: 'power1.out' }); } catch (e) { fpg.style.opacity = '1'; }
                fpg.classList.add('show');
              } else {
                // if it's hidden, ensure passive state
                fpg.style.opacity = '0'; fpg.style.zIndex = '';
              }
            } catch (e) { /* ignore */ }
          }
        } catch (e) { /* ignore */ }
      }
    });

    // make draggable
    if (window.Draggable) {
      const foamDr = Draggable.create(foam, { type: 'x,y', bounds: document.body, inertia: true })[0];
      foam.addEventListener('pointerdown', function (e) { try { foamDr.startDrag(e); } catch (_) { } }, { passive: false });

      let foamDone = false;
      const checkFoamToStone = () => {
        try {
          const fRect = foam.getBoundingClientRect();
          const sRect = stoneWrapper.getBoundingClientRect();
          const fCx = fRect.left + fRect.width / 2;
          const fCy = fRect.top + fRect.height / 2;
          const sCx = sRect.left + sRect.width / 2;
          const sCy = sRect.top + sRect.height / 2;
          const dx = fCx - sCx; const dy = fCy - sCy;
          const dist = Math.hypot(dx, dy);
          const thr = Math.max(60, (fRect.width + sRect.width) / 6);
          if (dist < thr && !foamDone) {
            foamDone = true;
            try { foamDr.disable(); } catch (e) { }
            // hide the draggable foam wrapper immediately so we only show the stone-specific preview
            try {
              try { gsap.to(foam, { opacity: 0, duration: 0.12, ease: 'power1.out' }); } catch (e) { foam.style.opacity = '0'; }
              try { foam.style.pointerEvents = 'none'; } catch (e) { }
            } catch (e) { /* ignore */ }

            // show small foam preview rotation (use itfoam_preview.png if available)
            try {
              // hide the global foam preview so we don't show two foam images
              try {
                const foamPreviewGlobal = document.getElementById('foamPreviewImg');
                if (foamPreviewGlobal) {
                  try { foamPreviewGlobal.classList.remove('show'); } catch (e) { }
                  try { foamPreviewGlobal.style.opacity = '0'; foamPreviewGlobal.style.zIndex = ''; } catch (e) { }
                  try { foamPreviewGlobal.style.display = 'none'; foamPreviewGlobal.style.pointerEvents = 'none'; foamPreviewGlobal.style.left = '-9999px'; foamPreviewGlobal.style.top = '-9999px'; } catch (e) { }
                }
              } catch (e) { /* ignore */ }

              // create a stone-scoped foam preview so we don't reuse the global preview element
              let preview = document.getElementById('foamStonePreviewImg');
              if (!preview) {
                preview = document.createElement('img');
                preview.id = 'foamStonePreviewImg';
                // prefer specific preview image but fall back to available assets
                const tryPreviewCandidates = ['./assets/foam.png',];
                for (let i = 0; i < tryPreviewCandidates.length; i++) {
                  try { preview.src = tryPreviewCandidates[i]; break; } catch (e) { }
                }
                preview.style.position = 'absolute';
                preview.style.left = '50%';
                preview.style.top = '50%';
                preview.style.transform = 'translate(-50%, -50%)';
                preview.style.pointerEvents = 'none';
                preview.style.width = Math.max(60, Math.min(220, Math.round(sRect.width * 0.22))) + 'px';
                preview.style.zIndex = '40';
                if (stoneWrapper) stoneWrapper.appendChild(preview);
                try { hideToolGif(); showStoneGif('foam'); } catch (e) { }
              }
              // move the stone-specific preview up and down twice (scrub motion) then fade it out
              gsap.set(preview, { y: 0 });
              const tl = gsap.timeline();
              tl.to(preview, { y: -28, duration: 0.30, ease: 'power1.inOut' })
                .to(preview, { y: 0, duration: 0.30, ease: 'power1.inOut' })
                .to(preview, { y: -20, duration: 0.24, ease: 'power1.inOut' })
                .to(preview, { y: 0, duration: 0.24, ease: 'power1.inOut' });
              // also animate the foam wrapper itself up/down twice to make the foam move on the stone
              try {
                gsap.set(foam, { y: 0 });
                const foamTl = gsap.timeline();
                foamTl.to(foam, { y: -26, duration: 0.30, ease: 'power1.inOut' })
                  .to(foam, { y: 0, duration: 0.30, ease: 'power1.inOut' })
                  .to(foam, { y: -20, duration: 0.24, ease: 'power1.inOut' })
                  .to(foam, { y: 0, duration: 0.24, ease: 'power1.inOut' });
              } catch (e) { /* ignore foam motion errors */ }

              // fade out preview after motion and remove, and hide the global foam preview
              gsap.to(preview, {
                opacity: 0, delay: 1.05, duration: 0.35, onComplete: () => {
                  try { preview.remove(); } catch (e) { }
                  try {
                    const fpg = document.getElementById('foamPreviewImg');
                    if (fpg) {
                      try { gsap.to(fpg, { opacity: 0, duration: 0.35, ease: 'power1.out', onComplete: () => { try { fpg.classList.remove('show'); fpg.style.zIndex = ''; } catch (e) { } } }); } catch (e) { try { fpg.classList.remove('show'); fpg.style.zIndex = ''; } catch (e) { } }
                    }
                  } catch (e) { }
                }
              });
              // safety: after a short delay remove any lingering global foam preview
              setTimeout(() => {
                try { const fpg = document.getElementById('foamPreviewImg'); if (fpg) { fpg.classList.remove('show'); fpg.style.opacity = '0'; fpg.style.zIndex = ''; } } catch (e) { }
              }, 1700);

              // also fade out gum and nitric overlays if present
              try {
                const gumStone = document.getElementById('gumStoneImg');
                const nitricStone = document.getElementById('nitricStoneImg');
                if (gumStone) gsap.to(gumStone, { opacity: 0, duration: 0.6 });
                if (nitricStone) gsap.to(nitricStone, { opacity: 0, duration: 0.6 });
              } catch (e) { /* ignore */ }
            } catch (e) { /* ignore preview errors */ }

            gsap.to(foam, {
              opacity: 0, delay: 0.9, duration: 0.6, onComplete: () => {
                try { foam.remove(); } catch (e) { }
                try {
                  // spawn the roller tool shortly after foam disappears
                  setTimeout(() => { try { if (typeof spawnRoller === 'function') spawnRoller(); } catch (e) { } }, 320);
                } catch (e) { }
              }
            });
          }
        } catch (e) { /* ignore */ }
      };

      const foamInterval = setInterval(checkFoamToStone, 250);
      foam.addEventListener('pointerup', () => { try { checkFoamToStone(); clearInterval(foamInterval); } catch (e) { } }, { passive: true });
    }
  } catch (e) { console.warn('spawnFoam failed', e); }
}