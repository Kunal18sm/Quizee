/**
 * QUIZEE BOOK PAGE READER ("See in Book")
 * Opens the exact PDF book pages for any Fatman GK or Neetu Mam English set
 */
(function () {
    'use strict';

    let state = {
        isOpen: false,
        book: 'fatman',
        title: '',
        pages: [],
        index: 0,
        zoom: 100
    };

    function pad3(n) {
        return String(n).padStart(3, '0');
    }

    function ensureModal() {
        let el = document.getElementById('quizeeBookReaderModal');
        if (el) return el;

        el = document.createElement('div');
        el.id = 'quizeeBookReaderModal';
        el.className = 'qbr-overlay';
        el.innerHTML = `
            <div class="qbr-window" role="dialog" aria-modal="true" aria-label="Book Page Reader">
                <div class="qbr-header">
                    <div class="qbr-title-wrap">
                        <div class="qbr-title" id="qbrTitle">Book Pages</div>
                        <div class="qbr-subtitle" id="qbrSubtitle">Page 1 of 1</div>
                    </div>
                    <div class="qbr-controls">
                        <button type="button" class="qbr-btn" id="qbrZoomOut" title="Zoom Out">−</button>
                        <span id="qbrZoomLabel" style="font-size:12px; color:#9ca3af; min-width:38px; text-align:center;">100%</span>
                        <button type="button" class="qbr-btn" id="qbrZoomIn" title="Zoom In">+</button>
                        <button type="button" class="qbr-btn qbr-btn-close" id="qbrClose">✕ Close</button>
                    </div>
                </div>
                <div class="qbr-pills" id="qbrPills"></div>
                <div class="qbr-body" id="qbrBody">
                    <img id="qbrImg" class="qbr-img" alt="Book Page" />
                </div>
                <div class="qbr-footer">
                    <button type="button" class="qbr-btn" id="qbrPrev">← Prev Page</button>
                    <span id="qbrFooterInfo" style="font-size:12px; color:#9ca3af; font-family:var(--font-mono,monospace);">p.1</span>
                    <button type="button" class="qbr-btn" id="qbrNext">Next Page →</button>
                </div>
            </div>
        `;
        document.body.appendChild(el);

        document.getElementById('qbrClose').addEventListener('click', close);
        document.getElementById('qbrPrev').addEventListener('click', () => goTo(state.index - 1));
        document.getElementById('qbrNext').addEventListener('click', () => goTo(state.index + 1));
        document.getElementById('qbrZoomIn').addEventListener('click', () => setZoom(state.zoom + 25));
        document.getElementById('qbrZoomOut').addEventListener('click', () => setZoom(state.zoom - 25));

        el.addEventListener('click', (e) => {
            if (e.target === el) close();
        });

        // Two-finger pinch-to-zoom & double-tap zoom on mobile
        const bodyEl = document.getElementById('qbrBody');
        let pinchStartDist = 0;
        let pinchStartZoom = 100;
        let lastTapTime = 0;

        function getTouchDist(touches) {
            const dx = touches[0].clientX - touches[1].clientX;
            const dy = touches[0].clientY - touches[1].clientY;
            return Math.hypot(dx, dy);
        }

        bodyEl.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                pinchStartDist = getTouchDist(e.touches);
                pinchStartZoom = state.zoom;
            } else if (e.touches.length === 1) {
                const now = Date.now();
                if (now - lastTapTime < 280) {
                    setZoom(state.zoom > 110 ? 100 : 175);
                    lastTapTime = 0;
                } else {
                    lastTapTime = now;
                }
            }
        }, { passive: true });

        bodyEl.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2 && pinchStartDist > 0) {
                e.preventDefault();
                const dist = getTouchDist(e.touches);
                const nextZoom = Math.round(pinchStartZoom * (dist / pinchStartDist));
                setZoom(nextZoom);
            }
        }, { passive: false });

        bodyEl.addEventListener('touchend', (e) => {
            if (e.touches.length < 2) {
                pinchStartDist = 0;
            }
        }, { passive: true });

        document.addEventListener('keydown', (e) => {
            if (!state.isOpen) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowLeft') goTo(state.index - 1);
            else if (e.key === 'ArrowRight') goTo(state.index + 1);
        });

        return el;
    }

    function setZoom(z) {
        state.zoom = Math.max(75, Math.min(300, z));
        const img = document.getElementById('qbrImg');
        const lbl = document.getElementById('qbrZoomLabel');
        const body = document.getElementById('qbrBody');
        if (img) {
            if (state.zoom > 100) {
                img.style.width = `${state.zoom}%`;
                img.style.maxWidth = `${Math.round(780 * (state.zoom / 100))}px`;
            } else {
                img.style.width = '100%';
                img.style.maxWidth = `${Math.round(780 * (state.zoom / 100))}px`;
            }
        }
        if (body) body.classList.toggle('is-zoomed', state.zoom > 100);
        if (lbl) lbl.textContent = `${state.zoom}%`;
    }

    function render() {
        const bp = state.pages[state.index];
        const total = state.pages.length;
        const folder = state.book === 'neetu' ? 'neetu' : 'fatman';
        const src = `assets/book_pages/${folder}/p${pad3(bp)}.webp`;

        document.getElementById('qbrTitle').textContent = state.title;
        document.getElementById('qbrSubtitle').textContent =
            `${state.book === 'neetu' ? 'Neetu Mam English' : 'Fatman GK'} · Book p.${bp} (${state.index + 1}/${total})`;
        document.getElementById('qbrFooterInfo').textContent = `Book Page ${bp}`;

        const img = document.getElementById('qbrImg');
        img.src = src;
        const body = document.getElementById('qbrBody');
        if (body) body.scrollTop = 0;

        document.getElementById('qbrPrev').disabled = (state.index <= 0);
        document.getElementById('qbrNext').disabled = (state.index >= total - 1);

        const pills = document.getElementById('qbrPills');
        pills.innerHTML = state.pages.map((p, i) => `
            <button type="button" class="qbr-pill ${i === state.index ? 'active' : ''}" data-idx="${i}">p.${p}</button>
        `).join('');
        pills.querySelectorAll('.qbr-pill').forEach(btn => {
            btn.addEventListener('click', () => goTo(parseInt(btn.getAttribute('data-idx'), 10)));
        });

        // Preload adjacent page for instant navigation
        if (state.index + 1 < total) {
            const nextImg = new Image();
            nextImg.src = `assets/book_pages/${folder}/p${pad3(state.pages[state.index + 1])}.webp`;
        }
    }

    function goTo(idx) {
        if (idx < 0 || idx >= state.pages.length) return;
        state.index = idx;
        render();
    }

    function open(opts) {
        if (!opts) return;
        const start = parseInt(opts.startPage, 10) || 1;
        const end = parseInt(opts.endPage, 10) || start;
        const pages = [];
        for (let p = start; p <= Math.max(start, end); p++) pages.push(p);

        state.book = opts.book === 'neetu' ? 'neetu' : 'fatman';
        state.title = opts.title || 'Book Pages';
        state.pages = pages;
        state.index = 0;
        state.isOpen = true;

        const modal = ensureModal();
        setZoom(100);
        render();
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        const modal = document.getElementById('quizeeBookReaderModal');
        if (modal) modal.classList.remove('active');
        state.isOpen = false;
        document.body.style.overflow = '';
    }

    window.QuizeeBookReader = { open, close };
})();
