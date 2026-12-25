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
        shuffleQuestions: localStorage.getItem('fatman_order_mode') === 'shuffle',
        visualsEnabled: localStorage.getItem('quizee_visuals_enabled') === 'true'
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
    const visualCache = {};
    const visualPending = {};

    function getSubjectMeta(subjKey) {
        return SUBJECT_CONFIG.find(s => s.key === subjKey) || SUBJECT_CONFIG[0];
    }

    const SUBSET_SIZE = 50;
    const DRILL_SIZE = 30;
    const Q_RECORDS_LS_KEY = 'fatman_q_records_v1';

    function loadQuestionRecords() {
        try {
            const raw = localStorage.getItem(Q_RECORDS_LS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            return {};
        }
    }

    function saveQuestionRecords(records) {
        try {
            localStorage.setItem(Q_RECORDS_LS_KEY, JSON.stringify(records));
        } catch (e) {}
    }

    function getSetNumberFromQId(qId) {
        const m = String(qId || '').match(/^fatman_s(\d+)_/i);
        return m ? parseInt(m[1], 10) : null;
    }

    function recordQuestionAttempt(q, isCorrect) {
        if (!q || !q.id) return;
        const setNum = activeTest.setNumber || getSetNumberFromQId(q.id);
        if (!setNum) return;
        const records = loadQuestionRecords();
        const k = String(setNum);
        if (!records[k]) records[k] = { done: [], wrong: [] };

        if (!records[k].done.includes(q.id)) {
            records[k].done.push(q.id);
        }
        const wrongIdx = records[k].wrong.indexOf(q.id);
        if (!isCorrect && wrongIdx === -1) {
            records[k].wrong.push(q.id);
        } else if (isCorrect && wrongIdx !== -1) {
            records[k].wrong.splice(wrongIdx, 1);
        }
        saveQuestionRecords(records);
    }

    function getSetRecordSets(setNumber) {
        const records = loadQuestionRecords();
        const rec = records[String(setNumber)] || { done: [], wrong: [] };
        return {
            doneSet: new Set(rec.done || []),
            wrongSet: new Set(rec.wrong || [])
        };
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
        updateVisualToggleUI();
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

        const filtered = getFilteredSets().slice().sort((a, b) => {
            if (!window.QuizeeStars) return 0;
            const sa = window.QuizeeStars.getStars((a.topics || []).join(' '));
            const sb = window.QuizeeStars.getStars((b.topics || []).join(' '));
            return sb - sa;
        });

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
            const { doneSet, wrongSet } = getSetRecordSets(s.setNumber);
            const subMeta = getSubjectMeta(s.subject);
            const isChecked = portalState.selectedSets.has(s.setNumber);
            const isExp = portalState.expandedSets.has(s.setNumber);

            const topicsList = (s.topics && s.topics.length > 0) ? s.topics : [s.subject];
            const cardTitle = `Set ${String(s.setNumber).padStart(2, '0')} · ${topicsList.slice(0, 2).join(', ')}`;
            const topicVis = (typeof window.getQuizeeTopicVisual === 'function')
                ? window.getQuizeeTopicVisual(topicsList[0] || s.subject, subMeta.iconKey, idx)
                : { icon: subMeta.icon, style: '' };

            const doneInSet = qList.filter(q => doneSet.has(q.id)).length;
            const leftInSet = Math.max(0, totalQs - doneInSet);
            const progressPct = totalQs > 0 ? Math.round((doneInSet / totalQs) * 100) : 0;

            let completionPillClass = 'completion-unattempted';
            let completionPillText = `${doneInSet}/${totalQs} Done`;
            if (doneInSet > 0 && doneInSet === totalQs) {
                completionPillClass = (prog.isCompleted && prog.accuracy >= 80) ? 'completion-mastered' : 'completion-good';
                completionPillText = `${totalQs}/${totalQs} Done ✓`;
            } else if (doneInSet > 0) {
                completionPillClass = 'completion-good';
            }

            // Build 50-question subsets inside this Set
            const subsets = [];
            for (let start = 0; start < totalQs; start += SUBSET_SIZE) {
                subsets.push({
                    subIndex: subsets.length,
                    start,
                    end: Math.min(start + SUBSET_SIZE, totalQs),
                    qs: qList.slice(start, start + SUBSET_SIZE)
                });
            }

            const subsetsHtml = subsets.map(sub => {
                const subTotal = sub.qs.length;
                const subDone = sub.qs.filter(q => doneSet.has(q.id)).length;
                const subLeft = subTotal - subDone;
                const subWrong = sub.qs.filter(q => wrongSet.has(q.id)).length;
                const isSubCompleted = subTotal > 0 && subDone === subTotal;

                return `
                    <div class="web-set-card ${isSubCompleted ? 'set-completed' : ''}">
                        <div class="set-card-left">
                            <div class="set-card-header-line">
                                <span class="set-card-title">Subset ${sub.subIndex + 1}</span>
                                <span class="set-range-tag">(Q ${sub.start + 1}–${sub.end})</span>
                            </div>
                            <span class="set-badge-done ${isSubCompleted ? 'badge-mastered' : (subDone > 0 ? 'badge-passed' : '')}" style="${subDone === 0 ? 'background:rgba(255,255,255,0.05); color:var(--text-muted); border-color:var(--card-border);' : ''}">
                                ${subDone}/${subTotal} Done · ${subLeft} Left
                            </span>
                        </div>
                        <div class="set-card-actions">
                            <button type="button" class="btn-set-game" data-action="subGame" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}" title="Play 3D Survival Arena (Line-wise)">🎮 Game</button>
                            ${subWrong > 0 ? `<button type="button" class="btn-set-wrong" data-action="subWrong" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}">Wrong (${subWrong})</button>` : ''}
                            ${subLeft > 0 && subDone > 0 ? `<button type="button" class="btn-set-50" data-action="subLeft" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}">Left (${subLeft})</button>` : ''}
                            ${subTotal > DRILL_SIZE ? `<button type="button" class="btn-set-50" data-action="subDrill30" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}">${DRILL_SIZE} Qs Drill</button>` : ''}
                            <button type="button" class="btn-set-full" data-action="subFull" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}">Full (${subTotal})</button>
                        </div>
                    </div>
                `;
            }).join('');

            const expandedHtml = `
                <div class="fatman-set-topics-line">
                    <b>Topics (p.${s.bookPages}):</b> ${escapeHtml(topicsList.join(' · '))}
                </div>
                ${subsetsHtml}
            `;

            return `
                <div class="web-topic-card ${subMeta.cls} ${isChecked ? 'selected' : ''}" id="fatman_card_${s.setNumber}">
                    <div class="topic-card-top">
                        <input type="checkbox" class="topic-select-checkbox" data-setnum="${s.setNumber}" ${isChecked ? 'checked' : ''} title="Select for custom mixed test">
                        <span class="card-icon-badge topic-sub-icon" style="${topicVis.style}" aria-hidden="true">${topicVis.icon}</span>
                        <div class="topic-main-info">
                            <div class="topic-card-title">${escapeHtml(cardTitle)}</div>
                            <div class="topic-card-meta">Pages ${s.bookPages} (${s.pageCount} pgs) · ${totalQs} Qs · ${subsets.length} Subsets</div>
                        </div>
                        <div class="topic-card-right-badges">
                            <span class="topic-completion-pill ${completionPillClass}">${completionPillText}</span>
                            ${window.QuizeeStars ? window.QuizeeStars.renderStarBadge(window.QuizeeStars.getStars(topicsList.join(' '))) : ''}
                        </div>
                    </div>

                    <div class="topic-progress-track">
                        <div class="topic-progress-fill" style="width: ${progressPct}%;"></div>
                    </div>

                    <div class="topic-card-actions">
                        <button type="button" class="btn-toggle-sets" data-action="toggleSets" data-setnum="${s.setNumber}">
                            <span>${isExp ? 'Hide Subsets ▲' : `Subsets (${subsets.length}) ▼`}</span>
                        </button>
                        <button type="button" class="btn-topic-drill" data-action="set30" data-setnum="${s.setNumber}">
                            ${DRILL_SIZE} Qs Drill
                        </button>
                        <button type="button" class="btn-topic-game" data-action="setGame" data-setnum="${s.setNumber}" title="Play Subset 1 in 3D Survival Arena">
                            🎮 Game
                        </button>
                        <button type="button" class="btn-see-book" data-action="seeBook" data-setnum="${s.setNumber}">
                            See in Book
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
                    btn.innerHTML = '<span>Subsets ▼</span>';
                } else {
                    portalState.expandedSets.add(num);
                    box.style.display = 'flex';
                    btn.innerHTML = '<span>Hide Subsets ▲</span>';
                }
            });
        });

        grid.querySelectorAll('[data-action="set30"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanSet(num, true);
            });
        });

        grid.querySelectorAll('[data-action="seeBook"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const s = allSets.find(x => x.setNumber === num);
                if (!s || !window.QuizeeBookReader) return;
                const topicsList = (s.topics && s.topics.length > 0) ? s.topics : [s.subject];
                window.QuizeeBookReader.open({
                    book: 'fatman',
                    title: `Set ${String(s.setNumber).padStart(2, '0')} · ${topicsList.slice(0, 2).join(', ')}`,
                    startPage: s.bookPageStart,
                    endPage: s.bookPageEnd
                });
            });
        });

        grid.querySelectorAll('[data-action="setFull"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanSet(num, false);
            });
        });

        grid.querySelectorAll('[data-action="setLeft"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanRemaining(num);
            });
        });

        grid.querySelectorAll('[data-action="subGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startFatmanSubset(num, subIdx, 'game');
            });
        });

        grid.querySelectorAll('[data-action="setGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startFatmanSubset(num, 0, 'game');
            });
        });

        grid.querySelectorAll('[data-action="subFull"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startFatmanSubset(num, subIdx, 'full');
            });
        });

        grid.querySelectorAll('[data-action="subDrill30"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startFatmanSubset(num, subIdx, 'drill30');
            });
        });

        grid.querySelectorAll('[data-action="subLeft"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startFatmanSubset(num, subIdx, 'left');
            });
        });

        grid.querySelectorAll('[data-action="subWrong"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startFatmanSubset(num, subIdx, 'wrong');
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
            const btnLabel = portalState.selectedMultiCount === 'full'
                ? `Start custom mixed test (Full · ${totalPool} Qs)`
                : `Start custom mixed test (${Math.min(portalState.selectedMultiCount, totalPool)} Qs)`;
            document.getElementById('btnStartFatmanMixed').textContent = btnLabel;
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

    function updateVisualToggleUI() {
        const btn = document.getElementById('fatmanVisualToggle');
        if (!btn) return;
        btn.classList.toggle('is-on', portalState.visualsEnabled);
        btn.textContent = portalState.visualsEnabled ? 'Visuals: ON' : 'Visuals: OFF';
    }

    window.toggleFatmanVisuals = function () {
        portalState.visualsEnabled = !portalState.visualsEnabled;
        localStorage.setItem('quizee_visuals_enabled', portalState.visualsEnabled ? 'true' : 'false');
        updateVisualToggleUI();
    };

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

    function startFatmanSet(setNumber, isDrill30) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s || !s.questions || s.questions.length === 0) return;

        const ordered = (isDrill30 || portalState.shuffleQuestions) ? shuffleArray(s.questions) : s.questions.slice();
        const qs = isDrill30 ? ordered.slice(0, DRILL_SIZE) : ordered;
        const title = `Set ${String(s.setNumber).padStart(2, '0')} · ${s.subject}`;
        const subtitle = isDrill30
            ? `Pages ${s.bookPages} · ${DRILL_SIZE} Qs Drill (Random)`
            : `Pages ${s.bookPages} · Complete ${qs.length} Qs (${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`;

        launchWebTest(qs, title, subtitle, `fatman_set_${s.setNumber}`, s.setNumber, !isDrill30);
    }

    function startFatmanRemaining(setNumber) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s || !s.questions || s.questions.length === 0) return;
        const { doneSet } = getSetRecordSets(setNumber);
        const remaining = s.questions.filter(q => !doneSet.has(q.id));
        const qs = remaining.length > 0 ? remaining : s.questions.slice();
        const ordered = portalState.shuffleQuestions ? shuffleArray(qs) : qs;
        launchWebTest(
            ordered,
            `Set ${String(s.setNumber).padStart(2, '0')} · Remaining`,
            `${ordered.length} Unattempted Qs (${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`,
            `fatman_set_${s.setNumber}`,
            s.setNumber,
            false
        );
    }

    function startFatmanSubset(setNumber, subIndex, mode) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s || !s.questions || s.questions.length === 0) return;
        const start = subIndex * SUBSET_SIZE;
        const subQs = s.questions.slice(start, start + SUBSET_SIZE);
        if (subQs.length === 0) return;

        if (mode === 'game') {
            if (window.launchQuizeeArenaGame) {
                const title = `Set ${String(s.setNumber).padStart(2, '0')} · Subset ${subIndex + 1}`;
                const subtitle = `Q ${start + 1}–${start + subQs.length} · Line-wise`;
                window.launchQuizeeArenaGame(subQs.slice(), title, subtitle, s.subject);
            }
            return;
        }

        const { doneSet, wrongSet } = getSetRecordSets(setNumber);
        let picked = [];
        let modeLabel = '';

        if (mode === 'drill30') {
            picked = shuffleArray(subQs).slice(0, DRILL_SIZE);
            modeLabel = `${DRILL_SIZE} Qs Drill (Random)`;
        } else if (mode === 'left') {
            const unattempted = subQs.filter(q => !doneSet.has(q.id));
            picked = portalState.shuffleQuestions ? shuffleArray(unattempted) : unattempted;
            modeLabel = `${picked.length} Remaining Qs (${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`;
        } else if (mode === 'wrong') {
            const wrongs = subQs.filter(q => wrongSet.has(q.id));
            picked = portalState.shuffleQuestions ? shuffleArray(wrongs) : wrongs;
            modeLabel = `Wrong Drill (${picked.length} Qs)`;
        } else {
            picked = portalState.shuffleQuestions ? shuffleArray(subQs) : subQs.slice();
            modeLabel = `Full Subset (${picked.length} Qs · ${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`;
        }

        if (picked.length === 0) return;
        const title = `Set ${String(s.setNumber).padStart(2, '0')} · Subset ${subIndex + 1}`;
        const subtitle = `Q ${start + 1}–${start + subQs.length} · ${modeLabel}`;
        launchWebTest(picked, title, subtitle, `fatman_set_${s.setNumber}`, s.setNumber, mode === 'full' || mode === 'left');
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
        const count = portalState.selectedMultiCount === 'full'
            ? pool.length
            : Math.min(portalState.selectedMultiCount, pool.length);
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

    window.addSelectedFatmanToTasks = function () {
        if (!window.QuizeeTasks || portalState.selectedSets.size === 0) return;
        const items = [];
        portalState.selectedSets.forEach(num => {
            const s = allSets.find(x => x.setNumber === num);
            if (!s) return;
            const topicsList = (s.topics && s.topics.length > 0) ? s.topics : [s.subject];
            items.push({
                id: `fatman_${s.setNumber}`,
                title: `Set ${String(s.setNumber).padStart(2, '0')} · ${topicsList.slice(0, 2).join(', ')}`,
                source: 'fatman',
                sourceLabel: 'Fatman GK',
                url: 'fatman-gk.html',
                questionsCount: (s.questions || []).length
            });
        });
        const count = window.QuizeeTasks.addQuizTasks(items);
        window.clearFatmanSelections();
        window.QuizeeTasks.showToast(`Added ${count || items.length} set(s) to Tasks!`);
    };

    window.selectFatmanMultiCount = function (count) {
        portalState.selectedMultiCount = count;
        document.querySelectorAll('#fatmanMultiDock .dock-chip').forEach(c => {
            const txt = c.textContent.trim().toLowerCase();
            const isMatch = count === 'full' ? txt === 'full' : parseInt(txt, 10) === count;
            c.classList.toggle('active', isMatch);
        });
        updateMultiDockUI();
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
            usedImageUrls: new Set(),
            recordAttempts: !!isFullSetMode,
            reviewItems: [],
            revenge: window.QuizeeRevenge ? window.QuizeeRevenge.createState() : null,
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
        const revActive = activeTest.revenge && activeTest.revenge.active;
        if (!revActive) activeTest.currentIndex = idx;
        activeTest.isAnswerLocked = false;

        const total = activeTest.questions.length;
        const currentQ = revActive ? revActive.q : activeTest.questions[idx];

        document.getElementById('webTestHeaderProgress').textContent = revActive
            ? `✨ Golden Revenge (Q${revActive.origNum} Reminder)`
            : `Question ${activeTest.currentIndex + 1} of ${total}`;
        document.getElementById('webTestProgressFill').style.width = `${Math.round((activeTest.currentIndex / total) * 100)}%`;

        const topicTag = document.getElementById('fatmanQTopicTag');
        const pageTag = document.getElementById('fatmanQPageTag');
        if (window.QuizeeRevenge) {
            window.QuizeeRevenge.applyCardUI(
                '#webTestModal .web-question-card',
                topicTag,
                !!revActive,
                revActive ? revActive.origNum : 0,
                currentQ.topic || 'Fatman GK'
            );
        } else if (topicTag) {
            topicTag.textContent = currentQ.topic || 'Fatman GK';
        }
        if (pageTag) pageTag.textContent = currentQ.bookPage ? `Fatman GK · p.${currentQ.bookPage}` : '';

        const expBox = document.getElementById('webQuestionExplanation');
        if (expBox) {
            expBox.style.display = 'none';
            expBox.innerHTML = '';
        }

        const visualBox = document.getElementById('fatmanVisualBox');
        if (visualBox) {
            visualBox.style.display = 'none';
            visualBox.innerHTML = '';
        }

        const prevBtn = document.getElementById('btnTestPrev');
        if (prevBtn) {
            prevBtn.style.display = 'inline-block';
            prevBtn.disabled = (idx === 0);
        }

        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) {
            nextBtn.disabled = true;
            nextBtn.textContent = (idx === total - 1) ? 'Finish Test ✓' : 'Next Question ➔';
        }

        renderQuestionTextAndOptions(currentQ);
        prefetchQuestionVisual(currentQ);

        const prevReview = !revActive && activeTest.reviewItems.find(r => r.qNum === idx + 1);
        if (prevReview) {
            activeTest.isAnswerLocked = true;
            const allButtons = document.querySelectorAll('#webOptionsContainer .web-option-btn');
            allButtons.forEach(b => b.disabled = true);
            if (prevReview.selectedIndex >= 0 && allButtons[prevReview.selectedIndex]) {
                const chosenBtn = allButtons[prevReview.selectedIndex];
                chosenBtn.classList.add(prevReview.isCorrect ? 'opt-correct' : 'opt-wrong');
                const icon = chosenBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = prevReview.isCorrect ? '✓' : '✕';
            }
            if (!prevReview.isCorrect && currentQ.correctIndex < allButtons.length) {
                const correctBtn = allButtons[currentQ.correctIndex];
                correctBtn.classList.add('opt-correct');
                const icon = correctBtn.querySelector('.web-option-feedback-icon');
                if (icon) icon.textContent = '✓';
            }
            showQuestionExplanation(currentQ);
            showQuestionVisual(currentQ);
            if (nextBtn) nextBtn.disabled = false;
        }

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
        if (window.QuizeeVoice) {
            window.QuizeeVoice.speakQuestion(displayQ, displayOpts, currentQ.question_hi || '');
        }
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

        const prevReview = activeTest.reviewItems.find(r => r.qNum === activeTest.currentIndex + 1);
        if (prevReview) {
            activeTest.isAnswerLocked = true;
            const allBtns = optionsBox.querySelectorAll('.web-option-btn');
            allBtns.forEach(b => b.disabled = true);
            if (prevReview.selectedIndex >= 0 && allBtns[prevReview.selectedIndex]) {
                allBtns[prevReview.selectedIndex].classList.add(prevReview.isCorrect ? 'opt-correct' : 'opt-wrong');
                allBtns[prevReview.selectedIndex].querySelector('.web-option-feedback-icon').textContent = prevReview.isCorrect ? '✓' : '✕';
            }
            if (!prevReview.isCorrect && allBtns[currentQ.correctIndex]) {
                allBtns[currentQ.correctIndex].classList.add('opt-correct');
                allBtns[currentQ.correctIndex].querySelector('.web-option-feedback-icon').textContent = '✓';
            }
        }
    }

    function handleOptionSelected(selectedIndex) {
        if (activeTest.isAnswerLocked) return;
        activeTest.isAnswerLocked = true;

        const revActive = activeTest.revenge && activeTest.revenge.active;
        const currentQ = revActive ? revActive.q : activeTest.questions[activeTest.currentIndex];
        const isCorrect = (selectedIndex === currentQ.correctIndex);

        const allButtons = document.querySelectorAll('#webOptionsContainer .web-option-btn');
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
            if (!revActive && window.QuizeeRevenge) {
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

        if (!revActive && activeTest.recordAttempts) {
            recordQuestionAttempt(currentQ, isCorrect);
        }

        if (!revActive) {
            activeTest.reviewItems.push({
                qNum: activeTest.currentIndex + 1,
                qIndex: activeTest.currentIndex,
                question: currentQ,
                selectedIndex,
                isCorrect
            });
        }

        showQuestionExplanation(currentQ);
        showQuestionVisual(currentQ);

        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) nextBtn.disabled = false;
    }

    window.handlePrevQuestion = function () {
        if (activeTest.currentIndex > 0) {
            displayActiveQuestion(activeTest.currentIndex - 1);
        }
    };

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
                // For longer sentence answers (e.g. "Xylem and phloem..."), extract first key noun/capitalized phrase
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

        const qNoMeaning = q.question.replace(/(?:means|literally means|known as|translated as)\s*["'‘’“”][^"'‘’“”]+["'‘’“”]/gi, '');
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

        if (q.topic) {
            const topicPart = q.topic.split(/\band\b|,/i)[0].trim();
            addQ(topicPart);
        }
        return queries.slice(0, 3);
    }

    function isWikiResultRelevant(q, entity, pageTitle, pageExtract) {
        const tLower = (pageTitle || '').toLowerCase();
        const eLower = (pageExtract || '').toLowerCase();
        if (!tLower || eLower.includes('may refer to:') || tLower.includes('(disambiguation)')) return false;

        // Reject obvious pop-culture / unrelated biological species false positives
        const qText = `${q.question} ${q.topic || ''}`.toLowerCase();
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

    const VISUAL_LS_KEY = 'fatman_visual_cache_v2';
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
        const topic = (q.topic || 'Fatman GK').slice(0, 44);
        const lines = wrapSvgText(ans || 'Key Fact', 44, 3);
        const page = q.bookPage ? `Fatman GK · Page ${q.bookPage}` : 'Fatman GK · Visual Card';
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
            <text x="32" y="${footerY}" fill="#94a3b8" font-family="monospace" font-size="12">${esc(page)}</text>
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
                    <img class="fatman-visual-img" src="${svgUri}" alt="${escapeHtml(ans || q.topic || 'Visual Key Card')}">
                </div>
                <div class="fatman-visual-caption">
                    <div class="fatman-visual-head">
                        <span class="fatman-visual-title">${escapeHtml(q.topic || 'Fatman GK Key Fact')}</span>
                        <span class="fatman-visual-badge">Key Concept Card</span>
                    </div>
                </div>
            `;
        }

        visualBox.querySelectorAll('img').forEach(img => {
            if (img.src.startsWith('data:')) return;
            img.addEventListener('error', () => {
                const svgUri = buildSvgVisualDataUri(q, ans);
                img.src = svgUri;
            });
        });
    }

    async function showQuestionVisual(q) {
        const visualBox = document.getElementById('fatmanVisualBox');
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
        const due = window.QuizeeRevenge ? window.QuizeeRevenge.popDue(activeTest.revenge, isLast) : null;
        if (due) {
            displayActiveQuestion(activeTest.currentIndex);
            return;
        }
        if (!isLast) {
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
        if (window.QuizeeVoice) window.QuizeeVoice.stop();
        clearInterval(activeTest.timerInterval);
        activeTest.isOpen = false;
        const modal = document.getElementById('webTestModal');
        if (modal) modal.classList.remove('active');
        document.body.style.overflow = '';
        renderTopicsGrid();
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
            if (e.key === 'ArrowLeft' && activeTest.currentIndex > 0) {
                e.preventDefault();
                window.handlePrevQuestion();
                return;
            }
            if (!activeTest.isAnswerLocked) {
                if (k === '1' || k === 'a') handleOptionSelected(0);
                else if (k === '2' || k === 'b') handleOptionSelected(1);
                else if (k === '3' || k === 'c') handleOptionSelected(2);
                else if (k === '4' || k === 'd') handleOptionSelected(3);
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
