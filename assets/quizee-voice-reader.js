/**
 * Quizee Voice Reader (Free Browser Neural TTS — Hindi & English)
 * Automatically selects the most human-like voice (Microsoft Natural/Online, Google, etc.)
 * Supports Auto-detect, Hindi, and Both (EN + HI) modes with persistent toggle.
 */
(function () {
    'use strict';

    const STORAGE_ENABLED = 'quizee_voice_enabled';
    const STORAGE_MODE = 'quizee_voice_lang_mode'; // 'auto' | 'hi' | 'both'

    const translateCache = new Map();
    let enabled = true;
    let langMode = 'auto';
    let speakToken = 0;
    let lastQuestion = null;

    try {
        const saved = localStorage.getItem(STORAGE_ENABLED);
        if (saved === 'false') enabled = false;
        const savedMode = localStorage.getItem(STORAGE_MODE);
        if (savedMode === 'auto' || savedMode === 'hi' || savedMode === 'both') {
            langMode = savedMode;
        }
    } catch (_) {}

    function hasDevanagari(text) {
        return /[\u0900-\u097F]/.test(String(text || ''));
    }

    function cleanTextForSpeech(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.innerHTML = String(text);
        let plain = div.textContent || div.innerText || '';
        plain = plain
            .replace(/_{2,}/g, ' blank ')
            .replace(/\s+/g, ' ')
            .trim();
        return plain;
    }

    function getBestVoice(targetLang) {
        if (!window.speechSynthesis) return null;
        const voices = window.speechSynthesis.getVoices() || [];
        if (voices.length === 0) return null;

        const scoreVoice = (v) => {
            const name = (v.name || '').toLowerCase();
            const lang = (v.lang || '').toLowerCase();
            let score = 0;

            if (targetLang === 'hi') {
                if (!lang.startsWith('hi') && !name.includes('hindi') && !name.includes('हिन्दी')) return -1;
                if (name.includes('swara')) score += 120;
                if (name.includes('natural')) score += 100;
                if (name.includes('online')) score += 60;
                if (name.includes('google')) score += 55;
                if (lang === 'hi-in') score += 30;
                else if (lang.startsWith('hi')) score += 15;
            } else {
                if (!lang.startsWith('en')) return -1;
                if (name.includes('neerja') || name.includes('prabhat')) score += 130;
                if (name.includes('natural') && lang === 'en-in') score += 110;
                if (name.includes('natural')) score += 90;
                if (name.includes('online')) score += 55;
                if (name.includes('google') && lang === 'en-in') score += 50;
                if (name.includes('google')) score += 40;
                if (lang === 'en-in') score += 35;
                else if (lang === 'en-gb' || lang === 'en-us') score += 20;
                else score += 10;
            }
            return score;
        };

        let best = null;
        let bestScore = -1;
        for (const v of voices) {
            const s = scoreVoice(v);
            if (s > bestScore) {
                bestScore = s;
                best = v;
            }
        }
        return best;
    }

    if (window.speechSynthesis && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = function () {
            window.speechSynthesis.getVoices();
        };
    }

    async function translateToHindi(text) {
        const clean = cleanTextForSpeech(text);
        if (!clean || hasDevanagari(clean)) return clean;
        if (translateCache.has(clean)) return translateCache.get(clean);

        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=hi&dt=t&q=${encodeURIComponent(clean)}`;
            const res = await fetch(url);
            if (!res.ok) return clean;
            const data = await res.json();
            const translated = (data && Array.isArray(data[0]))
                ? data[0].map(seg => seg && seg[0] ? seg[0] : '').join('')
                : clean;
            if (translated) translateCache.set(clean, translated);
            return translated || clean;
        } catch (_) {
            return clean;
        }
    }

    function speakUtterance(text, langHint, token) {
        return new Promise((resolve) => {
            if (!window.speechSynthesis || token !== speakToken || !enabled) {
                resolve();
                return;
            }
            const clean = cleanTextForSpeech(text);
            if (!clean) {
                resolve();
                return;
            }

            const isHi = langHint === 'hi' || (langHint === 'auto' && hasDevanagari(clean));
            const utter = new SpeechSynthesisUtterance(clean);
            const voice = getBestVoice(isHi ? 'hi' : 'en');
            if (voice) utter.voice = voice;
            utter.lang = isHi ? 'hi-IN' : 'en-IN';
            utter.rate = isHi ? 0.96 : 0.98;
            utter.pitch = 1.0;
            utter.volume = 1.0;

            utter.onend = () => resolve();
            utter.onerror = () => resolve();

            setTimeout(() => {
                if (token !== speakToken || !enabled) {
                    resolve();
                    return;
                }
                try {
                    window.speechSynthesis.speak(utter);
                } catch (_) {
                    resolve();
                }
            }, 45);
        });
    }

    window.addEventListener('pagehide', stop);
    window.addEventListener('beforeunload', stop);

    function stop() {
        speakToken++;
        try {
            if (window.speechSynthesis) window.speechSynthesis.cancel();
        } catch (_) {}
    }

    async function speakQuestion(questionText, optionsList, explicitHindiText) {
        lastQuestion = { questionText, optionsList, explicitHindiText };
        stop();
        if (!enabled || !window.speechSynthesis) return;

        const myToken = speakToken;
        const cleanQ = cleanTextForSpeech(questionText);
        if (!cleanQ) return;

        const isAlreadyHindi = hasDevanagari(cleanQ);

        if (langMode === 'hi') {
            let hiQ = explicitHindiText ? cleanTextForSpeech(explicitHindiText) : cleanQ;
            if (!hasDevanagari(hiQ)) {
                hiQ = await translateToHindi(cleanQ);
            }
            if (myToken !== speakToken || !enabled) return;
            await speakUtterance(hiQ, 'hi', myToken);
        } else if (langMode === 'both') {
            await speakUtterance(cleanQ, isAlreadyHindi ? 'hi' : 'en', myToken);
            if (myToken !== speakToken || !enabled) return;

            if (!isAlreadyHindi) {
                let hiQ = explicitHindiText ? cleanTextForSpeech(explicitHindiText) : await translateToHindi(cleanQ);
                if (myToken !== speakToken || !enabled) return;
                if (hiQ && hiQ !== cleanQ) {
                    await speakUtterance(hiQ, 'hi', myToken);
                }
            }
        } else {
            // 'auto' — speaks Hindi in hi-IN, English in en-IN
            await speakUtterance(cleanQ, isAlreadyHindi ? 'hi' : 'en', myToken);
        }
    }

    function syncAllButtons() {
        document.querySelectorAll('[data-quizee-voice-toggle]').forEach(btn => {
            btn.classList.toggle('voice-on', enabled);
            btn.classList.toggle('voice-off', !enabled);
            const iconEl = btn.querySelector('[data-voice-icon]');
            const labelEl = btn.querySelector('[data-voice-label]');
            if (iconEl) iconEl.textContent = enabled ? '🔊' : '🔇';
            if (labelEl) labelEl.textContent = enabled ? 'Voice ON' : 'Voice OFF';
            if (!iconEl && !labelEl) {
                btn.textContent = enabled ? '🔊' : '🔇';
            }
            btn.title = enabled ? 'Question Voice ON (Click to Mute)' : 'Question Voice OFF (Click to Enable)';
        });

        const modeLabels = { auto: 'Auto', hi: 'HI', both: 'EN+HI' };
        document.querySelectorAll('[data-quizee-voice-lang]').forEach(btn => {
            btn.textContent = modeLabels[langMode] || 'Auto';
            btn.title = `Voice Language: ${modeLabels[langMode]} (Click to switch Auto / HI / EN+HI)`;
            btn.style.display = enabled ? '' : 'none';
        });
    }

    function toggle() {
        enabled = !enabled;
        try { localStorage.setItem(STORAGE_ENABLED, enabled ? 'true' : 'false'); } catch (_) {}
        if (!enabled) {
            stop();
        } else if (lastQuestion) {
            speakQuestion(lastQuestion.questionText, lastQuestion.optionsList, lastQuestion.explicitHindiText);
        }
        syncAllButtons();
        return enabled;
    }

    function cycleLangMode() {
        const order = ['auto', 'hi', 'both'];
        langMode = order[(order.indexOf(langMode) + 1) % order.length];
        try { localStorage.setItem(STORAGE_MODE, langMode); } catch (_) {}
        syncAllButtons();
        if (enabled && lastQuestion) {
            speakQuestion(lastQuestion.questionText, lastQuestion.optionsList, lastQuestion.explicitHindiText);
        }
        return langMode;
    }

    document.addEventListener('click', (e) => {
        const toggleBtn = e.target && e.target.closest ? e.target.closest('[data-quizee-voice-toggle]') : null;
        if (toggleBtn && !toggleBtn.hasAttribute('data-voice-manual')) {
            toggle();
            return;
        }
        const langBtn = e.target && e.target.closest ? e.target.closest('[data-quizee-voice-lang]') : null;
        if (langBtn && !langBtn.hasAttribute('data-voice-manual')) {
            cycleLangMode();
        }
    });

    window.QuizeeVoice = {
        isEnabled: () => enabled,
        getLangMode: () => langMode,
        toggle,
        cycleLangMode,
        speakQuestion,
        stop,
        syncButtons: syncAllButtons
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', syncAllButtons);
    } else {
        syncAllButtons();
    }
})();
