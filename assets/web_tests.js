/**
 * QUIZEE WEB TESTS PORTAL & TEST PLAYER ENGINE
 * Clean, Minimal & High-Performance
 */

(function () {
    'use strict';

    const CHUNK_SIZE = 100;
    const SUBJECT_CONFIG = [
        { key: 'math', name: 'Mathematics', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>' },
        { key: 'english', name: 'English', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>' },
        { key: 'static_gk', name: 'Static GK', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' },
        { key: 'history', name: 'History', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><polygon points="12 2 20 7 4 7"/></svg>' },
        { key: 'geography', name: 'Geography', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>' },
        { key: 'biology', name: 'Biology', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>' },
        { key: 'polity', name: 'Polity', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-2 6h4l-2-6z"/><path d="M19 7l-2 6h4l-2-6z"/></svg>' },
        { key: 'economics', name: 'Economics', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>' }
    ];

    // Global State - Default to English for a clean, uncluttered start!
    let QUIZEE_CURRICULUM = [];
    let portalState = {
        activeSubject: 'English',
        searchQuery: '',
        selectedTopics: new Set(),
        expandedTopics: new Set(),
        selectedMultiCount: 50,
        shuffleQuestions: localStorage.getItem('quizee_order_mode') === 'shuffle',
        visualsEnabled: localStorage.getItem('quizee_visuals_enabled') === 'true'
    };

    let activeTest = {
        isOpen: false,
        title: '',
        subtitle: '',
        setKey: null,
        questions: [],
        currentIndex: 0,
        score: 0,
        isAnswerLocked: false,
        isHindiMode: false,
        allHindiMode: false,
        reviewItems: [],
        timerSeconds: 0,
        timerInterval: null
    };

    const translationCache = {};
    const visualCache = {};
    const visualPending = {};

    function cleanCategoryName(catName, subjectName) {
        if (!catName) return subjectName;
        if (catName.startsWith('Polity:')) return catName.replace('Polity:', '').trim();
        if (catName.startsWith('Math:')) return catName.replace('Math:', '').trim();
        if (catName.startsWith('English:')) return catName.replace('English:', '').trim();
        if (catName.startsWith('Modern History:')) return catName.replace('Modern History:', '').trim() + ' (Modern)';
        if (catName.startsWith('Medieval History:')) return catName.replace('Medieval History:', '').trim() + ' (Medieval)';
        if (catName.startsWith('Ancient History:')) return catName.replace('Ancient History:', '').trim() + ' (Ancient)';
        if (catName === subjectName) return `${subjectName} (All Topics)`;
        return catName.trim();
    }

    async function loadAllQuestions() {
        if (window.QUIZEE_ALL_QUESTIONS && Object.keys(window.QUIZEE_ALL_QUESTIONS).length > 0) {
            return window.QUIZEE_ALL_QUESTIONS;
        }
        const loaded = {};
        const fetchPromises = SUBJECT_CONFIG.map(async sub => {
            try {
                const res = await fetch(`data/${sub.key}_questions.json`);
                if (res.ok) {
                    loaded[sub.key] = await res.json();
                } else {
                    loaded[sub.key] = [];
                }
            } catch (e) {
                loaded[sub.key] = [];
            }
        });
        await Promise.all(fetchPromises);
        window.QUIZEE_ALL_QUESTIONS = loaded;
        return loaded;
    }

    function buildCurriculum(data) {
        const curriculum = [];

        SUBJECT_CONFIG.forEach(sub => {
            const qs = data[sub.key] || [];
            if (qs.length === 0) return;

            const categoryMap = new Map();
            qs.forEach(q => {
                const cat = (q.category && q.category.trim()) ? q.category.trim() : sub.name;
                if (!categoryMap.has(cat)) categoryMap.set(cat, []);
                categoryMap.get(cat).push(q);
            });

            const topics = [];
            categoryMap.forEach((qList, catName) => {
                const displayName = cleanCategoryName(catName, sub.name);
                const sanitizedCat = catName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
                const topicId = `topic_${sub.key}_${sanitizedCat}`;

                const numSets = Math.ceil(qList.length / CHUNK_SIZE);
                const sets = [];

                for (let i = 0; i < numSets; i++) {
                    const startIndex = i * CHUNK_SIZE;
                    const endIndex = Math.min(startIndex + CHUNK_SIZE, qList.length);
                    const chunkQuestions = qList.slice(startIndex, endIndex);
                    const setNumber = i + 1;
                    const setKey = `set_${sub.name.toLowerCase()}_${sanitizedCat}_${setNumber}`;

                    const isCompleted = localStorage.getItem(`${setKey}_completed`) === 'true';
                    const score = parseInt(localStorage.getItem(`${setKey}_score`) || '0', 10);
                    const totalAttempted = parseInt(localStorage.getItem(`${setKey}_total`) || `${chunkQuestions.length}`, 10);
                    const accuracy = (isCompleted && totalAttempted > 0) ? Math.min(100, Math.round((score / totalAttempted) * 100)) : 0;

                    let statusBadge = '';
                    if (isCompleted) {
                        if (accuracy >= 80) statusBadge = `Mastered · ${accuracy}%`;
                        else if (accuracy >= 50) statusBadge = `Passed · ${accuracy}%`;
                        else statusBadge = `Retry · ${accuracy}%`;
                    }

                    sets.push({
                        setNumber,
                        setKey,
                        subjectName: sub.name,
                        topicDisplayName: displayName,
                        categoryName: catName,
                        startRange: startIndex + 1,
                        endRange: endIndex,
                        totalQuestions: chunkQuestions.length,
                        questions: chunkQuestions,
                        isCompleted,
                        score,
                        totalAttempted,
                        accuracy,
                        statusBadge
                    });
                }

                const completedSets = sets.filter(s => s.isCompleted).length;
                const masteredSets = sets.filter(s => s.isCompleted && s.accuracy >= 80).length;
                const progressPct = sets.length > 0 ? Math.round((completedSets / sets.length) * 100) : 0;

                topics.push({
                    topicId,
                    subjectKey: sub.key,
                    subjectName: sub.name,
                    categoryName: catName,
                    displayName,
                    totalQuestions: qList.length,
                    questions: qList,
                    sets,
                    completedSets,
                    masteredSets,
                    progressPct
                });
            });

            curriculum.push({
                subjectKey: sub.key,
                name: sub.name,
                icon: sub.icon,
                totalQuestions: qs.length,
                totalSets: topics.reduce((acc, t) => acc + t.sets.length, 0),
                topics
            });
        });

        return curriculum;
    }

    // =========================================================
    // PORTAL RENDERING
    // =========================================================

    function renderSubjectTabs() {
        const container = document.getElementById('portalSubjectTabs');
        if (!container) return;

        let totalSetsAll = 0;
        QUIZEE_CURRICULUM.forEach(s => { totalSetsAll += s.totalSets; });

        // English first, then others, and All at the end
        const tabs = [
            ...QUIZEE_CURRICULUM.map(s => ({
                key: s.subjectKey,
                name: s.name,
                icon: s.icon,
                count: `${s.totalSets} Sets`
            })),
            { key: 'all', name: 'All', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>', count: `${totalSetsAll} Sets` }
        ];

        container.innerHTML = tabs.map(tab => `
            <button class="subject-tab-btn ${portalState.activeSubject === tab.name ? 'active' : ''}" data-subject="${tab.key}" data-name="${tab.name}">
                ${tab.icon}
                <span>${tab.name}</span>
                <span class="tab-count-badge">${tab.count}</span>
            </button>
        `).join('');

        container.querySelectorAll('.subject-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                portalState.activeSubject = btn.getAttribute('data-name');
                renderSubjectTabs();
                renderTopicsGrid();
            });
        });
    }

    function renderLastPracticedBanner() {
        const banner = document.getElementById('portalResumeBanner');
        if (!banner) return;

        const raw = localStorage.getItem('quizee_last_practiced');
        if (!raw) {
            banner.style.display = 'none';
            return;
        }

        try {
            const data = JSON.parse(raw);
            const acc = data.total > 0 ? Math.round((data.score / data.total) * 100) : 0;

            banner.innerHTML = `
                <div class="resume-info">
                    <div class="resume-icon-circle"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg></div>
                    <div>
                        <div class="resume-title">Resume: ${data.title}</div>
                        <div class="resume-meta">Last Score: <b>${data.score}/${data.total}</b> (${acc}%)</div>
                    </div>
                </div>
                <button class="btn-resume" id="btnResumeLast">
                    <span>Retest set</span>
                </button>
            `;
            banner.style.display = 'flex';

            const resumeBtn = document.getElementById('btnResumeLast');
            if (resumeBtn) {
                resumeBtn.addEventListener('click', () => {
                    findAndStartSet(data.setKey);
                });
            }
        } catch (e) {
            banner.style.display = 'none';
        }
    }

    function renderTopicsGrid() {
        const grid = document.getElementById('portalTopicsGrid');
        if (!grid) return;

        const filtered = getFilteredTopics().slice().sort((a, b) => {
            if (!window.QuizeeStars) return 0;
            const sa = window.QuizeeStars.getStars(`${a.displayName} ${a.subjectName || ''}`);
            const sb = window.QuizeeStars.getStars(`${b.displayName} ${b.subjectName || ''}`);
            return sb - sa;
        });

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align:center; padding: 40px 20px; background:var(--card-bg); border:1px dashed var(--card-border-strong); border-radius:14px;">
                    <div style="font-size:15px; font-weight:600; color:var(--text-main);">No matching topics found</div>
                    <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">Try typing a different search keyword.</div>
                </div>
            `;
            return;
        }

        const iconMap = {};
        SUBJECT_CONFIG.forEach(s => { iconMap[s.key] = s.icon; });

        grid.innerHTML = filtered.map((t, idx) => {
            const isChecked = portalState.selectedTopics.has(t.topicId);
            const isExp = portalState.expandedTopics.has(t.topicId);
            const topicVis = (typeof window.getQuizeeTopicVisual === 'function')
                ? window.getQuizeeTopicVisual(t.displayName, t.subjectKey, idx)
                : { icon: iconMap[t.subjectKey] || '', style: '' };
            const subIcon = topicVis.icon;

            let completionPillClass = 'completion-unattempted';
            let completionPillText = `${t.completedSets}/${t.sets.length} Done`;
            if (t.completedSets === t.sets.length && t.sets.length > 0) {
                completionPillClass = t.masteredSets === t.sets.length ? 'completion-mastered' : 'completion-good';
                completionPillText = `${t.progressPct}% Done`;
            } else if (t.completedSets > 0) {
                completionPillClass = 'completion-progress';
                completionPillText = `${t.completedSets}/${t.sets.length} Sets`;
            }

            const setsHtml = t.sets.map(s => {
                const isUnder50 = s.totalQuestions <= 50;
                return `
                    <div class="web-set-card ${s.isCompleted ? 'set-completed' : ''}" id="set_card_${s.setKey}">
                        <div class="set-card-left">
                            <div class="set-card-header-line">
                                <span class="set-card-title">Set ${s.setNumber}</span>
                                <span class="set-range-tag">(${s.startRange}–${s.endRange})</span>
                            </div>
                            ${s.statusBadge ? `<span class="set-badge-done badge-${s.accuracy >= 80 ? 'mastered' : (s.accuracy >= 50 ? 'passed' : 'retry')}">${s.statusBadge}</span>` : ''}
                        </div>
                        <div class="set-card-actions">
                            <button class="btn-set-game" data-action="setGame" data-setkey="${s.setKey}" title="Play 3D Survival Arena (Line-wise)">
                                🎮 Game
                            </button>
                            ${!isUnder50 ? `
                                <button class="btn-set-50" data-action="set50" data-setkey="${s.setKey}">
                                    50 Qs Drill
                                </button>
                            ` : ''}
                            <button class="btn-set-full" data-action="setFull" data-setkey="${s.setKey}">
                                ${isUnder50 ? `Start (${s.totalQuestions})` : `Full (${s.totalQuestions})`}
                            </button>
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <div class="web-topic-card ${isChecked ? 'selected' : ''}" id="topic_card_${t.topicId}" data-subject="${t.subjectKey}">
                    <div class="topic-card-top">
                        <input type="checkbox" class="topic-select-checkbox" data-topicid="${t.topicId}" ${isChecked ? 'checked' : ''} title="Select for mixed test">
                        <span class="card-icon-badge topic-sub-icon" style="${topicVis.style}" aria-hidden="true">${subIcon}</span>
                        <div class="topic-main-info">
                            <div class="topic-card-title">${t.displayName}</div>
                            <div class="topic-card-meta">${t.totalQuestions} Questions · ${t.sets.length} Sets</div>
                        </div>
                        <div class="topic-card-right-badges">
                            <span class="topic-completion-pill ${completionPillClass}">${completionPillText}</span>
                            ${window.QuizeeStars ? window.QuizeeStars.renderStarBadge(window.QuizeeStars.getStars(`${t.displayName} ${t.subjectName || ''}`)) : ''}
                        </div>
                    </div>

                    <div class="topic-progress-track">
                        <div class="topic-progress-fill" style="width: ${t.progressPct}%;"></div>
                    </div>

                    <div class="topic-card-actions">
                        <button class="btn-toggle-sets" data-action="toggleSets" data-topicid="${t.topicId}">
                            <span>${isExp ? 'Hide Sets ▲' : `View Sets (${t.sets.length}) ▼`}</span>
                        </button>
                        <button class="btn-topic-drill" data-action="topicDrill" data-topicid="${t.topicId}">
                            50 Qs Drill
                        </button>
                        <button class="btn-topic-game" data-action="topicGame" data-topicid="${t.topicId}" title="Play 3D Survival Arena (Line-wise)">
                            🎮 Game
                        </button>
                    </div>

                    <div class="topic-sets-container" id="sets_box_${t.topicId}" style="display:${isExp ? 'flex' : 'none'};">
                        ${setsHtml}
                    </div>
                </div>
            `;
        }).join('');

        attachGridEventListeners(grid);
        updateMultiDockUI();
    }

    function getFilteredTopics() {
        let list = [];
        QUIZEE_CURRICULUM.forEach(sub => {
            if (portalState.activeSubject === 'All' || portalState.activeSubject === sub.name) {
                list = list.concat(sub.topics);
            }
        });

        if (portalState.searchQuery.trim()) {
            const q = portalState.searchQuery.toLowerCase().trim();
            list = list.filter(t => {
                return t.displayName.toLowerCase().includes(q) ||
                       t.categoryName.toLowerCase().includes(q) ||
                       t.subjectName.toLowerCase().includes(q);
            });
        }

        return list;
    }

    function attachGridEventListeners(container) {
        container.querySelectorAll('.topic-select-checkbox').forEach(cb => {
            cb.addEventListener('change', () => {
                const topicId = cb.getAttribute('data-topicid');
                if (cb.checked) {
                    portalState.selectedTopics.add(topicId);
                } else {
                    portalState.selectedTopics.delete(topicId);
                }
                const card = document.getElementById(`topic_card_${topicId}`);
                if (card) card.classList.toggle('selected', cb.checked);
                updateMultiDockUI();
            });
        });

        container.querySelectorAll('[data-action="toggleSets"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const topicId = btn.getAttribute('data-topicid');
                const box = document.getElementById(`sets_box_${topicId}`);
                if (!box) return;

                const isExp = portalState.expandedTopics.has(topicId);
                const topic = findTopicById(topicId);
                const count = topic ? topic.sets.length : 0;
                if (isExp) {
                    portalState.expandedTopics.delete(topicId);
                    box.style.display = 'none';
                    btn.innerHTML = `<span>View Sets (${count}) ▼</span>`;
                } else {
                    portalState.expandedTopics.add(topicId);
                    box.style.display = 'flex';
                    btn.innerHTML = `<span>Hide Sets ▲</span>`;
                }
            });
        });

        container.querySelectorAll('[data-action="topicDrill"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const topicId = btn.getAttribute('data-topicid');
                startTopicTest(topicId);
            });
        });

        container.querySelectorAll('[data-action="topicGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const topicId = btn.getAttribute('data-topicid');
                const t = findTopicById(topicId);
                if (!t || !window.launchQuizeeArenaGame) return;
                let pool = [];
                t.sets.forEach(s => pool.push(...s.questions));
                const picked = pool.slice(0, Math.min(50, pool.length));
                window.launchQuizeeArenaGame(picked, `${t.displayName} • 3D Game`, `${picked.length} Questions (Line-wise)`, t.subjectName);
            });
        });

        container.querySelectorAll('[data-action="setGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const setKey = btn.getAttribute('data-setkey');
                findAndStartSetGame(setKey);
            });
        });

        container.querySelectorAll('[data-action="set50"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const setKey = btn.getAttribute('data-setkey');
                findAndStartSet(setKey, true);
            });
        });

        container.querySelectorAll('[data-action="setFull"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const setKey = btn.getAttribute('data-setkey');
                findAndStartSet(setKey, false);
            });
        });
    }

    function updateMultiDockUI() {
        const dock = document.getElementById('portalMultiDock');
        if (!dock) return;

        if (portalState.selectedTopics.size > 0) {
            let totalPool = 0;
            portalState.selectedTopics.forEach(id => {
                const t = findTopicById(id);
                if (t) totalPool += t.totalQuestions;
            });

            document.getElementById('dockSelectedCountText').textContent =
                `Selected: ${portalState.selectedTopics.size} Topics (${totalPool.toLocaleString()} Qs)`;
            document.getElementById('btnStartMultiMixed').textContent =
                `Start Mixed Test (${portalState.selectedMultiCount} Qs)`;
            dock.style.display = 'block';
        } else {
            dock.style.display = 'none';
        }
    }

    function findTopicById(topicId) {
        for (const sub of QUIZEE_CURRICULUM) {
            for (const t of sub.topics) {
                if (t.topicId === topicId) return t;
            }
        }
        return null;
    }

    window.addSelectedHomeTopicsToTasks = function () {
        if (!window.QuizeeTasks || portalState.selectedTopics.size === 0) return;
        const items = [];
        portalState.selectedTopics.forEach(id => {
            const t = findTopicById(id);
            if (!t) return;
            const totalQ = (t.sets || []).reduce((acc, s) => acc + (s.totalQuestions || (s.questions || []).length), 0);
            items.push({
                id: `home_${t.topicId}`,
                title: t.displayName,
                source: 'home',
                sourceLabel: 'Topic Sets',
                url: 'index.html#online-tests',
                questionsCount: totalQ
            });
        });
        const count = window.QuizeeTasks.addQuizTasks(items);
        window.clearTopicSelections();
        window.QuizeeTasks.showToast(`Added ${count || items.length} topic(s) to Tasks!`);
    };

    function findAndStartSetGame(setKey) {
        for (const sub of QUIZEE_CURRICULUM) {
            for (const t of sub.topics) {
                for (const s of t.sets) {
                    if (s.setKey === setKey) {
                        if (window.launchQuizeeArenaGame) {
                            const qs = s.questions.slice();
                            window.launchQuizeeArenaGame(qs, `${t.displayName} • Set ${s.setNumber}`, `${qs.length} Questions (Line-wise)`, t.subjectName);
                        }
                        return;
                    }
                }
            }
        }
    }

    function findAndStartSet(setKey, is50Count = false) {
        for (const sub of QUIZEE_CURRICULUM) {
            for (const t of sub.topics) {
                for (const s of t.sets) {
                    if (s.setKey === setKey) {
                        let qs;
                        if (is50Count) {
                            const shuffled = [...s.questions].sort(() => 0.5 - Math.random());
                            qs = shuffled.slice(0, Math.min(50, shuffled.length));
                        } else {
                            qs = portalState.shuffleQuestions ? [...s.questions].sort(() => 0.5 - Math.random()) : s.questions.slice();
                        }
                        const title = `${t.displayName} • Set ${s.setNumber}`;
                        const subtitle = is50Count ? `50 Questions Drill (Random)` : `${s.totalQuestions} Questions Set`;
                        launchWebTest(qs, title, subtitle, s.setKey);
                        return;
                    }
                }
            }
        }
    }

    function updatePortalVisualUI() {
        const btn = document.getElementById('portalVisualToggle');
        if (!btn) return;
        btn.classList.toggle('is-on', portalState.visualsEnabled);
        btn.textContent = portalState.visualsEnabled ? 'Visuals: ON' : 'Visuals: OFF';
    }

    window.togglePortalVisuals = function () {
        portalState.visualsEnabled = !portalState.visualsEnabled;
        localStorage.setItem('quizee_visuals_enabled', portalState.visualsEnabled ? 'true' : 'false');
        updatePortalVisualUI();
    };

    function updatePortalOrderUI() {
        const seqBtn = document.getElementById('portalOrderSeq');
        const shufBtn = document.getElementById('portalOrderShuf');
        if (seqBtn) seqBtn.classList.toggle('active', !portalState.shuffleQuestions);
        if (shufBtn) shufBtn.classList.toggle('active', portalState.shuffleQuestions);
    }

    window.setPortalOrder = function (shouldShuffle) {
        portalState.shuffleQuestions = !!shouldShuffle;
        localStorage.setItem('quizee_order_mode', portalState.shuffleQuestions ? 'shuffle' : 'sequence');
        updatePortalOrderUI();
    };

    window.togglePortalOrder = function () {
        window.setPortalOrder(!portalState.shuffleQuestions);
    };

    function startTopicTest(topicId) {
        const t = findTopicById(topicId);
        if (!t) return;
        const shuffled = [...t.questions].sort(() => 0.5 - Math.random());
        const count = Math.min(50, shuffled.length);
        const selected = shuffled.slice(0, count);
        launchWebTest(selected, `${t.displayName} • Rapid Drill`, `50 Questions Drill (Random)`, null);
    }

    function startCustomMixedTest() {
        if (portalState.selectedTopics.size === 0) return;

        let combined = [];
        portalState.selectedTopics.forEach(id => {
            const t = findTopicById(id);
            if (t) combined = combined.concat(t.questions);
        });

        if (combined.length === 0) return;
        const ordered = portalState.shuffleQuestions ? [...combined].sort(() => 0.5 - Math.random()) : combined;
        const count = Math.min(portalState.selectedMultiCount, ordered.length);
        const selected = ordered.slice(0, count);

        launchWebTest(
            selected,
            `Mixed Mock Test`,
            `${count} Questions from ${portalState.selectedTopics.size} Topics`,
            null
        );
    }

    // =========================================================
    // WEB TEST PLAYER
    // =========================================================

    
    // =========================================================
    // 60 FULL-LENGTH 100-QUESTION MOCK TEST ENGINE
    // =========================================================
    const MOCK_LEVEL_CONFIG = [
        { level: 1, name: "Level 1: Foundation", badge: "Easy", pillClass: "easy", mockCount: 15 },
        { level: 2, name: "Level 2: Standard CGL", badge: "Moderate", pillClass: "moderate", mockCount: 15 },
        { level: 3, name: "Level 3: Advanced", badge: "Hard", pillClass: "hard", mockCount: 15 },
        { level: 4, name: "Level 4: Master Pro", badge: "Pro Ranker", pillClass: "pro", mockCount: 15 }
    ];

    const MOCK_SECTIONS_SPEC = [
        { key: 'math', name: 'Quantitative Aptitude (Math)', icon: '📐', count: 25 },
        { key: 'english', name: 'English Language', icon: '📖', count: 25 },
        { key: 'static_gk', name: 'Static GK', icon: '🏛️', count: 14 },
        { key: 'history', name: 'Indian History', icon: '🏺', count: 10 },
        { key: 'polity', name: 'Indian Polity', icon: '⚖️', count: 8 },
        { key: 'geography', name: 'Geography', icon: '🌍', count: 8 },
        { key: 'biology', name: 'Science & Biology', icon: '🧬', count: 6 },
        { key: 'economics', name: 'Indian Economy', icon: '📈', count: 4 }
    ];

    function generateLevelMockTest(levelNumber, mockNumber) {
        const questionsData = window.QUIZEE_ALL_QUESTIONS || {};
        const mockQuestions = [];

        MOCK_SECTIONS_SPEC.forEach(spec => {
            const pool = questionsData[spec.key] || [];
            if (pool.length === 0) return;

            const n = pool.length;
            let subPool = [];

            if (levelNumber === 1) {
                subPool = pool.slice(0, Math.max(spec.count, Math.floor(n * 0.25)));
            } else if (levelNumber === 2) {
                subPool = pool.slice(Math.floor(n * 0.25), Math.max(Math.floor(n * 0.25) + spec.count, Math.floor(n * 0.55)));
            } else if (levelNumber === 3) {
                subPool = pool.slice(Math.floor(n * 0.55), Math.max(Math.floor(n * 0.55) + spec.count, Math.floor(n * 0.80)));
            } else {
                subPool = pool.slice(Math.floor(n * 0.80));
                if (subPool.length < spec.count) subPool = pool.slice(-spec.count);
            }

            if (subPool.length < spec.count) subPool = pool;

            // Circular wrapping across 15+ mocks
            const nSub = subPool.length;
            const offset = ((mockNumber - 1) * spec.count) % nSub;
            const selected = [];
            for (let i = 0; i < spec.count; i++) {
                selected.push(subPool[(offset + i) % nSub]);
            }

            selected.forEach(q => {
                mockQuestions.push({
                    ...q,
                    mockSection: spec.name,
                    mockSectionIcon: spec.icon,
                    mockSectionKey: spec.key
                });
            });
        });

        return mockQuestions;
    }

    window.startMockDirectly = async function (level, mockNum, isExam) {
        if (!window.QUIZEE_ALL_QUESTIONS || Object.keys(window.QUIZEE_ALL_QUESTIONS).length === 0) {
            await loadAllQuestions();
        }
        const levelObj = MOCK_LEVEL_CONFIG.find(l => l.level === level) || MOCK_LEVEL_CONFIG[1];
        const questions = generateLevelMockTest(level, mockNum);

        if (!questions || questions.length === 0) {
            alert('Unable to load mock test questions. Please check connection.');
            return;
        }

        const title = `Mock Test #${mockNum < 10 ? '0' + mockNum : mockNum} (${levelObj.name})`;
        const subtitle = `100 Questions • 60 Mins • 200 Marks (+2.0 / -0.50)`;
        const setKey = `mock_level_${level}_test_${mockNum}`;

        launchWebTest(questions, title, subtitle, setKey, true, isExam, level, mockNum);
    };

    function launchWebTest(questions, title, subtitle, setKey, isMock = false, isExam = false, mockLevel = 2, mockNum = 1) {
        activeTest.isMock = isMock;
        activeTest.isExam = isExam;
        activeTest.mockLevel = mockLevel;
        activeTest.mockNum = mockNum;
        activeTest.userAnswers = {};
        activeTest.markedForReview = new Set();
        activeTest.remainingSeconds = 3600; // 60 mins for mocks
        if (!questions || questions.length === 0) return;

        activeTest.isOpen = true;
        activeTest.title = title;
        activeTest.subtitle = subtitle;
        activeTest.setKey = setKey;
        activeTest.questions = questions;
        activeTest.currentIndex = 0;
        activeTest.score = 0;
        activeTest.isAnswerLocked = false;
        activeTest.isHindiMode = false;
        activeTest.allHindiMode = false;
        activeTest.usedImageUrls = new Set();
        activeTest.reviewItems = [];
        activeTest.revenge = window.QuizeeRevenge ? window.QuizeeRevenge.createState() : null;
        activeTest.timerSeconds = 0;

        clearInterval(activeTest.timerInterval);
        activeTest.timerInterval = setInterval(() => {
            activeTest.timerSeconds++;
        }, 1000);

        const modal = document.getElementById('webTestModal');
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        document.getElementById('webTestActiveBody').style.display = 'flex';
        document.getElementById('webTestFooter').style.display = 'flex';
        document.getElementById('webTestResultsView').style.display = 'none';

        document.getElementById('webTestHeaderTitle').textContent = title;
        document.getElementById('btnTestTranslate').classList.remove('active-hindi');
        document.getElementById('btnTestTranslate').textContent = 'अ / A Hindi';
        const allHindiBtn = document.getElementById('btnTestAllHindi');
        if (allHindiBtn) allHindiBtn.classList.remove('active-hindi');

        displayActiveQuestion(0);
    }

    function displayActiveQuestion(index) {
        const revActive = activeTest.revenge && activeTest.revenge.active;
        if (!revActive && (index < 0 || index >= activeTest.questions.length)) return;

        if (!revActive) activeTest.currentIndex = index;
        activeTest.isAnswerLocked = false;
        const q = revActive ? revActive.q : activeTest.questions[index];

        const progressEl = document.getElementById('webTestHeaderProgress');
        if (progressEl) {
            progressEl.textContent = revActive
                ? `✨ Golden Revenge (Q${revActive.origNum} Reminder)`
                : `Q ${activeTest.currentIndex + 1} of ${activeTest.questions.length}`;
        }

        const scorePill = document.getElementById('webTestScorePill');
        if (scorePill) scorePill.textContent = `Score: ${activeTest.score}`;

        const fillEl = document.getElementById('webTestProgressFill');
        if (fillEl) {
            const pct = Math.round(((index + 1) / activeTest.questions.length) * 100);
            fillEl.style.width = `${pct}%`;
        }

        const catTag = document.getElementById('webQuestionCategory');
        if (window.QuizeeRevenge) {
            window.QuizeeRevenge.applyCardUI(
                '#webTestModal .web-question-card',
                catTag,
                !!revActive,
                revActive ? revActive.origNum : 0,
                q.category || 'SSC Exam'
            );
        } else if (catTag) {
            catTag.textContent = q.category || 'SSC Exam';
        }

        // Diagram support for Geometry & Shapes
        const diagBox = document.getElementById('webQuestionDiagram');
        if (diagBox) {
            if (q.diagram) {
                diagBox.innerHTML = q.diagram;
                diagBox.style.display = 'flex';
            } else {
                diagBox.innerHTML = '';
                diagBox.style.display = 'none';
            }
        }

        // Reset explanation container
        const expBox = document.getElementById('webQuestionExplanation');
        if (expBox) {
            expBox.innerHTML = '';
            expBox.style.display = 'none';
        }

        const visualBox = document.getElementById('webVisualBox');
        if (visualBox) {
            visualBox.innerHTML = '';
            visualBox.style.display = 'none';
        }

        // Keep translate button synced with state
        const trBtn = document.getElementById('btnTestTranslate');
        if (trBtn) {
            trBtn.classList.toggle('active-hindi', activeTest.isHindiMode);
            trBtn.textContent = activeTest.isHindiMode ? 'A / अ English' : 'अ / A Hindi';
        }
        const allHindiBtn = document.getElementById('btnTestAllHindi');
        if (allHindiBtn) {
            allHindiBtn.classList.toggle('active-hindi', !!activeTest.allHindiMode);
        }

        // If in Hindi mode and question has no embedded Hindi or cached translation, fetch translation in background
        if ((activeTest.isHindiMode || activeTest.allHindiMode) && !translationCache[q.id] && (!q.question_hi || !q.options_hi)) {
            const embedded = extractEmbeddedHindiQuestion(q);
            if (embedded && /[ऀ-ॿ]/.test(embedded.question)) {
                translationCache[q.id] = embedded;
            } else {
                fetchGoogleTranslate(q.question).then(async (trQ) => {
                    const trOpts = await Promise.all((q.options || []).map(o => fetchGoogleTranslate(o)));
                    translationCache[q.id] = { question: trQ, options: trOpts };
                    if (activeTest.isOpen && activeTest.currentIndex === index && (activeTest.isHindiMode || activeTest.allHindiMode)) {
                        renderQuestionTextAndOptions(q);
        prefetchQuestionVisual(q);
                    }
                }).catch(() => {});
            }
        }
        // Pre-translate next question in background when All in Hindi is active
        if (activeTest.allHindiMode) {
            const nextQ = activeTest.questions[index + 1];
            if (nextQ && !translationCache[nextQ.id] && (!nextQ.question_hi || !nextQ.options_hi)) {
                fetchGoogleTranslate(nextQ.question).then(async (trQ) => {
                    const trOpts = await Promise.all((nextQ.options || []).map(o => fetchGoogleTranslate(o)));
                    translationCache[nextQ.id] = { question: trQ, options: trOpts };
                }).catch(() => {});
            }
        }

        renderQuestionTextAndOptions(q);
        prefetchQuestionVisual(q);

        const prevBtn = document.getElementById('btnTestPrev');
        if (prevBtn) {
            prevBtn.style.display = 'inline-block';
            prevBtn.disabled = (index === 0);
        }

        const nextBtn = document.getElementById('btnTestNext');
        const prevReview = activeTest.reviewItems.find(r => r.qNum === index + 1);
        if (prevReview) {
            activeTest.isAnswerLocked = true;
            const allButtons = document.querySelectorAll('.web-option-btn');
            allButtons.forEach(b => b.disabled = true);
            if (prevReview.selectedIndex >= 0 && allButtons[prevReview.selectedIndex]) {
                const chosenBtn = allButtons[prevReview.selectedIndex];
                chosenBtn.classList.add(prevReview.isCorrect ? 'opt-correct' : 'opt-wrong');
                const icon = chosenBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = prevReview.isCorrect ? '✓' : '✕';
            }
            if (!prevReview.isCorrect && q.correctIndex < allButtons.length) {
                const correctBtn = allButtons[q.correctIndex];
                correctBtn.classList.add('opt-correct');
                const icon = correctBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = '✓';
            }
            showQuestionExplanation(q);
            showQuestionVisual(q);
            if (nextBtn) nextBtn.disabled = false;
        } else if (nextBtn) {
            nextBtn.disabled = true;
        }
        if (nextBtn) {
            nextBtn.textContent = (index === activeTest.questions.length - 1) ? 'View Results' : 'Next ➔';
        }

        const scrollBody = document.getElementById('webTestActiveBody');
        if (scrollBody) scrollBody.scrollTop = 0;
    }

    function renderQuestionTextAndOptions(q) {
        const qTextEl = document.getElementById('webQuestionText');
        const optionsBox = document.getElementById('webOptionsContainer');
        if (!qTextEl || !optionsBox) return;

        let displayQ = q.question;
        let displayOpts = [...q.options];

        if (activeTest.isHindiMode) {
            if (q.question_hi && q.options_hi && q.options_hi.length === q.options.length) {
                displayQ = q.question_hi;
                displayOpts = q.options_hi;
            } else if (translationCache[q.id]) {
                displayQ = translationCache[q.id].question;
                displayOpts = translationCache[q.id].options;
            } else {
                const embedded = extractEmbeddedHindiQuestion(q);
                if (embedded && /[ऀ-ॿ]/.test(embedded.question)) {
                    displayQ = embedded.question;
                    displayOpts = embedded.options;
                }
            }
        } else {
            const eng = extractEmbeddedEnglishQuestion(q);
            if (eng) {
                displayQ = eng.question;
                displayOpts = eng.options;
            }
        }

        qTextEl.textContent = displayQ;
        if (window.QuizeeVoice) {
            window.QuizeeVoice.speakQuestion(displayQ, displayOpts, q.question_hi || '');
        }
        optionsBox.innerHTML = '';

        const badges = ['A', 'B', 'C', 'D'];
        displayOpts.forEach((optText, i) => {
            const btn = document.createElement('button');
            btn.className = 'web-option-btn';
            btn.setAttribute('data-index', i);
            btn.innerHTML = `
                <span class="web-option-badge">${badges[i]}</span>
                <span class="web-option-text">${optText}</span>
                <span class="web-option-feedback-icon" id="feedback_icon_${i}"></span>
            `;
            btn.addEventListener('click', () => handleOptionSelected(i));
            optionsBox.appendChild(btn);
        });

        const prevReview = activeTest.reviewItems.find(r => r.qNum === activeTest.currentIndex + 1);
        if (prevReview) {
            activeTest.isAnswerLocked = true;
            const allBtns = optionsBox.querySelectorAll('.web-option-btn');
            allBtns.forEach(b => b.disabled = true);
            if (prevReview.selectedIndex >= 0 && allBtns[prevReview.selectedIndex]) {
                allBtns[prevReview.selectedIndex].classList.add(prevReview.isCorrect ? 'opt-correct' : 'opt-wrong');
                allBtns[prevReview.selectedIndex].querySelector('.web-option-feedback-icon').textContent = prevReview.isCorrect ? '✓' : '✕';
            }
            if (!prevReview.isCorrect && allBtns[q.correctIndex]) {
                allBtns[q.correctIndex].classList.add('opt-correct');
                allBtns[q.correctIndex].querySelector('.web-option-feedback-icon').textContent = '✓';
            }
        }
    }

        function extractEmbeddedEnglishQuestion(q) {
        if (!q || !q.question) return null;
        let engQ = q.question;
        const qParts = q.question.split('/');
        if (qParts.length > 1 && /[ऀ-ॿ]/.test(qParts[1]) && /[a-zA-Z]/.test(qParts[0])) {
            engQ = qParts[0].trim();
        }

        const engOpts = (q.options || []).map(opt => {
            const parts = opt.split('/');
            if (parts.length > 1 && /[ऀ-ॿ]/.test(parts[1]) && /[a-zA-Z0-9]/.test(parts[0])) {
                return parts[0].trim();
            }
            return opt;
        });

        return { question: engQ, options: engOpts };
    }

    function extractCleanExplanation(rawExp, isHindi) {
        if (!rawExp) return '';
        const parts = rawExp.split('/');
        if (parts.length > 1 && /[ऀ-ॿ]/.test(parts[1]) && /[a-zA-Z]/.test(parts[0])) {
            return isHindi ? parts.slice(1).join('/').trim() : parts[0].trim();
        }
        return rawExp;
    }

    function extractEmbeddedHindiQuestion(q) {
        const qParts = q.question.split('/');
        let hindiQ = q.question;
        if (qParts.length > 1 && /[ऀ-ॿ]/.test(qParts[1])) {
            hindiQ = qParts[1].trim();
        }

        const hindiOpts = q.options.map(opt => {
            const parts = opt.split('/');
            if (parts.length > 1 && /[ऀ-ॿ]/.test(parts[1])) {
                return parts[1].trim();
            }
            return opt;
        });

        return { question: hindiQ, options: hindiOpts };
    }

    function handleOptionSelected(selectedIndex) {
        if (activeTest.isAnswerLocked) return;
        activeTest.isAnswerLocked = true;

        const revActive = activeTest.revenge && activeTest.revenge.active;
        const currentQ = revActive ? revActive.q : activeTest.questions[activeTest.currentIndex];
        const isCorrect = (selectedIndex === currentQ.correctIndex);

        const allButtons = document.querySelectorAll('.web-option-btn');
        allButtons.forEach(b => b.disabled = true);

        const chosenBtn = allButtons[selectedIndex];
        if (isCorrect) {
            if (!revActive) {
                activeTest.score++;
                document.getElementById('webTestScorePill').textContent = `Score: ${activeTest.score}`;
            }
            if (chosenBtn) {
                chosenBtn.classList.add('opt-correct');
                const icon = chosenBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = '✓';
            }
        } else {
            if (!revActive && window.QuizeeRevenge && !activeTest.isMock) {
                window.QuizeeRevenge.queueWrong(activeTest.revenge, currentQ, activeTest.currentIndex + 1, 3);
            }
            if (chosenBtn) {
                chosenBtn.classList.add('opt-wrong');
                const icon = chosenBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = '✕';
            }
            if (currentQ.correctIndex < allButtons.length) {
                const correctBtn = allButtons[currentQ.correctIndex];
                correctBtn.classList.add('opt-correct');
                const icon = correctBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = '✓';
            }
        }

        if (!revActive) {
            activeTest.reviewItems.push({
                qNum: activeTest.currentIndex + 1,
                question: currentQ,
                selectedIndex,
                isCorrect
            });
        }

        // Show Formula & Trick explanation card
        showQuestionExplanation(currentQ);
        showQuestionVisual(currentQ);

        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) nextBtn.disabled = false;
    }

    function handlePrevQuestion() {
        if (activeTest.currentIndex > 0) {
            displayActiveQuestion(activeTest.currentIndex - 1);
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function formatExplanationText(text) {
        if (!text) return '';
        const lines = text.split('\n');
        return lines.map(line => {
            const tr = line.trim();
            if (!tr) return '';
            if (tr.startsWith('💡')) {
                return `<div class="exp-bullet-row exp-formula"><span class="exp-icon">💡</span><div class="exp-text"><b>Core Formula:</b> ${escapeHtml(tr.replace(/^💡\s*(Core Formula:?|Core Rule:?|Core Definition:?|Core Conversion:?|Universal Work Rule:?|Fundamental Identity:?|Karl Pearson\'s Empirical Formula:?)?/i, '').trim())}</div></div>`;
            } else if (tr.startsWith('⚡')) {
                return `<div class="exp-bullet-row exp-trick"><span class="exp-icon">⚡</span><div class="exp-text"><b>Shortcut Trick:</b> ${escapeHtml(tr.replace(/^⚡\s*(Short Trick:?|Pro Trick.*?:?|Shortcut Formula:?|LCM Method:?|Alligation Cross Method:?|Alligation:?)?/i, '').trim())}</div></div>`;
            } else if (tr.startsWith('📝')) {
                return `<div class="exp-bullet-row exp-step"><span class="exp-icon">📝</span><div class="exp-text"><b>Step-by-Step / Example:</b> ${escapeHtml(tr.replace(/^📝\s*(Step-by-Step:?|Example:?|Verification:?)?/i, '').trim())}</div></div>`;
            }
            return `<div class="exp-bullet-row"><div class="exp-text">${escapeHtml(tr)}</div></div>`;
        }).join('');
    }

    function buildAnswerQueries(q) {
        const ansRaw = (q.options && q.options[q.correctIndex]) ? q.options[q.correctIndex] : '';
        const ansClean = ansRaw.replace(/\(.*?\)/g, '').replace(/^[-–—\s]+|[-–—\s]+$/g, '').trim();
        const ansWords = ansClean.split(/\s+/).filter(Boolean);
        const isNumericOrFraction = /^[\d\s.,/%-]+(st|nd|rd|th|km|m|cm|mm|kg|g|mg|ml|l|%|years?|days?|months?|players?|articles?|schedules?)?$/i.test(ansClean)
            || /^(one|two|three|four|five|six|seven|eight|nine|ten)[-\s]?(third|thirds|fourth|fourths|fifth|fifths|sixth|half|halves)?$/i.test(ansClean)
            || /^(half|double|triple|quarter)$/i.test(ansClean);
        const isMetaAns = /^(only|both|neither|none|all|true|false|yes|no|increase|decreases?|remains)\b/i.test(ansClean);
        const demonyms = new Set(['indian', 'eurasian', 'british', 'american', 'european', 'asian', 'african', 'chinese', 'french', 'german', 'greek', 'roman', 'sanskrit', 'hindi', 'english', 'ancient', 'modern', 'medieval', 'northern', 'southern', 'eastern', 'western', 'central']);

        const queries = [];
        const addQ = (term) => {
            const t = (term || '').replace(/^[-–—\s]+|[-–—\s]+$/g, '').trim();
            if (t.length >= 3 && !demonyms.has(t.toLowerCase()) && !queries.some(x => x.toLowerCase() === t.toLowerCase())) {
                queries.push(t);
            }
        };

        if (!isNumericOrFraction && !isMetaAns && ansClean.length >= 3) {
            if (ansWords.length <= 5 && !ansClean.includes(',') && !ansClean.includes(';')) {
                addQ(ansClean);
            } else {
                const capAns = ansClean.match(/\b[A-Z][a-zA-Z0-9'-]{3,}(?:\s+[A-Z][a-zA-Z0-9'-]+)?/);
                if (capAns) addQ(capAns[0]);
            }
        }
        return queries.slice(0, 2);
    }

    function buildQuestionQueries(q) {
        const demonyms = new Set(['indian', 'eurasian', 'british', 'american', 'european', 'asian', 'african', 'chinese', 'french', 'german', 'greek', 'roman', 'sanskrit', 'hindi', 'english', 'ancient', 'modern', 'medieval', 'northern', 'southern', 'eastern', 'western', 'central']);
        const queries = [];
        const addQ = (term) => {
            const t = (term || '').replace(/^[-–—\s]+|[-–—\s]+$/g, '').trim();
            if (t.length >= 3 && !demonyms.has(t.toLowerCase()) && !queries.some(x => x.toLowerCase() === t.toLowerCase())) {
                queries.push(t);
            }
        };

        const qText = q.question || '';
        const qNoMeaning = qText.replace(/(?:means|literally means|known as|translated as)\s*["'‘’“”][^"'‘’“”]+["'‘’“”]/gi, '');
        const quoted = qNoMeaning.match(/["'‘’“”]([^"'‘’“”]{4,45})["'‘’“”]/g) || [];
        quoted.forEach(m => addQ(m.slice(1, -1)));

        const badLead = /^(Who|What|Which|When|Where|Why|How|In|The|Under|According|During|With|Identify|Select|Consider|Among|Between|Name|From|By|On|At|For)\s+/i;
        const badSingle = new Set(['Who', 'What', 'Which', 'When', 'Where', 'Why', 'How', 'In', 'The', 'Under', 'According', 'During', 'With', 'Identify', 'Select', 'Consider', 'Among', 'Between', 'Name', 'From', 'By', 'On', 'At', 'For']);
        const capMatches = qNoMeaning.match(/\b[A-Z][a-zA-Z0-9'-]+(?:\s+(?:of|the|in|for|de|da|ul)?\s*[A-Z][a-zA-Z0-9'-]+)*/g) || [];
        const cleanCaps = capMatches
            .map(p => p.replace(badLead, '').trim())
            .filter(p => !badSingle.has(p) && !demonyms.has(p.toLowerCase()) && p.length > 3);
        if (cleanCaps.length > 0) {
            cleanCaps.sort((a, b) => b.length - a.length);
            addQ(cleanCaps[0]);
            if (cleanCaps[1] && cleanCaps[1] !== cleanCaps[0]) addQ(cleanCaps[1]);
        }

        const topicSrc = q.category || q.topic || '';
        if (topicSrc) {
            const topicPart = topicSrc.split(/\band\b|,/i)[0].trim();
            addQ(topicPart);
        }
        return queries.slice(0, 3);
    }

    function isWikiResultRelevant(q, entity, pageTitle, pageExtract) {
        const tLower = (pageTitle || '').toLowerCase();
        const eLower = (pageExtract || '').toLowerCase();
        if (!tLower || eLower.includes('may refer to:') || tLower.includes('(disambiguation)')) return false;

        const qText = `${q.question || ''} ${q.category || q.topic || ''}`.toLowerCase();
        if (/(?:\balbum\b|\bsong\b|\bfilm\b|\btelevision series\b|\bvideo game\b|\bfootballer\b|\bband\b)/.test(eLower) && !/(?:film|song|music|dance|award|sport|cricket|football|olympic)/.test(qText)) {
            return false;
        }
        if (/(?:\bspecies\b|\bgenus\b|\bfamily\b|\bbird\b|\bdove\b|\bmoth\b|\bbeetle\b)/.test(eLower) && !/(?:biology|animal|bird|plant|species|forest|ecology|wildlife|biodiversity|zoology|botany)/.test(qText)) {
            return false;
        }

        const stop = new Set(['the', 'and', 'for', 'of', 'in', 'act', 'law', 'theory', 'model', 'system']);
        const tokens = (entity.toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length >= 3 && !stop.has(w));
        if (tokens.length === 0) return false;

        const hits = tokens.filter(w => tLower.includes(w)).length;
        if (hits === 0) return false;
        if (tokens.length >= 2 && hits < Math.ceil(tokens.length * 0.6)) return false;
        return true;
    }

    const VISUAL_LS_KEY = 'quizee_visual_cache_v1';
    function loadPersistedVisualCache() {
        try {
            const raw = localStorage.getItem(VISUAL_LS_KEY);
            if (raw) Object.assign(visualCache, JSON.parse(raw));
        } catch (e) {}
    }
    function savePersistedVisualCache() {
        try {
            const keys = Object.keys(visualCache);
            if (keys.length > 250) {
                keys.slice(0, keys.length - 250).forEach(k => delete visualCache[k]);
            }
            localStorage.setItem(VISUAL_LS_KEY, JSON.stringify(visualCache));
        } catch (e) {}
    }
    loadPersistedVisualCache();

    async function searchWikiFirst(q, queries, excludeUrl) {
        for (const term of queries) {
            try {
                const url = `https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}&gsrlimit=3&prop=pageimages|extracts&piprop=thumbnail&pithumbsize=260&exintro=1&explaintext=1&exsentences=1&format=json&origin=*`;
                const res = await fetch(url);
                if (!res.ok) continue;
                const data = await res.json();
                const pages = Object.values((data && data.query && data.query.pages) || {});
                pages.sort((a, b) => (a.index || 99) - (b.index || 99));
                for (const p of pages) {
                    const thumb = p && p.thumbnail && p.thumbnail.source;
                    if (thumb && thumb !== excludeUrl && isWikiResultRelevant(q, term, p.title, p.extract)) {
                        return {
                            type: 'wiki',
                            title: p.title || term,
                            imageUrl: thumb,
                            extract: p.extract || ''
                        };
                    }
                }
            } catch (e) {}
        }
        return null;
    }

    async function fetchWikipediaVisual(q) {
        if (!q || !q.id) return null;
        if (Object.prototype.hasOwnProperty.call(visualCache, q.id)) return visualCache[q.id];
        if (visualPending[q.id]) return visualPending[q.id];

        const task = (async () => {
            const ansQueries = buildAnswerQueries(q);
            const qQueries = buildQuestionQueries(q);

            const ansVisual = await searchWikiFirst(q, ansQueries, null);
            const qVisual = await searchWikiFirst(q, qQueries, ansVisual ? ansVisual.imageUrl : null);

            const result = (ansVisual || qVisual) ? { ansVisual, qVisual } : null;
            visualCache[q.id] = result;
            savePersistedVisualCache();
            return result;
        })();

        visualPending[q.id] = task;
        const out = await task;
        delete visualPending[q.id];
        return out;
    }

    function prefetchQuestionVisual(q) {
        if (!portalState.visualsEnabled) return;
        if (!q || !q.id || Object.prototype.hasOwnProperty.call(visualCache, q.id)) return;
        fetchWikipediaVisual(q).catch(() => {});
    }

    function wrapSvgText(text, maxCharsPerLine, maxLines) {
        const words = String(text || '').trim().split(/\s+/).filter(Boolean);
        if (words.length === 0) return ['Key Fact'];
        const lines = [];
        let cur = '';
        for (const w of words) {
            const candidate = cur ? `${cur} ${w}` : w;
            if (candidate.length <= maxCharsPerLine) {
                cur = candidate;
            } else {
                if (cur) lines.push(cur);
                cur = w;
                if (lines.length === maxLines - 1) break;
            }
        }
        if (cur && lines.length < maxLines) {
            lines.push(cur);
        }
        if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
            lines[maxLines - 1] = lines[maxLines - 1].slice(0, Math.max(1, maxCharsPerLine - 3)) + '...';
        }
        return lines;
    }

    function buildSvgVisualDataUri(q, ans) {
        const topic = (q.category || q.topic || 'Quizee Concept').slice(0, 44);
        const lines = wrapSvgText(ans || 'Key Fact', 44, 3);
        const footerLabel = activeTest.title ? activeTest.title.slice(0, 48) : 'Quizee · Visual Key Card';
        const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        const lineHeight = 24;
        const startY = 86;
        const textBlock = lines.map((line, i) =>
            `<text x="32" y="${startY + i * lineHeight}" fill="#f8fafc" font-family="system-ui,Segoe UI,sans-serif" font-size="16" font-weight="600">${esc(line)}</text>`
        ).join('');
        const dividerY = startY + (lines.length - 1) * lineHeight + 24;
        const footerY = dividerY + 26;
        const svgHeight = footerY + 28;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="${svgHeight}" viewBox="0 0 520 ${svgHeight}">
            <defs>
                <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stop-color="#0f172a"/>
                    <stop offset="100%" stop-color="#111827"/>
                </linearGradient>
            </defs>
            <rect width="520" height="${svgHeight}" rx="14" fill="url(#bg)"/>
            <rect x="14" y="14" width="492" height="${svgHeight - 28}" rx="10" fill="none" stroke="#22c55e" stroke-opacity="0.3" stroke-width="1.5"/>
            <circle cx="468" cy="44" r="20" fill="#22c55e" fill-opacity="0.1"/>
            <path d="M461 44l4.5 4.5 9.5-9.5" fill="none" stroke="#4ade80" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <text x="32" y="48" fill="#86efac" font-family="system-ui,Segoe UI,sans-serif" font-size="12.5" font-weight="600" letter-spacing="0.4">${esc(topic.toUpperCase())}</text>
            ${textBlock}
            <line x1="32" y1="${dividerY}" x2="488" y2="${dividerY}" stroke="#ffffff" stroke-opacity="0.08"/>
            <text x="32" y="${footerY}" fill="#94a3b8" font-family="monospace" font-size="12">${esc(footerLabel)}</text>
        </svg>`;
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function buildVisualSubcardHtml(item, badgeLabel) {
        return `
            <div class="fatman-visual-subcard">
                <div class="fatman-visual-media">
                    <img class="fatman-visual-img" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy">
                </div>
                <div class="fatman-visual-caption">
                    <div class="fatman-visual-head">
                        <span class="fatman-visual-title">${escapeHtml(item.title)}</span>
                        <span class="fatman-visual-badge">${escapeHtml(badgeLabel)}</span>
                    </div>
                    ${item.extract ? `<div class="fatman-visual-desc">${escapeHtml(item.extract)}</div>` : ''}
                </div>
            </div>
        `;
    }

    function renderVisualBoxContent(visualBox, q, visual) {
        const ans = (q.options && q.options[q.correctIndex]) ? q.options[q.correctIndex] : '';
        const ansV = visual && visual.ansVisual && !(activeTest.usedImageUrls && activeTest.usedImageUrls.has(visual.ansVisual.imageUrl))
            ? visual.ansVisual : null;
        const qV = visual && visual.qVisual && !(activeTest.usedImageUrls && activeTest.usedImageUrls.has(visual.qVisual.imageUrl))
            ? visual.qVisual : null;

        if (ansV && qV && ansV.imageUrl !== qV.imageUrl) {
            if (activeTest.usedImageUrls) {
                activeTest.usedImageUrls.add(ansV.imageUrl);
                activeTest.usedImageUrls.add(qV.imageUrl);
            }
            visualBox.innerHTML = `
                <div class="fatman-visual-grid-2">
                    ${buildVisualSubcardHtml(qV, 'Question Visual')}
                    ${buildVisualSubcardHtml(ansV, 'Answer Visual')}
                </div>
            `;
        } else if (ansV || qV) {
            const single = ansV || qV;
            const badge = ansV ? 'Answer Visual' : 'Question Visual';
            if (activeTest.usedImageUrls) activeTest.usedImageUrls.add(single.imageUrl);
            visualBox.innerHTML = `
                <div class="fatman-visual-media">
                    <img class="fatman-visual-img" src="${escapeHtml(single.imageUrl)}" alt="${escapeHtml(single.title)}" loading="lazy">
                </div>
                <div class="fatman-visual-caption">
                    <div class="fatman-visual-head">
                        <span class="fatman-visual-title">${escapeHtml(single.title)}</span>
                        <span class="fatman-visual-badge">${badge}</span>
                    </div>
                    ${single.extract ? `<div class="fatman-visual-desc">${escapeHtml(single.extract)}</div>` : ''}
                </div>
            `;
        } else {
            const svgUri = buildSvgVisualDataUri(q, ans);
            visualBox.innerHTML = `
                <div class="fatman-visual-media">
                    <img class="fatman-visual-img" src="${svgUri}" alt="${escapeHtml(ans || q.category || 'Visual Key Card')}">
                </div>
                <div class="fatman-visual-caption">
                    <div class="fatman-visual-head">
                        <span class="fatman-visual-title">${escapeHtml(q.category || q.topic || 'Quizee Key Fact')}</span>
                        <span class="fatman-visual-badge">Key Concept Card</span>
                    </div>
                </div>
            `;
        }

        visualBox.querySelectorAll('img').forEach(img => {
            if (img.src.startsWith('data:')) return;
            img.addEventListener('error', () => {
                img.src = buildSvgVisualDataUri(q, ans);
            });
        });
    }

    async function showQuestionVisual(q) {
        const visualBox = document.getElementById('webVisualBox');
        if (!visualBox || !q) return;
        if (!portalState.visualsEnabled) {
            visualBox.style.display = 'none';
            visualBox.innerHTML = '';
            return;
        }

        visualBox.style.display = 'block';
        if (Object.prototype.hasOwnProperty.call(visualCache, q.id)) {
            renderVisualBoxContent(visualBox, q, visualCache[q.id]);
            return;
        }

        visualBox.innerHTML = `<div class="fatman-visual-loading">Loading visual memory...</div>`;
        const visual = await fetchWikipediaVisual(q);
        if (activeTest.isOpen && activeTest.questions[activeTest.currentIndex]?.id === q.id && activeTest.isAnswerLocked) {
            renderVisualBoxContent(visualBox, q, visual);
        }
    }

    function showQuestionExplanation(q) {
        const expBox = document.getElementById('webQuestionExplanation');
        if (!expBox) return;
        if (!q.explanation) {
            expBox.style.display = 'none';
            return;
        }

        const isMath = q.category && q.category.toLowerCase().includes('math');
        const badgeLabel = isMath ? 'SSC CGL Math Formula & Trick' : 'Solution & Explanation';

        let expText = q.explanation;
        if (activeTest.isHindiMode && q.explanation_hi) {
            expText = q.explanation_hi;
        } else if (q.explanation) {
            expText = extractCleanExplanation(q.explanation, activeTest.isHindiMode);
        }

        expBox.innerHTML = `
            <div class="active-explanation-card">
                <div class="active-exp-header">
                    <span class="active-exp-title">💡 ${badgeLabel}</span>
                    <span class="active-exp-pill">Formula Breakdown</span>
                </div>
                <div class="active-exp-content">
                    ${formatExplanationText(expText)}
                </div>
            </div>
        `;
        expBox.style.display = 'block';
    }

    function handleNextQuestion() {
        if (activeTest.revenge && activeTest.revenge.active) {
            activeTest.revenge.active = null;
            if (activeTest.currentIndex + 1 < activeTest.questions.length) {
                displayActiveQuestion(activeTest.currentIndex + 1);
            } else {
                const nextDue = window.QuizeeRevenge ? window.QuizeeRevenge.popDue(activeTest.revenge, true) : null;
                if (nextDue) {
                    displayActiveQuestion(activeTest.currentIndex);
                } else {
                    showWebTestResults();
                }
            }
            return;
        }
        const isLast = activeTest.currentIndex + 1 >= activeTest.questions.length;
        const due = (!activeTest.isMock && window.QuizeeRevenge)
            ? window.QuizeeRevenge.popDue(activeTest.revenge, isLast)
            : null;
        if (due) {
            displayActiveQuestion(activeTest.currentIndex);
            return;
        }
        if (!isLast) {
            displayActiveQuestion(activeTest.currentIndex + 1);
        } else {
            showWebTestResults();
        }
    }

    function showWebTestResults() {
        clearInterval(activeTest.timerInterval);

        document.getElementById('webTestActiveBody').style.display = 'none';
        document.getElementById('webTestFooter').style.display = 'none';
        const resultsView = document.getElementById('webTestResultsView');
        resultsView.style.display = 'block';

        const total = activeTest.questions.length;
        const correct = activeTest.score;
        const wrong = activeTest.reviewItems.filter(r => !r.isCorrect && r.selectedIndex !== -1).length;
        const skipped = activeTest.reviewItems.filter(r => r.selectedIndex === -1).length;
        const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

        document.getElementById('resultsMainTitle').textContent = `Test Completed`;
        document.getElementById('resultsSubtitle').textContent = activeTest.title;
        document.getElementById('resultsScoreDigits').textContent = `${correct} / ${total}`;
        document.getElementById('resultsAccuracyPill').textContent = `${percentage}% Accuracy`;
        document.getElementById('resultsMetricCorrect').textContent = correct;
        document.getElementById('resultsMetricWrong').textContent = wrong;
        document.getElementById('resultsMetricSkipped').textContent = skipped;

        let badgeCallout = '';
        if (percentage >= 80) badgeCallout = `Mastered (${percentage}%)`;
        else if (percentage >= 50) badgeCallout = `Good Job (${percentage}%)`;
        else badgeCallout = `Needs Practice (${percentage}%)`;
        document.getElementById('resultsBadgeCallout').textContent = badgeCallout;

        if (activeTest.setKey) {
            localStorage.setItem(`${activeTest.setKey}_completed`, 'true');
            localStorage.setItem(`${activeTest.setKey}_score`, correct.toString());
            localStorage.setItem(`${activeTest.setKey}_total`, total.toString());
            localStorage.setItem(`${activeTest.setKey}_timestamp`, Date.now().toString());

            localStorage.setItem('quizee_last_practiced', JSON.stringify({
                setKey: activeTest.setKey,
                title: activeTest.title,
                score: correct,
                total: total,
                timestamp: Date.now()
            }));

            QUIZEE_CURRICULUM = buildCurriculum(window.QUIZEE_ALL_QUESTIONS);
            renderLastPracticedBanner();
            renderTopicsGrid();
        }

        renderReviewList();
    }

    function renderReviewList() {
        const accordion = document.getElementById('resultsReviewList');
        if (!accordion) return;

        const badges = ['A', 'B', 'C', 'D'];
        accordion.innerHTML = activeTest.reviewItems.map(item => {
            const q = item.question;
            let statusClass = item.isCorrect ? 'is-correct' : (item.selectedIndex === -1 ? 'is-skipped' : 'is-wrong');
            let statusText = item.isCorrect ? '✓ Correct' : (item.selectedIndex === -1 ? 'Skipped' : '✕ Wrong');
            let statusColor = item.isCorrect ? '#10b981' : (item.selectedIndex === -1 ? '#f59e0b' : '#ef4444');

            let yourChoiceHtml = '';
            if (item.selectedIndex !== -1) {
                yourChoiceHtml = `
                    <div class="review-item-choice ${item.isCorrect ? 'choice-correct' : 'choice-your-wrong'}">
                        <b>Your Answer (${badges[item.selectedIndex]}):</b> ${q.options[item.selectedIndex]}
                    </div>
                `;
            } else {
                yourChoiceHtml = `
                    <div class="review-item-choice choice-your-wrong" style="color:#f59e0b;">
                        <b>Your Answer:</b> Skipped
                    </div>
                `;
            }

            const correctChoiceHtml = `
                <div class="review-item-choice choice-correct">
                    <b>Correct Answer (${badges[q.correctIndex]}):</b> ${q.options[q.correctIndex]}
                </div>
            `;

            let explanationHtml = '';
            if (q.explanation) {
                explanationHtml = `
                    <div class="review-explanation-card">
                        <div class="review-exp-header">💡 Formula & Trick Explanation:</div>
                        <div class="review-exp-content">${formatExplanationText(q.explanation)}</div>
                    </div>
                `;
            }

            let diagramHtml = '';
            if (q.diagram) {
                diagramHtml = `<div class="review-diagram-wrap">${q.diagram}</div>`;
            }

            return `
                <div class="review-item-card ${statusClass}">
                    <div class="review-item-header">
                        <span style="color:#94a3b8;">Question ${item.qNum} • <span style="color:#818cf8;">${cleanCategoryName(q.category, '')}</span></span>
                        <span style="color:${statusColor}; font-weight:700;">${statusText}</span>
                    </div>
                    ${diagramHtml}
                    <div class="review-item-qtext">${q.question}</div>
                    ${yourChoiceHtml}
                    ${!item.isCorrect ? correctChoiceHtml : ''}
                    ${explanationHtml}
                </div>
            `;
        }).join('');
    }

    async function toggleTestLanguage() {
        activeTest.isHindiMode = !activeTest.isHindiMode;
        if (!activeTest.isHindiMode) {
            activeTest.allHindiMode = false;
        }
        const btn = document.getElementById('btnTestTranslate');
        if (btn) {
            btn.classList.toggle('active-hindi', activeTest.isHindiMode);
            btn.textContent = activeTest.isHindiMode ? 'A / अ English' : 'अ / A Hindi';
        }
        const allBtn = document.getElementById('btnTestAllHindi');
        if (allBtn) {
            allBtn.classList.toggle('active-hindi', activeTest.allHindiMode);
        }

        const currentQ = activeTest.questions[activeTest.currentIndex];
        if (!currentQ) return;

        if (activeTest.isHindiMode && !translationCache[currentQ.id]) {
            if (currentQ.question_hi && currentQ.options_hi && currentQ.options_hi.length === currentQ.options.length) {
                translationCache[currentQ.id] = { question: currentQ.question_hi, options: currentQ.options_hi };
            } else {
                const embedded = extractEmbeddedHindiQuestion(currentQ);
                if (embedded && /[ऀ-ॿ]/.test(embedded.question)) {
                    translationCache[currentQ.id] = embedded;
                } else {
                    try {
                        btn.textContent = 'Translating...';
                        const trQ = await fetchGoogleTranslate(currentQ.question);
                        const trOpts = await Promise.all(currentQ.options.map(o => fetchGoogleTranslate(o)));
                        translationCache[currentQ.id] = { question: trQ, options: trOpts };
                        btn.textContent = 'A / अ English';
                    } catch (e) {
                        btn.textContent = 'A / अ English';
                    }
                }
            }
        }

        renderQuestionTextAndOptions(currentQ);
        const expBox = document.getElementById('webQuestionExplanation');
        if (expBox && expBox.style.display !== 'none') {
            showQuestionExplanation(currentQ);
        }
    }

    async function fetchGoogleTranslate(text) {
        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=hi&dt=t&q=${encodeURIComponent(text)}`;
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                if (data && data[0]) {
                    return data[0].map(s => s[0]).join('');
                }
            }
        } catch (e) {}
        return text;
    }

    function confirmExitTest() {
        if (!activeTest.isOpen) return;
        if (document.getElementById('webTestResultsView').style.display === 'block') {
            closeWebTest();
            return;
        }
        const confirmModal = document.getElementById('webExitConfirmModal');
        if (confirmModal) confirmModal.classList.add('active');
    }

    function closeWebTest() {
        if (window.QuizeeVoice) window.QuizeeVoice.stop();
        clearInterval(activeTest.timerInterval);
        activeTest.isOpen = false;
        const modal = document.getElementById('webTestModal');
        if (modal) modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Window Exports
    window.clearTopicSelections = function () {
        portalState.selectedTopics.clear();
        renderTopicsGrid();
    };

    window.selectMultiCount = function (count) {
        portalState.selectedMultiCount = count;
        document.querySelectorAll('.dock-chip').forEach(c => {
            c.classList.toggle('active', parseInt(c.textContent) === count);
        });
        const btn = document.getElementById('btnStartMultiMixed');
        if (btn) btn.textContent = `Start Mixed Test (${count} Qs)`;
    };

    window.startCustomMixedTest = startCustomMixedTest;
    window.confirmExitTest = confirmExitTest;
    window.closeWebTest = closeWebTest;
    async function toggleAllHindiMode() {
        activeTest.allHindiMode = !activeTest.allHindiMode;
        activeTest.isHindiMode = activeTest.allHindiMode;
        const btn = document.getElementById('btnTestTranslate');
        if (btn) {
            btn.classList.toggle('active-hindi', activeTest.isHindiMode);
            btn.textContent = activeTest.isHindiMode ? 'A / अ English' : 'अ / A Hindi';
        }
        const allBtn = document.getElementById('btnTestAllHindi');
        if (allBtn) {
            allBtn.classList.toggle('active-hindi', activeTest.allHindiMode);
        }

        const currentQ = activeTest.questions[activeTest.currentIndex];
        if (!currentQ) return;

        if (activeTest.allHindiMode && !translationCache[currentQ.id]) {
            if (currentQ.question_hi && currentQ.options_hi && currentQ.options_hi.length === currentQ.options.length) {
                translationCache[currentQ.id] = { question: currentQ.question_hi, options: currentQ.options_hi };
            } else {
                const embedded = extractEmbeddedHindiQuestion(currentQ);
                if (embedded && /[ऀ-ॿ]/.test(embedded.question)) {
                    translationCache[currentQ.id] = embedded;
                } else {
                    try {
                        if (btn) btn.textContent = 'Translating...';
                        const trQ = await fetchGoogleTranslate(currentQ.question);
                        const trOpts = await Promise.all(currentQ.options.map(o => fetchGoogleTranslate(o)));
                        translationCache[currentQ.id] = { question: trQ, options: trOpts };
                        if (btn) btn.textContent = 'A / अ English';
                    } catch (e) {
                        if (btn) btn.textContent = 'A / अ English';
                    }
                }
            }
        }

        renderQuestionTextAndOptions(currentQ);
        const expBox = document.getElementById('webQuestionExplanation');
        if (expBox && expBox.style.display !== 'none') {
            showQuestionExplanation(currentQ);
        }

        if (activeTest.allHindiMode) {
            const nextQ = activeTest.questions[activeTest.currentIndex + 1];
            if (nextQ && !translationCache[nextQ.id] && (!nextQ.question_hi || !nextQ.options_hi)) {
                fetchGoogleTranslate(nextQ.question).then(async (trQ) => {
                    const trOpts = await Promise.all((nextQ.options || []).map(o => fetchGoogleTranslate(o)));
                    translationCache[nextQ.id] = { question: trQ, options: trOpts };
                }).catch(() => {});
            }
        }
    }

    window.toggleTestLanguage = toggleTestLanguage;
    window.toggleAllHindiMode = toggleAllHindiMode;
    window.startPracticeTest = launchWebTest;
    window.handlePrevQuestion = handlePrevQuestion;
    window.handleNextQuestion = handleNextQuestion;

    window.toggleResultsReview = function () {
        const accordion = document.getElementById('resultsReviewList');
        const btn = document.getElementById('btnToggleReview');
        if (!accordion || !btn) return;
        const isShown = accordion.style.display === 'block';
        accordion.style.display = isShown ? 'none' : 'block';
        btn.textContent = isShown ? 'View Question Review' : 'Hide Review ✕';
    };

    window.retestCurrentSet = function () {
        if (!activeTest.questions || activeTest.questions.length === 0) return;
        launchWebTest(activeTest.questions, activeTest.title, activeTest.subtitle, activeTest.setKey);
    };

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        if (!activeTest.isOpen) return;
        if (document.getElementById('webTestResultsView').style.display === 'block') return;

        if (e.key === 'Escape') {
            confirmExitTest();
            return;
        }

        if (!activeTest.isAnswerLocked) {
            if (e.key === '1' || e.key === 'a' || e.key === 'A') handleOptionSelected(0);
            else if (e.key === '2' || e.key === 'b' || e.key === 'B') handleOptionSelected(1);
            else if (e.key === '3' || e.key === 'c' || e.key === 'C') handleOptionSelected(2);
            else if (e.key === '4' || e.key === 'd' || e.key === 'D') handleOptionSelected(3);
            else if (e.key === 'ArrowLeft' && activeTest.currentIndex > 0) {
                e.preventDefault();
                handlePrevQuestion();
            }
        } else {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleNextQuestion();
            }
        }
    });

    async function initPortal() {
        const questionsData = await loadAllQuestions();
        QUIZEE_CURRICULUM = buildCurriculum(questionsData);

        renderSubjectTabs();
        renderLastPracticedBanner();
        renderTopicsGrid();
        updatePortalOrderUI();
        updatePortalVisualUI();

        const searchInput = document.getElementById('portalSearchInput');
        const clearBtn = document.getElementById('portalSearchClear');
        let searchDebounceTimer = null;
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                portalState.searchQuery = e.target.value;
                if (clearBtn) clearBtn.style.display = e.target.value ? 'block' : 'none';
                clearTimeout(searchDebounceTimer);
                searchDebounceTimer = setTimeout(() => {
                    renderTopicsGrid();
                }, 120);
            });
        }
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                clearTimeout(searchDebounceTimer);
                searchInput.value = '';
                portalState.searchQuery = '';
                clearBtn.style.display = 'none';
                renderTopicsGrid();
            });
        }

        const btnConfirmExit = document.getElementById('btnConfirmExit');
        const btnConfirmStay = document.getElementById('btnConfirmStay');
        if (btnConfirmExit) {
            btnConfirmExit.addEventListener('click', () => {
                const confirmModal = document.getElementById('webExitConfirmModal');
                if (confirmModal) confirmModal.classList.remove('active');
                closeWebTest();
            });
        }
        if (btnConfirmStay) {
            btnConfirmStay.addEventListener('click', () => {
                const confirmModal = document.getElementById('webExitConfirmModal');
                if (confirmModal) confirmModal.classList.remove('active');
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPortal);
    } else {
        initPortal();
    }

})();
