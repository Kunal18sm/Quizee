/**
 * QUIZEE SHARED BOTTOM BAR & QUIZ TASK QUEUE
 * Works across all pages (Home, Fatman GK, Neetu Mam English, Mocks, BYJU'S, Tables, Tasks)
 */
(function () {
    'use strict';

    const QUIZ_TASKS_KEY = 'quizee_quiz_tasks_v1';

    function loadQuizTasks() {
        try {
            const raw = localStorage.getItem(QUIZ_TASKS_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveQuizTasks(tasks) {
        try {
            localStorage.setItem(QUIZ_TASKS_KEY, JSON.stringify(tasks));
        } catch (e) {}
        updateBottomBarBadge();
        window.dispatchEvent(new CustomEvent('quizee:quizTasksUpdated', { detail: { tasks } }));
    }

    function addQuizTasks(newItems) {
        if (!Array.isArray(newItems) || newItems.length === 0) return 0;
        const tasks = loadQuizTasks();
        let added = 0;
        newItems.forEach(item => {
            if (!item || !item.id || !item.title) return;
            const existing = tasks.find(t => t.id === item.id);
            if (!existing) {
                tasks.unshift({
                    id: item.id,
                    title: item.title,
                    source: item.source || 'quiz',
                    sourceLabel: item.sourceLabel || 'Quiz',
                    url: item.url || 'index.html',
                    questionsCount: item.questionsCount || 0,
                    done: false,
                    addedAt: Date.now()
                });
                added++;
            } else if (existing.done) {
                existing.done = false;
                added++;
            }
        });
        saveQuizTasks(tasks);
        return added;
    }

    function toggleQuizTaskDone(id) {
        const tasks = loadQuizTasks();
        const t = tasks.find(x => x.id === id);
        if (t) {
            t.done = !t.done;
            saveQuizTasks(tasks);
        }
    }

    function removeQuizTask(id) {
        const tasks = loadQuizTasks().filter(x => x.id !== id);
        saveQuizTasks(tasks);
    }

    function clearDoneQuizTasks() {
        const tasks = loadQuizTasks().filter(x => !x.done);
        saveQuizTasks(tasks);
    }

    function showToast(msg) {
        let toast = document.getElementById('quizeeGlobalToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'quizeeGlobalToast';
            toast.className = 'quizee-toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2400);
    }

    function updateBottomBarBadge() {
        const badge = document.getElementById('quizeeBottomTaskBadge');
        if (!badge) return;
        const pending = loadQuizTasks().filter(t => !t.done).length;
        badge.textContent = pending > 99 ? '99+' : String(pending);
        badge.classList.toggle('visible', pending > 0);
    }

    function getCurrentPageKey() {
        const p = (window.location.pathname || '').toLowerCase();
        if (p.includes('fatman-gk')) return 'fatman';
        if (p.includes('neetumam-english')) return 'neetu';
        if (p.includes('mock-tests')) return 'mocks';
        if (p.includes('tasks')) return 'tasks';
        return 'home';
    }

    function renderBottomBar() {
        if (document.getElementById('quizeeBottomBar')) return;
        const cur = getCurrentPageKey();
        const bar = document.createElement('nav');
        bar.id = 'quizeeBottomBar';
        bar.className = 'quizee-bottom-bar';
        bar.setAttribute('aria-label', 'Quick Bottom Navigation');

        bar.innerHTML = `
            <a href="index.html" class="quizee-bb-item ${cur === 'home' ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                <span class="bb-label">Home</span>
            </a>
            <a href="fatman-gk.html" class="quizee-bb-item ${cur === 'fatman' ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                <span class="bb-label">Fatman</span>
            </a>
            <a href="neetumam-english.html" class="quizee-bb-item ${cur === 'neetu' ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                <span class="bb-label">English</span>
            </a>
            <a href="tasks.html" class="quizee-bb-item ${cur === 'tasks' ? 'active' : ''}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                <span class="bb-label">Tasks</span>
                <span class="quizee-bb-badge" id="quizeeBottomTaskBadge">0</span>
            </a>
        `;

        document.body.appendChild(bar);
        updateBottomBarBadge();
    }

    window.QuizeeTasks = {
        loadQuizTasks,
        saveQuizTasks,
        addQuizTasks,
        toggleQuizTaskDone,
        removeQuizTask,
        clearDoneQuizTasks,
        showToast,
        updateBottomBarBadge
    };

    // Long-press (~450ms) on any .web-topic-card toggles its selection checkbox
    function initLongPressTopicSelect() {
        let pressTimer = null;
        let startX = 0;
        let startY = 0;
        let activeCard = null;
        let longPressed = false;

        document.addEventListener('pointerdown', (e) => {
            if (e.button && e.button !== 0) return;
            if (e.target.closest('button, a, input, label, .topic-sets-container, .web-set-card')) return;
            const card = e.target.closest('.web-topic-card');
            if (!card) return;
            const cb = card.querySelector('.topic-select-checkbox');
            if (!cb) return;

            activeCard = card;
            startX = e.clientX;
            startY = e.clientY;
            longPressed = false;

            clearTimeout(pressTimer);
            pressTimer = setTimeout(() => {
                if (!activeCard) return;
                longPressed = true;
                if (window.getSelection) {
                    try { window.getSelection().removeAllRanges(); } catch (err) {}
                }
                cb.checked = !cb.checked;
                cb.dispatchEvent(new Event('change', { bubbles: true }));
                if (navigator.vibrate) {
                    try { navigator.vibrate(25); } catch (err) {}
                }
            }, 380);
        }, { passive: true });

        document.addEventListener('pointermove', (e) => {
            if (!pressTimer) return;
            if (Math.abs(e.clientX - startX) > 14 || Math.abs(e.clientY - startY) > 14) {
                clearTimeout(pressTimer);
                pressTimer = null;
                activeCard = null;
            }
        }, { passive: true });

        document.addEventListener('contextmenu', (e) => {
            if (activeCard || longPressed) {
                e.preventDefault();
            }
        });

        document.addEventListener('selectstart', (e) => {
            if (activeCard || longPressed) {
                e.preventDefault();
            }
        });

        const cancelPress = () => {
            clearTimeout(pressTimer);
            pressTimer = null;
            activeCard = null;
            if (longPressed) {
                setTimeout(() => { longPressed = false; }, 120);
            }
        };
        document.addEventListener('pointerup', cancelPress, { passive: true });
        document.addEventListener('pointercancel', cancelPress, { passive: true });
        document.addEventListener('click', (e) => {
            if (longPressed) {
                longPressed = false;
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { renderBottomBar(); initLongPressTopicSelect(); });
    } else {
        renderBottomBar();
        initLongPressTopicSelect();
    }
    window.addEventListener('pageshow', updateBottomBarBadge);
    window.addEventListener('focus', updateBottomBarBadge);
    window.addEventListener('storage', updateBottomBarBadge);
})();
