/**
 * PARMAR SSC FATMAN GK — TOPIC & SET PORTAL ENGINE
 * Matches Quizee Topic Sets UI (web_tests.js)
 */

(function () {
    'use strict';

    const SUBJECT_CONFIG = [
        { key: 'Geography', cls: 'fatman-sub-geography', iconKey: 'geography', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>' },
        { key: 'Ancient History', cls: 'fatman-sub-ancient', iconKey: 'history', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><polygon points="12 2 20 7 4 7"/></svg>' },
        { key: 'Medieval History', cls: 'fatman-sub-medieval', iconKey: 'history', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/></svg>' },
        { key: 'Modern History', cls: 'fatman-sub-modern', iconKey: 'history', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>' },
        { key: 'Polity', cls: 'fatman-sub-polity', iconKey: 'polity', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M5 7h14"/><path d="M5 7l-2 6h4l-2-6z"/><path d="M19 7l-2 6h4l-2-6z"/></svg>' },
        { key: 'Economics', cls: 'fatman-sub-economics', iconKey: 'economics', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>' },
        { key: 'Physics', cls: 'fatman-sub-physics', iconKey: 'math', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M12 2a10 10 0 0 1 0 20"/><path d="M2 12a10 10 0 0 1 20 0"/></svg>' },
        { key: 'Chemistry', cls: 'fatman-sub-chemistry', iconKey: 'biology', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/></svg>' },
        { key: 'Biology', cls: 'fatman-sub-biology', iconKey: 'biology', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/><path d="M17 6l-2.5-2.5"/><path d="M14 8l-1-1"/><path d="M7 18l2.5 2.5"/><path d="M3.5 14.5l.5.5"/><path d="M20 9l.5.5"/></svg>' },
        { key: 'Environment', cls: 'fatman-sub-environment', iconKey: 'geography', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>' },
        { key: 'Static GK', cls: 'fatman-sub-static', iconKey: 'static_gk', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>' }
    ];

    let allSets = [];
    let portalState = {
        activeSubject: 'Geography',
        searchQuery: '',
        selectedSets: new Set(),
        expandedSets: new Set(),
        selectedMultiCount: 50,
        shuffleQuestions: localStorage.getItem('fatman_order_mode') === 'shuffle'
    };

    let activeTest = {
        isOpen: false,
        title: '',
        subtitle: '',
        setKey: null,
        setNumber: null,
        isFullSetMode: false,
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

    function getSubjectMeta(subjKey) {
        return SUBJECT_CONFIG.find(s => s.key === subjKey) || SUBJECT_CONFIG[0];
    }

    function getSetProgress(setNumber, totalQuestions) {
        const key = `fatman_set_${setNumber}`;
        const isCompleted = localStorage.getItem(`${key}_completed`) === 'true';
        const score = parseInt(localStorage.getItem(`${key}_score`) || '0', 10);
        const totalAttempted = parseInt(localStorage.getItem(`${key}_total`) || `${totalQuestions}`, 10);
        const accuracy = (isCompleted && totalAttempted > 0)
            ? Math.min(100, Math.round((score / totalAttempted) * 100))
            : 0;
        let mistakes = [];
        try {
            mistakes = JSON.parse(localStorage.getItem(`${key}_mistakes`) || '[]');
        } catch (e) {
            mistakes = [];
        }

        let statusBadge = '';
        if (isCompleted) {
            if (accuracy >= 80) statusBadge = `Mastered · ${accuracy}%`;
            else if (accuracy >= 50) statusBadge = `Passed · ${accuracy}%`;
            else statusBadge = `Retry · ${accuracy}%`;
        }

        return { key, isCompleted, score, totalAttempted, accuracy, statusBadge, mistakes };
    }

    function init() {
        if (!window.FATMAN_GK_DATA || !Array.isArray(window.FATMAN_GK_DATA.sets)) {
            console.error('FATMAN_GK_DATA not loaded');
            return;
        }
        allSets = window.FATMAN_GK_DATA.sets;
        renderLastPracticedBanner();
        renderSubjectTabs();
        renderTopicsGrid();
        setupEventListeners();
        updateOrderToggleUI();
    }

    function renderLastPracticedBanner() {
        const banner = document.getElementById('fatmanResumeBanner');
        if (!banner) return;

        const raw = localStorage.getItem('fatman_last_practiced');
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
                        <div class="resume-title">Resume: ${escapeHtml(data.title)}</div>
                        <div class="resume-meta">Last Score: <b>${data.score}/${data.total}</b> (${acc}%)</div>
                    </div>
                </div>
                <button class="btn-resume" id="btnFatmanResumeLast">
                    <span>Retest set</span>
                </button>
            `;
            banner.style.display = 'flex';

            const btn = document.getElementById('btnFatmanResumeLast');
            if (btn && data.setNumber) {
                btn.addEventListener('click', () => startFatmanSet(data.setNumber, !!data.isDrill));
            }
        } catch (e) {
            banner.style.display = 'none';
        }
    }

    function renderSubjectTabs() {
        const container = document.getElementById('fatmanSubjectTabs');
        if (!container) return;

        const tabs = SUBJECT_CONFIG.map(sub => {
            const count = allSets.filter(s => s.subject === sub.key).length;
            return {
                key: sub.key,
                name: sub.key,
                cls: sub.cls,
                icon: sub.icon,
                count: `${count} Sets`,
                rawCount: count
            };
        }).filter(t => t.rawCount > 0);

        tabs.push({
            key: 'All',
            name: 'All',
            cls: '',
            icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
            count: `${allSets.length} Sets`,
            rawCount: allSets.length
        });

        container.innerHTML = tabs.map(tab => `
            <button type="button" class="subject-tab-btn ${tab.cls} ${portalState.activeSubject === tab.key ? 'active' : ''}" data-subject="${tab.key}">
                ${tab.icon}
                <span>${tab.name}</span>
                <span class="tab-count-badge">${tab.count}</span>
            </button>
        `).join('');

        container.querySelectorAll('.subject-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                portalState.activeSubject = btn.getAttribute('data-subject');
                renderSubjectTabs();
                renderTopicsGrid();
            });
        });
    }

    function getFilteredSets() {
        const q = portalState.searchQuery.trim().toLowerCase();
        return allSets.filter(s => {
            if (!q && portalState.activeSubject !== 'All' && s.subject !== portalState.activeSubject) {
                return false;
            }
            if (!q) return true;

            const hay = [
                `set ${s.setNumber}`,
                `set ${String(s.setNumber).padStart(2, '0')}`,
                s.subject,
                `p.${s.bookPages}`,
                `pages ${s.bookPages}`,
                ...(s.topics || [])
            ].join(' ').toLowerCase();

            if (hay.includes(q)) return true;

            const pageNum = parseInt(q.replace(/^p\.?/i, ''), 10);
            if (!isNaN(pageNum) && pageNum >= s.bookPageStart && pageNum <= s.bookPageEnd) {
                return true;
            }
            return false;
        });
    }

    function renderTopicsGrid() {
        const grid = document.getElementById('fatmanTopicsGrid');
        if (!grid) return;

        const filtered = getFilteredSets();

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align:center; padding: 40px 20px; background:var(--card-bg); border:1px dashed var(--card-border-strong); border-radius:14px;">
                    <div style="font-size:15px; font-weight:600; color:var(--text-main);">No matching sets found</div>
                    <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">Try another topic, set number, or page number (e.g. 45).</div>
                </div>
            `;
            updateMultiDockUI();
            return;
        }

        grid.innerHTML = filtered.map((s, idx) => {
            const qList = s.questions || [];
            const totalQs = qList.length;
            const prog = getSetProgress(s.setNumber, totalQs);
            const subMeta = getSubjectMeta(s.subject);
            const isChecked = portalState.selectedSets.has(s.setNumber);
            const isExp = portalState.expandedSets.has(s.setNumber);

            const topicsList = (s.topics && s.topics.length > 0) ? s.topics : [s.subject];
            const cardTitle = `Set ${String(s.setNumber).padStart(2, '0')} · ${topicsList.slice(0, 2).join(', ')}`;
            const topicVis = (typeof window.getQuizeeTopicVisual === 'function')
                ? window.getQuizeeTopicVisual(topicsList[0] || s.subject, subMeta.iconKey, idx)
                : { icon: subMeta.icon, style: '' };

            let completionPillClass = 'completion-unattempted';
            let completionPillText = '0/1 Done';
            if (prog.isCompleted) {
                completionPillClass = prog.accuracy >= 80 ? 'completion-mastered' : 'completion-good';
                completionPillText = `${prog.accuracy}% Done`;
            }
            const progressPct = prog.isCompleted ? 100 : 0;

            const isUnder50 = totalQs <= 50;
            const wrongBtnHtml = (prog.mistakes && prog.mistakes.length > 0)
                ? `<button type="button" class="btn-set-wrong" data-action="setWrong" data-setnum="${s.setNumber}">Wrong (${prog.mistakes.length})</button>`
                : '';

            const expandedHtml = `
                <div class="fatman-set-topics-line">
                    <b>Topics (p.${s.bookPages}):</b> ${escapeHtml(topicsList.join(' · '))}
                </div>
                <div class="web-set-card ${prog.isCompleted ? 'set-completed' : ''}">
                    <div class="set-card-left">
                        <div class="set-card-header-line">
                            <span class="set-card-title">Set ${s.setNumber}</span>
                            <span class="set-range-tag">(Pages ${s.bookPages})</span>
                        </div>
                        ${prog.statusBadge ? `<span class="set-badge-done badge-${prog.accuracy >= 80 ? 'mastered' : (prog.accuracy >= 50 ? 'passed' : 'retry')}">${prog.statusBadge}</span>` : ''}
                    </div>
                    <div class="set-card-actions">
                        ${wrongBtnHtml}
                        ${!isUnder50 ? `<button type="button" class="btn-set-50" data-action="set50" data-setnum="${s.setNumber}">50 Qs Drill</button>` : ''}
                        <button type="button" class="btn-set-full" data-action="setFull" data-setnum="${s.setNumber}">
                            ${isUnder50 ? `Start (${totalQs})` : `Full (${totalQs})`}
                        </button>
                    </div>
                </div>
            `;

            return `
                <div class="web-topic-card ${subMeta.cls} ${isChecked ? 'selected' : ''}" id="fatman_card_${s.setNumber}">
                    <div class="topic-card-top">
                        <input type="checkbox" class="topic-select-checkbox" data-setnum="${s.setNumber}" ${isChecked ? 'checked' : ''} title="Select for custom mixed test">
                        <span class="card-icon-badge topic-sub-icon" style="${topicVis.style}" aria-hidden="true">${topicVis.icon}</span>
                        <div class="topic-main-info">
                            <div class="topic-card-title">${escapeHtml(cardTitle)}</div>
                            <div class="topic-card-meta">Pages ${s.bookPages} (${s.pageCount} pgs) · ${totalQs} Questions</div>
                        </div>
                        <span class="topic-completion-pill ${completionPillClass}">${completionPillText}</span>
                    </div>

                    <div class="topic-progress-track">
                        <div class="topic-progress-fill" style="width: ${progressPct}%;"></div>
                    </div>

                    <div class="topic-card-actions">
                        <button type="button" class="btn-toggle-sets" data-action="toggleSets" data-setnum="${s.setNumber}">
                            <span>${isExp ? 'Hide Details ▲' : 'View Set & Topics ▼'}</span>
                        </button>
                        <button type="button" class="btn-topic-drill" data-action="setFull" data-setnum="${s.setNumber}">
                            Start (${totalQs} Qs)
                        </button>
                    </div>

                    <div class="topic-sets-container" id="fatman_sets_box_${s.setNumber}" style="display:${isExp ? 'flex' : 'none'};">
                        ${expandedHtml}
                    </div>
                </div>
            `;
        }).join('');

        attachGridListeners(grid);
        updateMultiDockUI();
    }

    function attachGridListeners(grid) {
        grid.querySelectorAll('.topic-select-checkbox').forEach(cb => {
            cb.addEventListener('change', () => {
                const num = parseInt(cb.getAttribute('data-setnum'), 10);
                if (cb.checked) portalState.selectedSets.add(num);
                else portalState.selectedSets.delete(num);
                const card = document.getElementById(`fatman_card_${num}`);
                if (card) card.classList.toggle('selected', cb.checked);
                updateMultiDockUI();
            });
        });

        grid.querySelectorAll('[data-action="toggleSets"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const box = document.getElementById(`fatman_sets_box_${num}`);
                if (!box) return;
                const isExp = portalState.expandedSets.has(num);
                if (isExp) {
                    portalState.expandedSets.delete(num);
                    box.style.display = 'none';
                    btn.innerHTML = '<span>View Set & Topics ▼</span>';
                } else {
                    portalState.expandedSets.add(num);
                    box.style.display = 'flex';
                    btn.innerHTML = '<span>Hide Details ▲</span>';
                }
            });
        });

        grid.querySelectorAll('[data-action="setFull"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanSet(num, false);
            });
        });

        grid.querySelectorAll('[data-action="set50"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanSet(num, true);
            });
        });

        grid.querySelectorAll('[data-action="setWrong"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanWrongDrill(num);
            });
        });
    }

    function updateMultiDockUI() {
        const dock = document.getElementById('fatmanMultiDock');
        if (!dock) return;

        if (portalState.selectedSets.size > 0) {
            let totalPool = 0;
            portalState.selectedSets.forEach(num => {
                const s = allSets.find(x => x.setNumber === num);
                if (s) totalPool += (s.questions || []).length;
            });
            document.getElementById('fatmanDockSelectedText').textContent =
                `Selected: ${portalState.selectedSets.size} Sets (${totalPool.toLocaleString()} Qs)`;
            document.getElementById('btnStartFatmanMixed').textContent =
                `Start custom mixed test (${portalState.selectedMultiCount} Qs)`;
            dock.style.display = 'block';
        } else {
            dock.style.display = 'none';
        }
    }

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function updateOrderToggleUI() {
        const seqBtn = document.getElementById('fatmanOrderSeq');
        const shufBtn = document.getElementById('fatmanOrderShuf');
        if (seqBtn) seqBtn.classList.toggle('active', !portalState.shuffleQuestions);
        if (shufBtn) shufBtn.classList.toggle('active', portalState.shuffleQuestions);
    }

    window.setFatmanOrder = function (shouldShuffle) {
        portalState.shuffleQuestions = !!shouldShuffle;
        localStorage.setItem('fatman_order_mode', portalState.shuffleQuestions ? 'shuffle' : 'sequence');
        updateOrderToggleUI();
    };

    window.toggleFatmanOrder = function () {
        window.setFatmanOrder(!portalState.shuffleQuestions);
    };

    function startFatmanSet(setNumber, isDrill50) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s || !s.questions || s.questions.length === 0) return;

        const ordered = portalState.shuffleQuestions ? shuffleArray(s.questions) : s.questions.slice();
        const qs = isDrill50 ? ordered.slice(0, 50) : ordered;
        const title = `Set ${String(s.setNumber).padStart(2, '0')} · ${s.subject}`;
        const subtitle = isDrill50
            ? `Pages ${s.bookPages} · 50 Qs Drill (${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`
            : `Pages ${s.bookPages} · Complete ${qs.length} Qs (${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`;

        launchWebTest(qs, title, subtitle, `fatman_set_${s.setNumber}`, s.setNumber, !isDrill50);
    }

    function startFatmanWrongDrill(setNumber) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s) return;
        const prog = getSetProgress(setNumber, (s.questions || []).length);
        const mistakeSet = new Set(prog.mistakes);
        const qs = (s.questions || []).filter((_, i) => mistakeSet.has(i));
        if (qs.length === 0) {
            startFatmanSet(setNumber, false);
            return;
        }
        launchWebTest(
            qs,
            `Set ${String(s.setNumber).padStart(2, '0')} · Wrong Drill`,
            `${s.subject} · Pages ${s.bookPages} (${qs.length} Qs)`,
            null,
            s.setNumber,
            false
        );
    }

    window.startFatmanCustomMixed = function () {
        const pool = [];
        portalState.selectedSets.forEach(num => {
            const s = allSets.find(x => x.setNumber === num);
            if (s && s.questions) pool.push(...s.questions);
        });
        if (pool.length === 0) return;
        const count = Math.min(portalState.selectedMultiCount, pool.length);
        const picked = (portalState.shuffleQuestions ? shuffleArray(pool) : pool).slice(0, count);
        launchWebTest(
            picked,
            `Fatman GK Mixed (${count} Qs)`,
            `From ${portalState.selectedSets.size} selected sets`,
            null,
            null,
            false
        );
    };

    window.clearFatmanSelections = function () {
        portalState.selectedSets.clear();
        renderTopicsGrid();
    };

    window.selectFatmanMultiCount = function (count) {
        portalState.selectedMultiCount = count;
        document.querySelectorAll('#fatmanMultiDock .dock-chip').forEach(c => {
            c.classList.toggle('active', parseInt(c.textContent, 10) === count);
        });
        const btn = document.getElementById('btnStartFatmanMixed');
        if (btn) btn.textContent = `Start custom mixed test (${count} Qs)`;
    };

    function launchWebTest(questions, title, subtitle, setKey, setNumber, isFullSetMode) {
        activeTest = {
            isOpen: true,
            title,
            subtitle,
            setKey,
            setNumber,
            isFullSetMode: !!isFullSetMode,
            questions,
            currentIndex: 0,
            score: 0,
            isAnswerLocked: false,
            isHindiMode: false,
            allHindiMode: false,
            reviewItems: [],
            timerSeconds: 0,
            timerInterval: null
        };

        const modal = document.getElementById('webTestModal');
        if (modal) modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        document.getElementById('webTestActiveBody').style.display = 'block';
        document.getElementById('webTestFooter').style.display = 'flex';
        document.getElementById('webTestResultsView').style.display = 'none';
        document.getElementById('webTestHeaderTitle').textContent = title;
        document.getElementById('webTestScorePill').textContent = 'Score: 0';

        const langBtn = document.getElementById('btnTestTranslate');
        if (langBtn) {
            langBtn.classList.remove('active-hindi');
            langBtn.textContent = 'अ / A Hindi';
        }
        const allHindiBtn = document.getElementById('btnTestAllHindi');
        if (allHindiBtn) {
            allHindiBtn.classList.remove('active-hindi');
        }

        clearInterval(activeTest.timerInterval);
        activeTest.timerInterval = setInterval(() => {
            activeTest.timerSeconds++;
        }, 1000);

        displayActiveQuestion(0);
    }

    function displayActiveQuestion(idx) {
        activeTest.currentIndex = idx;
        activeTest.isAnswerLocked = false;

        const total = activeTest.questions.length;
        const currentQ = activeTest.questions[idx];

        document.getElementById('webTestHeaderProgress').textContent = `Question ${idx + 1} of ${total}`;
        document.getElementById('webTestProgressFill').style.width = `${Math.round((idx / total) * 100)}%`;

        const topicTag = document.getElementById('fatmanQTopicTag');
        const pageTag = document.getElementById('fatmanQPageTag');
        if (topicTag) topicTag.textContent = currentQ.topic || 'Fatman GK';
        if (pageTag) pageTag.textContent = currentQ.bookPage ? `Fatman GK · p.${currentQ.bookPage}` : '';

        const expBox = document.getElementById('webQuestionExplanation');
        if (expBox) {
            expBox.style.display = 'none';
            expBox.innerHTML = '';
        }

        const skipBtn = document.getElementById('btnTestSkip');
        if (skipBtn) skipBtn.style.display = 'inline-block';

        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) {
            nextBtn.disabled = true;
            nextBtn.textContent = (idx === total - 1) ? 'Finish Test ✓' : 'Next Question ➔';
        }

        renderQuestionTextAndOptions(currentQ);

        if (activeTest.isHindiMode || activeTest.allHindiMode) {
            ensureQuestionTranslated(currentQ, idx);
            const nextQ = activeTest.questions[idx + 1];
            if (nextQ && !translationCache[nextQ.id]) {
                ensureQuestionTranslated(nextQ, idx + 1, true);
            }
        }
    }

    function renderQuestionTextAndOptions(currentQ) {
        const qTextEl = document.getElementById('webQuestionText');
        const optionsBox = document.getElementById('webOptionsContainer');
        if (!qTextEl || !optionsBox) return;

        let displayQ = currentQ.question;
        let displayOpts = currentQ.options;

        if (activeTest.isHindiMode && translationCache[currentQ.id]) {
            displayQ = translationCache[currentQ.id].question;
            displayOpts = translationCache[currentQ.id].options;
        }

        qTextEl.textContent = displayQ;
        optionsBox.innerHTML = '';

        const badges = ['A', 'B', 'C', 'D'];
        displayOpts.forEach((optText, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'web-option-btn';
            btn.setAttribute('data-index', i);
            btn.innerHTML = `
                <span class="web-option-badge">${badges[i]}</span>
                <span class="web-option-text">${escapeHtml(optText)}</span>
                <span class="web-option-feedback-icon" id="feedback_icon_${i}"></span>
            `;
            btn.addEventListener('click', () => handleOptionSelected(i));
            optionsBox.appendChild(btn);
        });
    }

    function handleOptionSelected(selectedIndex) {
        if (activeTest.isAnswerLocked) return;
        activeTest.isAnswerLocked = true;

        const currentQ = activeTest.questions[activeTest.currentIndex];
        const isCorrect = (selectedIndex === currentQ.correctIndex);

        const allButtons = document.querySelectorAll('#webOptionsContainer .web-option-btn');
        allButtons.forEach(b => b.disabled = true);

        const chosenBtn = allButtons[selectedIndex];
        if (isCorrect) {
            activeTest.score++;
            document.getElementById('webTestScorePill').textContent = `Score: ${activeTest.score}`;
            if (chosenBtn) {
                chosenBtn.classList.add('opt-correct');
                const icon = chosenBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = '✓';
            }
        } else {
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

        activeTest.reviewItems.push({
            qNum: activeTest.currentIndex + 1,
            qIndex: activeTest.currentIndex,
            question: currentQ,
            selectedIndex,
            isCorrect
        });

        showQuestionExplanation(currentQ);

        const skipBtn = document.getElementById('btnTestSkip');
        if (skipBtn) skipBtn.style.display = 'none';
        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) nextBtn.disabled = false;
    }

    window.handleSkipQuestion = function () {
        if (activeTest.isAnswerLocked) return;
        activeTest.isAnswerLocked = true;

        const currentQ = activeTest.questions[activeTest.currentIndex];
        const allButtons = document.querySelectorAll('#webOptionsContainer .web-option-btn');
        allButtons.forEach(b => b.disabled = true);

        if (currentQ.correctIndex < allButtons.length) {
            const correctBtn = allButtons[currentQ.correctIndex];
            correctBtn.classList.add('opt-correct');
            const icon = correctBtn.querySelector('.web-option-feedback-icon');
            if (icon) icon.textContent = '✓';
        }

        activeTest.reviewItems.push({
            qNum: activeTest.currentIndex + 1,
            qIndex: activeTest.currentIndex,
            question: currentQ,
            selectedIndex: -1,
            isCorrect: false
        });

        showQuestionExplanation(currentQ);

        const skipBtn = document.getElementById('btnTestSkip');
        if (skipBtn) skipBtn.style.display = 'none';
        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) nextBtn.disabled = false;
    };

    function showQuestionExplanation(q) {
        const expBox = document.getElementById('webQuestionExplanation');
        if (!expBox) return;
        if (!q.explanation) {
            expBox.style.display = 'none';
            return;
        }

        let expText = q.explanation;
        if (activeTest.isHindiMode && translationCache[q.id] && translationCache[q.id].explanation) {
            expText = translationCache[q.id].explanation;
        }

        expBox.innerHTML = `
            <div class="active-explanation-card">
                <div class="active-exp-header">
                    <span class="active-exp-title">Fact Reference</span>
                    <span class="active-exp-pill">${q.bookPage ? `Page ${q.bookPage}` : 'Fatman GK'}</span>
                </div>
                <div class="active-exp-content">
                    <div class="exp-bullet-row"><div class="exp-text">${escapeHtml(expText)}</div></div>
                </div>
            </div>
        `;
        expBox.style.display = 'block';
    }

    window.handleNextQuestion = function () {
        if (activeTest.currentIndex + 1 < activeTest.questions.length) {
            displayActiveQuestion(activeTest.currentIndex + 1);
        } else {
            showWebTestResults();
        }
    };

    function showWebTestResults() {
        clearInterval(activeTest.timerInterval);
        document.getElementById('webTestProgressFill').style.width = '100%';
        document.getElementById('webTestActiveBody').style.display = 'none';
        document.getElementById('webTestFooter').style.display = 'none';
        document.getElementById('webTestResultsView').style.display = 'block';

        const total = activeTest.questions.length;
        const correct = activeTest.score;
        const wrong = activeTest.reviewItems.filter(r => !r.isCorrect && r.selectedIndex !== -1).length;
        const skipped = activeTest.reviewItems.filter(r => r.selectedIndex === -1).length;
        const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

        document.getElementById('resultsMainTitle').textContent = 'Test Completed';
        document.getElementById('resultsSubtitle').textContent = `${activeTest.title} · ${activeTest.subtitle}`;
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

        if (activeTest.setKey && activeTest.setNumber !== null) {
            localStorage.setItem(`${activeTest.setKey}_completed`, 'true');
            localStorage.setItem(`${activeTest.setKey}_score`, correct.toString());
            localStorage.setItem(`${activeTest.setKey}_total`, total.toString());
            localStorage.setItem(`${activeTest.setKey}_timestamp`, Date.now().toString());

            if (activeTest.isFullSetMode) {
                const wrongIndices = activeTest.reviewItems
                    .filter(r => !r.isCorrect)
                    .map(r => r.qIndex);
                localStorage.setItem(`${activeTest.setKey}_mistakes`, JSON.stringify(wrongIndices));
            }

            localStorage.setItem('fatman_last_practiced', JSON.stringify({
                setKey: activeTest.setKey,
                setNumber: activeTest.setNumber,
                isDrill: !activeTest.isFullSetMode,
                title: `${activeTest.title} (${activeTest.subtitle})`,
                score: correct,
                total: total,
                timestamp: Date.now()
            }));

            renderLastPracticedBanner();
            renderTopicsGrid();
        }

        const retryWrongBtn = document.getElementById('btnRetryWrongResults');
        if (retryWrongBtn) {
            const wrongQs = activeTest.reviewItems
                .filter(r => !r.isCorrect)
                .map(r => r.question);
            if (wrongQs.length > 0) {
                retryWrongBtn.style.display = 'inline-flex';
                retryWrongBtn.innerHTML = `<span>Retry Wrong (${wrongQs.length})</span>`;
                retryWrongBtn.onclick = () => {
                    launchWebTest(
                        wrongQs,
                        `${activeTest.title} · Wrong Drill`,
                        `${wrongQs.length} Questions`,
                        null,
                        activeTest.setNumber,
                        false
                    );
                };
            } else {
                retryWrongBtn.style.display = 'none';
            }
        }

        const accordion = document.getElementById('resultsReviewList');
        const toggleBtn = document.getElementById('btnToggleReview');
        if (accordion) accordion.style.display = 'none';
        if (toggleBtn) toggleBtn.innerHTML = '<span>📋 View Detailed Question Review</span>';

        renderReviewList();
    }

    function renderReviewList() {
        const accordion = document.getElementById('resultsReviewList');
        if (!accordion) return;

        const badges = ['A', 'B', 'C', 'D'];
        accordion.innerHTML = activeTest.reviewItems.map(item => {
            const q = item.question;
            const statusClass = item.isCorrect ? 'is-correct' : (item.selectedIndex === -1 ? 'is-skipped' : 'is-wrong');
            const statusText = item.isCorrect ? '✓ Correct' : (item.selectedIndex === -1 ? 'Skipped' : '✕ Wrong');
            const statusColor = item.isCorrect ? '#10b981' : (item.selectedIndex === -1 ? '#f59e0b' : '#ef4444');

            const yourChoiceHtml = (item.selectedIndex !== -1)
                ? `<div class="review-item-choice ${item.isCorrect ? 'choice-correct' : 'choice-your-wrong'}"><b>Your Answer (${badges[item.selectedIndex]}):</b> ${escapeHtml(q.options[item.selectedIndex])}</div>`
                : `<div class="review-item-choice choice-your-wrong" style="color:#f59e0b;"><b>Your Answer:</b> Skipped</div>`;

            const correctChoiceHtml = `<div class="review-item-choice choice-correct"><b>Correct Answer (${badges[q.correctIndex]}):</b> ${escapeHtml(q.options[q.correctIndex])}</div>`;
            const explanationHtml = q.explanation
                ? `<div class="review-explanation-card"><div class="review-exp-header">Fact Reference (p.${q.bookPage || '-'}):</div><div class="review-exp-content"><div class="exp-bullet-row"><div class="exp-text">${escapeHtml(q.explanation)}</div></div></div></div>`
                : '';

            return `
                <div class="review-item-card ${statusClass}">
                    <div class="review-item-header">
                        <span style="color:#94a3b8;">Question ${item.qNum} · <span style="color:#818cf8;">${escapeHtml(q.topic || 'Fatman GK')} (p.${q.bookPage || '-'})</span></span>
                        <span style="color:${statusColor}; font-weight:700;">${statusText}</span>
                    </div>
                    <div class="review-item-qtext">${escapeHtml(q.question)}</div>
                    ${yourChoiceHtml}
                    ${!item.isCorrect ? correctChoiceHtml : ''}
                    ${explanationHtml}
                </div>
            `;
        }).join('');
    }

    async function fetchGoogleTranslate(text) {
        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=hi&dt=t&q=${encodeURIComponent(text)}`;
            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                if (data && data[0]) return data[0].map(s => s[0]).join('');
            }
        } catch (e) {}
        return text;
    }

    function syncHindiButtonsUI() {
        const btn = document.getElementById('btnTestTranslate');
        if (btn) {
            btn.classList.toggle('active-hindi', activeTest.isHindiMode);
            btn.textContent = activeTest.isHindiMode ? 'A / अ English' : 'अ / A Hindi';
        }
        const allBtn = document.getElementById('btnTestAllHindi');
        if (allBtn) {
            allBtn.classList.toggle('active-hindi', activeTest.allHindiMode);
        }
    }

    async function ensureQuestionTranslated(q, targetIndex, isPrefetch) {
        if (!q) return;
        if (!translationCache[q.id]) {
            const btn = document.getElementById('btnTestTranslate');
            try {
                if (!isPrefetch && btn && activeTest.currentIndex === targetIndex) {
                    btn.textContent = 'Translating...';
                }
                const [trQ, trOpts, trExp] = await Promise.all([
                    fetchGoogleTranslate(q.question),
                    Promise.all((q.options || []).map(o => fetchGoogleTranslate(o))),
                    q.explanation ? fetchGoogleTranslate(q.explanation) : Promise.resolve('')
                ]);
                translationCache[q.id] = { question: trQ, options: trOpts, explanation: trExp };
            } catch (e) {}
        }

        if (!isPrefetch && activeTest.isOpen && activeTest.currentIndex === targetIndex && (activeTest.isHindiMode || activeTest.allHindiMode)) {
            syncHindiButtonsUI();
            renderQuestionTextAndOptions(q);
            const expBox = document.getElementById('webQuestionExplanation');
            if (expBox && expBox.style.display !== 'none') {
                showQuestionExplanation(q);
            }
        }
    }

    window.toggleTestLanguage = async function () {
        activeTest.isHindiMode = !activeTest.isHindiMode;
        if (!activeTest.isHindiMode) {
            activeTest.allHindiMode = false;
        }
        syncHindiButtonsUI();

        const currentQ = activeTest.questions[activeTest.currentIndex];
        if (!currentQ) return;

        if (activeTest.isHindiMode) {
            await ensureQuestionTranslated(currentQ, activeTest.currentIndex, false);
        } else {
            renderQuestionTextAndOptions(currentQ);
            const expBox = document.getElementById('webQuestionExplanation');
            if (expBox && expBox.style.display !== 'none') {
                showQuestionExplanation(currentQ);
            }
        }
    };

    window.toggleAllHindiMode = async function () {
        activeTest.allHindiMode = !activeTest.allHindiMode;
        activeTest.isHindiMode = activeTest.allHindiMode;
        syncHindiButtonsUI();

        const currentQ = activeTest.questions[activeTest.currentIndex];
        if (!currentQ) return;

        if (activeTest.allHindiMode) {
            await ensureQuestionTranslated(currentQ, activeTest.currentIndex, false);
            const nextQ = activeTest.questions[activeTest.currentIndex + 1];
            if (nextQ && !translationCache[nextQ.id]) {
                ensureQuestionTranslated(nextQ, activeTest.currentIndex + 1, true);
            }
        } else {
            renderQuestionTextAndOptions(currentQ);
            const expBox = document.getElementById('webQuestionExplanation');
            if (expBox && expBox.style.display !== 'none') {
                showQuestionExplanation(currentQ);
            }
        }
    };

    window.confirmExitTest = function () {
        if (!activeTest.isOpen) return;
        if (document.getElementById('webTestResultsView').style.display === 'block') {
            window.closeWebTest();
            return;
        }
        const confirmModal = document.getElementById('webExitConfirmModal');
        if (confirmModal) confirmModal.classList.add('active');
    };

    window.closeWebTest = function () {
        clearInterval(activeTest.timerInterval);
        activeTest.isOpen = false;
        const modal = document.getElementById('webTestModal');
        if (modal) modal.classList.remove('active');
        document.body.style.overflow = '';
    };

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
        launchWebTest(activeTest.questions, activeTest.title, activeTest.subtitle, activeTest.setKey, activeTest.setNumber, activeTest.isFullSetMode);
    };

    function setupEventListeners() {
        const searchInput = document.getElementById('fatmanSearchInput');
        const searchClear = document.getElementById('fatmanSearchClear');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                portalState.searchQuery = e.target.value;
                if (searchClear) searchClear.style.display = portalState.searchQuery ? 'flex' : 'none';
                renderTopicsGrid();
            });
        }
        if (searchClear && searchInput) {
            searchClear.addEventListener('click', () => {
                searchInput.value = '';
                portalState.searchQuery = '';
                searchClear.style.display = 'none';
                renderTopicsGrid();
            });
        }

        const btnStay = document.getElementById('btnConfirmStay');
        const btnExit = document.getElementById('btnConfirmExit');
        if (btnStay) {
            btnStay.addEventListener('click', () => {
                document.getElementById('webExitConfirmModal').classList.remove('active');
            });
        }
        if (btnExit) {
            btnExit.addEventListener('click', () => {
                document.getElementById('webExitConfirmModal').classList.remove('active');
                window.closeWebTest();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (!activeTest.isOpen) return;
            if (document.getElementById('webTestResultsView').style.display === 'block') return;
            if (e.key === 'Escape') {
                window.confirmExitTest();
                return;
            }
            const k = e.key.toLowerCase();
            if (!activeTest.isAnswerLocked) {
                if (k === '1' || k === 'a') handleOptionSelected(0);
                else if (k === '2' || k === 'b') handleOptionSelected(1);
                else if (k === '3' || k === 'c') handleOptionSelected(2);
                else if (k === '4' || k === 'd') handleOptionSelected(3);
                else if (k === 's') window.handleSkipQuestion();
            } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
                e.preventDefault();
                window.handleNextQuestion();
            }
        });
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

    document.addEventListener('DOMContentLoaded', init);
})();
