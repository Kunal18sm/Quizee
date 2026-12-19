/**
 * Quizee PWA Installer & Service Worker Controller
 * Uses early-captured window.__quizeeDeferredPrompt from <head> so
 * clicking Install App triggers the native browser PWA install prompt directly.
 */
(function () {
    'use strict';

    let waitingInstallResolver = null;

    function isStandalone() {
        return window.matchMedia('(display-mode: standalone)').matches ||
            window.navigator.standalone === true;
    }

    function isIOS() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    }

    function isAndroid() {
        return /Android/i.test(navigator.userAgent);
    }

    function getPrompt() {
        return window.__quizeeDeferredPrompt || null;
    }

    function setPrompt(ev) {
        window.__quizeeDeferredPrompt = ev;
    }

    function ensureSW() {
        if (!('serviceWorker' in navigator)) return;
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
    }

    function updateInstallButtons(tempText) {
        const installed = isStandalone();
        document.querySelectorAll('.quizee-install-btn').forEach(function (btn) {
            const label = btn.querySelector('.install-btn-label');
            const defaultText = btn.getAttribute('data-install-label') || 'Install App';
            if (tempText) {
                if (label) label.textContent = tempText;
                else btn.textContent = tempText;
                return;
            }
            if (installed) {
                btn.classList.add('is-installed');
                const txt = btn.getAttribute('data-installed-label') || 'Installed';
                if (label) label.textContent = txt;
                else btn.textContent = txt;
                btn.setAttribute('title', 'Quizee PWA is installed');
            } else {
                btn.classList.remove('is-installed');
                if (label) label.textContent = defaultText;
                else btn.textContent = defaultText;
                btn.setAttribute('title', 'Install Quizee app');
            }
        });
    }

    function showToast(msg) {
        let toast = document.getElementById('quizeePwaToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'quizeePwaToast';
            toast.style.cssText = 'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2500;background:#161a16;color:#f5f7f5;border:1px solid rgba(190,242,100,0.4);border-radius:10px;padding:10px 16px;font-size:13px;font-family:"IBM Plex Sans",sans-serif;box-shadow:0 12px 32px rgba(0,0,0,0.65);max-width:92vw;text-align:center;';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.style.display = 'block';
        clearTimeout(toast._t);
        toast._t = setTimeout(function () {
            toast.style.display = 'none';
        }, 4200);
    }

    function ensureInstallModal() {
        let overlay = document.getElementById('quizeePwaModalOverlay');
        if (overlay) return overlay;

        const style = document.createElement('style');
        style.textContent = [
            '.quizee-pwa-overlay{position:fixed;inset:0;z-index:2200;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,0.78);backdrop-filter:blur(6px);}',
            '.quizee-pwa-overlay.active{display:flex;}',
            '.quizee-pwa-box{width:100%;max-width:410px;background:#0f120f;border:1px solid rgba(190,242,100,0.28);border-radius:16px;padding:20px;color:#f5f7f5;font-family:"IBM Plex Sans",-apple-system,BlinkMacSystemFont,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,0.75);}',
            '.quizee-pwa-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;}',
            '.quizee-pwa-brand{display:flex;align-items:center;gap:10px;}',
            '.quizee-pwa-brand img{width:34px;height:34px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);}',
            '.quizee-pwa-title{font-size:15.5px;font-weight:600;color:#f5f7f5;}',
            '.quizee-pwa-close{width:30px;height:30px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);background:#161a16;color:#9ca3af;cursor:pointer;font-size:14px;display:inline-flex;align-items:center;justify-content:center;}',
            '.quizee-pwa-body{font-size:13.5px;color:#cbd5cc;line-height:1.55;margin-bottom:16px;}',
            '.quizee-pwa-steps{margin:10px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:6px;}',
            '.quizee-pwa-steps strong{color:#bef264;font-weight:500;}',
            '.quizee-pwa-foot{display:flex;justify-content:flex-end;}',
            '.quizee-pwa-ok{height:34px;padding:0 16px;border-radius:8px;border:none;background:#bef264;color:#050606;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;}',
            '.quizee-install-btn{cursor:pointer;font-family:inherit;}',
            '.quizee-install-btn.is-installed{background:rgba(190,242,100,0.14)!important;border-color:rgba(190,242,100,0.4)!important;color:#bef264!important;}'
        ].join('');
        document.head.appendChild(style);

        overlay = document.createElement('div');
        overlay.id = 'quizeePwaModalOverlay';
        overlay.className = 'quizee-pwa-overlay';
        overlay.innerHTML =
            '<div class="quizee-pwa-box" role="dialog" aria-modal="true">' +
                '<div class="quizee-pwa-head">' +
                    '<div class="quizee-pwa-brand">' +
                        '<img src="assets/icon-192.png" alt="Quizee">' +
                        '<div class="quizee-pwa-title">Add Quizee to Home Screen</div>' +
                    '</div>' +
                    '<button type="button" class="quizee-pwa-close" id="quizeePwaClose" aria-label="Close">✕</button>' +
                '</div>' +
                '<div class="quizee-pwa-body" id="quizeePwaBody"></div>' +
                '<div class="quizee-pwa-foot">' +
                    '<button type="button" class="quizee-pwa-ok" id="quizeePwaOk">OK</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(overlay);

        function close() { overlay.classList.remove('active'); }
        overlay.querySelector('#quizeePwaClose').addEventListener('click', close);
        overlay.querySelector('#quizeePwaOk').addEventListener('click', close);
        overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
        return overlay;
    }

    function showIOSOrFallbackGuide() {
        const overlay = ensureInstallModal();
        const bodyEl = overlay.querySelector('#quizeePwaBody');
        if (isIOS()) {
            bodyEl.innerHTML =
                '<ol class="quizee-pwa-steps">' +
                    '<li>Tap <strong>Share</strong> in Safari.</li>' +
                    '<li>Tap <strong>Add to Home Screen</strong>.</li>' +
                '</ol>';
        } else if (isAndroid()) {
            bodyEl.innerHTML =
                'If the prompt did not open automatically, tap browser menu <strong>(⋮)</strong> → <strong>Install app</strong> / <strong>Add to Home screen</strong>.';
        } else {
            bodyEl.innerHTML =
                'Click the <strong>Install</strong> icon in your browser address bar (right side) or menu <strong>(⋮)</strong> → <strong>Install Quizee</strong>.';
        }
        overlay.classList.add('active');
    }

    function waitForPromptEvent(timeoutMs) {
        return new Promise(function (resolve) {
            if (getPrompt()) {
                resolve(getPrompt());
                return;
            }
            const timer = setTimeout(function () {
                waitingInstallResolver = null;
                resolve(getPrompt());
            }, timeoutMs);

            waitingInstallResolver = function (ev) {
                clearTimeout(timer);
                waitingInstallResolver = null;
                resolve(ev);
            };
        });
    }

    async function triggerNativePrompt(promptEv) {
        try {
            promptEv.prompt();
            const choice = await promptEv.userChoice;
            setPrompt(null);
            updateInstallButtons();
            if (choice && choice.outcome === 'accepted') {
                showToast('Installing Quizee App...');
            }
            return true;
        } catch (err) {
            setPrompt(null);
            updateInstallButtons();
            return false;
        }
    }

    async function handleInstallClick(e) {
        if (e) e.preventDefault();

        if (isStandalone()) {
            showToast('Quizee app is already installed!');
            return;
        }

        let promptEv = getPrompt();
        if (promptEv) {
            await triggerNativePrompt(promptEv);
            return;
        }

        // Wait briefly in case Service Worker is still activating on initial load
        if ('serviceWorker' in navigator && !isIOS()) {
            updateInstallButtons('Preparing...');
            try {
                await Promise.race([
                    navigator.serviceWorker.ready,
                    new Promise(function (r) { setTimeout(r, 1500); })
                ]);
            } catch (err) {}
            promptEv = await waitForPromptEvent(1800);
            updateInstallButtons();
            if (promptEv) {
                await triggerNativePrompt(promptEv);
                return;
            }
        }

        showIOSOrFallbackGuide();
    }

    function bindButtons() {
        document.querySelectorAll('.quizee-install-btn').forEach(function (btn) {
            if (btn.dataset.pwaBound) return;
            btn.dataset.pwaBound = '1';
            btn.addEventListener('click', handleInstallClick);
        });
        updateInstallButtons();
    }

    window.__onQuizeeInstallReady = function () {
        updateInstallButtons();
        if (waitingInstallResolver && getPrompt()) {
            waitingInstallResolver(getPrompt());
        }
    };

    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        setPrompt(e);
        window.__onQuizeeInstallReady();
    });

    window.addEventListener('appinstalled', function () {
        setPrompt(null);
        document.querySelectorAll('.quizee-install-btn').forEach(function (btn) {
            btn.classList.add('is-installed');
            const label = btn.querySelector('.install-btn-label');
            const txt = btn.getAttribute('data-installed-label') || 'Installed';
            if (label) label.textContent = txt;
            else btn.textContent = txt;
        });
        showToast('Quizee app installed!');
    });

    window.quizeeInstallPWA = handleInstallClick;

    ensureSW();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindButtons);
    } else {
        bindButtons();
    }
})();
