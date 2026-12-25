/**
 * NEETU MAM ENGLISH (PLINTH TO PARAMOUNT) — TOPIC & SET PORTAL ENGINE
 * Matches Quizee Fatman GK Portal UI & Mechanics
 */

(function () {
    'use strict';

    const SUBJECT_CONFIG = [
        { key: 'Daily Vocab', cls: 'neetu-sub-dailyvocab', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' },
        { key: 'Verb & Tense', cls: 'neetu-sub-verb', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
        { key: 'Voice & Narration', cls: 'neetu-sub-voice', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
        { key: 'Parts of Speech', cls: 'neetu-sub-pos', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>' },
        { key: 'Connectors & Articles', cls: 'neetu-sub-conn', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>' },
        { key: 'Confused Words & Vocab', cls: 'neetu-sub-vocab', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' },
        { key: 'Synonyms & Antonyms', cls: 'neetu-sub-synant', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>' },
        { key: 'One Word Substitution', cls: 'neetu-sub-ows', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
        { key: 'Idioms & Phrases', cls: 'neetu-sub-idioms', iconKey: 'english', icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>' }
    ];

    let allSets = [];
    let portalState = {
        activeSubject: 'Verb & Tense',
        searchQuery: '',
        selectedSets: new Set(),
        expandedSets: new Set(),
        selectedMultiCount: 50,
        shuffleQuestions: localStorage.getItem('neetu_order_mode') === 'shuffle'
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
        recordAttempts: false,
        reviewItems: [],
        timerSeconds: 0,
        timerInterval: null
    };

    const translationCache = {};
    const SUBSET_SIZE = 50;
    const DRILL_SIZE = 30;
    const Q_RECORDS_LS_KEY = 'neetu_q_records_v1';

    function getSubjectMeta(subjKey) {
        return SUBJECT_CONFIG.find(s => s.key === subjKey) || SUBJECT_CONFIG[0];
    }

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
        const m = String(qId || '').match(/^neetu_s(\d+)_/i);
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
        const key = `neetu_set_${setNumber}`;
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
        if (!window.NEETUMAM_ENGLISH_DATA || !Array.isArray(window.NEETUMAM_ENGLISH_DATA.sets)) {
            console.error('NEETUMAM_ENGLISH_DATA not loaded');
            return;
        }
        allSets = window.NEETUMAM_ENGLISH_DATA.sets;
        renderLastPracticedBanner();
        renderSubjectTabs();
        renderTopicsGrid();
        setupEventListeners();
        updateOrderToggleUI();
    }

    function renderLastPracticedBanner() {
        const banner = document.getElementById('neetuResumeBanner');
        if (!banner) return;

        const raw = localStorage.getItem('neetu_last_practiced');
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
                <button class="btn-resume" id="btnNeetuResumeLast">
                    <span>Retest set</span>
                </button>
            `;
            banner.style.display = 'flex';

            const btn = document.getElementById('btnNeetuResumeLast');
            if (btn && data.setNumber) {
                btn.addEventListener('click', () => startNeetuSet(data.setNumber, !!data.isDrill));
            }
        } catch (e) {
            banner.style.display = 'none';
        }
    }

    function renderSubjectTabs() {
        const container = document.getElementById('neetuSubjectTabs');
        if (!container) return;

        const totalAllSets = allSets.reduce((acc, s) => acc + Math.max(1, Math.ceil((s.questions || []).length / (s.subsetSize || SUBSET_SIZE))), 0);
        const tabs = SUBJECT_CONFIG.map(sub => {
            const topicItems = allSets.filter(s => s.subject === sub.key);
            const setCount = topicItems.reduce((acc, s) => acc + Math.max(1, Math.ceil((s.questions || []).length / (s.subsetSize || SUBSET_SIZE))), 0);
            return {
                key: sub.key,
                name: sub.key,
                cls: sub.cls,
                icon: sub.icon,
                count: `${setCount} Sets`,
                rawCount: topicItems.length
            };
        }).filter(t => t.rawCount > 0);

        tabs.push({
            key: 'All',
            name: 'All',
            cls: '',
            icon: '<svg class="tab-svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
            count: `${totalAllSets} Sets`,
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
                s.title || '',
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
        const grid = document.getElementById('neetuTopicsGrid');
        if (!grid) return;

        const filtered = getFilteredSets().slice().sort((a, b) => {
            if (!window.QuizeeStars) return 0;
            const sa = window.QuizeeStars.getStars(`${a.title || ''} ${(a.topics || []).join(' ')}`);
            const sb = window.QuizeeStars.getStars(`${b.title || ''} ${(b.topics || []).join(' ')}`);
            return sb - sa;
        });

        if (filtered.length === 0) {
            grid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align:center; padding: 40px 20px; background:var(--card-bg); border:1px dashed var(--card-border-strong); border-radius:14px;">
                    <div style="font-size:15px; font-weight:600; color:var(--text-main);">No matching sets found</div>
                    <div style="font-size:13px; color:var(--text-secondary); margin-top:4px;">Try another topic, chapter, set number, or page number (e.g. 121).</div>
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
            const cardTitle = s.title || topicsList[0];
            const topicVis = (typeof window.getQuizeeTopicVisual === 'function')
                ? window.getQuizeeTopicVisual(topicsList[0] || s.subject, subMeta.iconKey, idx)
                : { icon: subMeta.icon, style: '' };

            const doneInSet = qList.filter(q => doneSet.has(q.id)).length;
            const progressPct = totalQs > 0 ? Math.round((doneInSet / totalQs) * 100) : 0;

            let completionPillClass = 'completion-unattempted';
            let completionPillText = `${doneInSet}/${totalQs} Done`;
            if (doneInSet > 0 && doneInSet === totalQs) {
                completionPillClass = (prog.isCompleted && prog.accuracy >= 80) ? 'completion-mastered' : 'completion-good';
                completionPillText = `${totalQs}/${totalQs} Done ✓`;
            } else if (doneInSet > 0) {
                completionPillClass = 'completion-good';
            }

            const subsets = [];
            const subSize = s.subsetSize || SUBSET_SIZE;
            for (let start = 0; start < totalQs; start += subSize) {
                subsets.push({
                    subIndex: subsets.length,
                    start,
                    end: Math.min(start + subSize, totalQs),
                    qs: qList.slice(start, start + subSize)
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
                                <span class="set-card-title">Set ${sub.subIndex + 1}</span>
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
                            <button type="button" class="btn-set-50" data-action="subDrill30" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}">${DRILL_SIZE} Qs Drill</button>
                            <button type="button" class="btn-set-full" data-action="subFull" data-setnum="${s.setNumber}" data-subidx="${sub.subIndex}">Full (${subTotal})</button>
                        </div>
                    </div>
                `;
            }).join('');

            const expandedHtml = `
                <div class="neetu-set-topics-line">
                    <b>${s.bookPageStart > 0 ? `Topic (Book p.${s.bookPages})` : 'Source'}:</b> ${escapeHtml(topicsList.join(' · '))}
                </div>
                ${subsetsHtml}
            `;

            const metaLine = s.bookPageStart > 0
                ? `Book p.${s.bookPages} · ${totalQs} Qs · ${s.subject}`
                : `${s.bookPages} · ${totalQs} Qs · ${s.subject}`;

            return `
                <div class="web-topic-card ${subMeta.cls} ${isChecked ? 'selected' : ''}" id="neetu_card_${s.setNumber}">
                    <div class="topic-card-top">
                        <input type="checkbox" class="topic-select-checkbox" data-setnum="${s.setNumber}" ${isChecked ? 'checked' : ''} title="Select for custom mixed test">
                        <span class="card-icon-badge topic-sub-icon" style="${topicVis.style}" aria-hidden="true">${topicVis.icon}</span>
                        <div class="topic-main-info">
                            <div class="topic-card-title">${escapeHtml(cardTitle)}</div>
                            <div class="topic-card-meta">${escapeHtml(metaLine)}</div>
                        </div>
                        <div class="topic-card-right-badges">
                            <span class="topic-completion-pill ${completionPillClass}">${completionPillText}</span>
                            ${window.QuizeeStars ? window.QuizeeStars.renderStarBadge(window.QuizeeStars.getStars(`${s.title || ''} ${topicsList.join(' ')}`)) : ''}
                        </div>
                    </div>

                    <div class="topic-progress-track">
                        <div class="topic-progress-fill" style="width: ${progressPct}%;"></div>
                    </div>

                    <div class="topic-card-actions">
                        <button type="button" class="btn-toggle-sets" data-action="toggleSets" data-setnum="${s.setNumber}">
                            <span>${isExp ? 'Hide Sets ▲' : `Sets (${subsets.length}) ▼`}</span>
                        </button>
                        <button type="button" class="btn-topic-drill" data-action="set30" data-setnum="${s.setNumber}">
                            ${DRILL_SIZE} Qs Drill
                        </button>
                        <button type="button" class="btn-topic-game" data-action="setGame" data-setnum="${s.setNumber}" title="Play Set 1 in 3D Survival Arena">
                            🎮 Game
                        </button>
                        ${s.bookPageStart > 0 ? `<button type="button" class="btn-see-book" data-action="seeBook" data-setnum="${s.setNumber}">
                            See in Book
                        </button>` : ''}
                    </div>

                    <div class="topic-sets-container" id="neetu_sets_box_${s.setNumber}" style="display:${isExp ? 'flex' : 'none'};">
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
                const card = document.getElementById(`neetu_card_${num}`);
                if (card) card.classList.toggle('selected', cb.checked);
                updateMultiDockUI();
            });
        });

        grid.querySelectorAll('[data-action="toggleSets"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const box = document.getElementById(`neetu_sets_box_${num}`);
                if (!box) return;
                const s = allSets.find(x => x.setNumber === num);
                const subSize = s ? (s.subsetSize || SUBSET_SIZE) : SUBSET_SIZE;
                const subsetsCount = s ? Math.ceil(s.questions.length / subSize) : 1;
                const isExp = portalState.expandedSets.has(num);
                if (isExp) {
                    portalState.expandedSets.delete(num);
                    box.style.display = 'none';
                    btn.innerHTML = `<span>Sets (${subsetsCount}) ▼</span>`;
                } else {
                    portalState.expandedSets.add(num);
                    box.style.display = 'flex';
                    btn.innerHTML = '<span>Hide Sets ▲</span>';
                }
            });
        });

        grid.querySelectorAll('[data-action="set30"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startNeetuSet(num, true);
            });
        });

        grid.querySelectorAll('[data-action="seeBook"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const s = allSets.find(x => x.setNumber === num);
                if (!s || !window.QuizeeBookReader) return;
                window.QuizeeBookReader.open({
                    book: 'neetu',
                    title: s.title || s.subject,
                    startPage: s.bookPageStart,
                    endPage: s.bookPageEnd
                });
            });
        });

        grid.querySelectorAll('[data-action="subGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startNeetuSubset(num, subIdx, 'game');
            });
        });

        grid.querySelectorAll('[data-action="setGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                startNeetuSubset(num, 0, 'game');
            });
        });

        grid.querySelectorAll('[data-action="subFull"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startNeetuSubset(num, subIdx, 'full');
            });
        });

        grid.querySelectorAll('[data-action="subDrill30"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startNeetuSubset(num, subIdx, 'drill30');
            });
        });

        grid.querySelectorAll('[data-action="subLeft"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startNeetuSubset(num, subIdx, 'left');
            });
        });

        grid.querySelectorAll('[data-action="subWrong"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const num = parseInt(btn.getAttribute('data-setnum'), 10);
                const subIdx = parseInt(btn.getAttribute('data-subidx'), 10);
                startNeetuSubset(num, subIdx, 'wrong');
            });
        });
    }

    function updateMultiDockUI() {
        const dock = document.getElementById('neetuMultiDock');
        if (!dock) return;

        if (portalState.selectedSets.size > 0) {
            let totalPool = 0;
            portalState.selectedSets.forEach(num => {
                const s = allSets.find(x => x.setNumber === num);
                if (s) totalPool += (s.questions || []).length;
            });
            document.getElementById('neetuDockSelectedText').textContent =
                `Selected: ${portalState.selectedSets.size} Sets (${totalPool.toLocaleString()} Qs)`;
            const btnLabel = portalState.selectedMultiCount === 'full'
                ? `Start custom mixed test (Full · ${totalPool} Qs)`
                : `Start custom mixed test (${Math.min(portalState.selectedMultiCount, totalPool)} Qs)`;
            document.getElementById('btnStartNeetuMixed').textContent = btnLabel;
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
        const seqBtn = document.getElementById('neetuOrderSeq');
        const shufBtn = document.getElementById('neetuOrderShuf');
        if (seqBtn) seqBtn.classList.toggle('active', !portalState.shuffleQuestions);
        if (shufBtn) shufBtn.classList.toggle('active', portalState.shuffleQuestions);
    }

    window.setNeetuOrder = function (shouldShuffle) {
        portalState.shuffleQuestions = !!shouldShuffle;
        localStorage.setItem('neetu_order_mode', portalState.shuffleQuestions ? 'shuffle' : 'sequence');
        updateOrderToggleUI();
    };

    function startNeetuSet(setNumber, isDrill30) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s || !s.questions || s.questions.length === 0) return;

        const ordered = (isDrill30 || portalState.shuffleQuestions) ? shuffleArray(s.questions) : s.questions.slice();
        const qs = isDrill30 ? ordered.slice(0, DRILL_SIZE) : ordered;
        const title = s.title || s.subject;
        const subtitle = isDrill30
            ? `Pages ${s.bookPages} · ${DRILL_SIZE} Qs Drill (Random)`
            : `Pages ${s.bookPages} · Complete ${qs.length} Qs (${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`;

        launchWebTest(qs, title, subtitle, `neetu_set_${s.setNumber}`, s.setNumber, !isDrill30);
    }

    function startNeetuSubset(setNumber, subIndex, mode) {
        const s = allSets.find(x => x.setNumber === setNumber);
        if (!s || !s.questions || s.questions.length === 0) return;
        const subSize = s.subsetSize || SUBSET_SIZE;
        const start = subIndex * subSize;
        const subQs = s.questions.slice(start, start + subSize);
        if (subQs.length === 0) return;

        if (mode === 'game') {
            if (window.launchQuizeeArenaGame) {
                const title = `${s.title || s.subject} · Set ${subIndex + 1}`;
                const subtitle = `Q ${start + 1}–${start + subQs.length} · Line-wise`;
                window.launchQuizeeArenaGame(subQs.slice(), title, subtitle, s.subject || 'English');
            }
            return;
        }

        const { doneSet, wrongSet } = getSetRecordSets(setNumber);
        let picked = [];
        let modeLabel = '';

        if (mode === 'drill30') {
            picked = shuffleArray(subQs).slice(0, DRILL_SIZE);
            modeLabel = `${picked.length} Qs Drill (Random)`;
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
            modeLabel = `Full (${picked.length} Qs · ${portalState.shuffleQuestions ? 'Shuffled' : 'Line-wise'})`;
        }

        if (picked.length === 0) return;
        const title = s.title || s.subject;
        const subtitle = `Q ${start + 1}–${start + subQs.length} · ${modeLabel}`;
        launchWebTest(picked, title, subtitle, `neetu_set_${s.setNumber}`, s.setNumber, mode === 'full' || mode === 'left');
    }

    window.startNeetuCustomMixed = function () {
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
            `Neetu Mam English Mixed (${count} Qs)`,
            `From ${portalState.selectedSets.size} selected sets`,
            null,
            null,
            false
        );
    };

    window.clearNeetuSelections = function () {
        portalState.selectedSets.clear();
        renderTopicsGrid();
    };

    window.addSelectedNeetuToTasks = function () {
        if (!window.QuizeeTasks || portalState.selectedSets.size === 0) return;
        const items = [];
        portalState.selectedSets.forEach(num => {
            const s = allSets.find(x => x.setNumber === num);
            if (!s) return;
            items.push({
                id: `neetu_${s.setNumber}`,
                title: s.title || s.subject,
                source: 'neetu',
                sourceLabel: 'Neetu Mam English',
                url: 'neetumam-english.html',
                questionsCount: (s.questions || []).length
            });
        });
        const count = window.QuizeeTasks.addQuizTasks(items);
        window.clearNeetuSelections();
        window.QuizeeTasks.showToast(`Added ${count || items.length} topic(s) to Tasks!`);
    };

    window.selectNeetuMultiCount = function (count) {
        portalState.selectedMultiCount = count;
        document.querySelectorAll('#neetuMultiDock .dock-chip').forEach(c => {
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

        const topicTag = document.getElementById('neetuQTopicTag');
        const pageTag = document.getElementById('neetuQPageTag');
        if (window.QuizeeRevenge) {
            window.QuizeeRevenge.applyCardUI(
                '#webTestModal .web-question-card',
                topicTag,
                !!revActive,
                revActive ? revActive.origNum : 0,
                currentQ.topic || 'English'
            );
        } else if (topicTag) {
            topicTag.textContent = currentQ.topic || 'English';
        }
        if (pageTag) pageTag.textContent = currentQ.bookPage ? `p.${currentQ.bookPage}` : '';

        const expBox = document.getElementById('webQuestionExplanation');
        if (expBox) {
            expBox.style.display = 'none';
            expBox.innerHTML = '';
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

        const nextBtn = document.getElementById('btnTestNext');
        if (nextBtn) nextBtn.disabled = false;
    }

    window.handlePrevQuestion = function () {
        if (activeTest.currentIndex > 0) {
            displayActiveQuestion(activeTest.currentIndex - 1);
        }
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
                    <span class="active-exp-title">Reason &amp; Rule</span>
                    <span class="active-exp-pill">${q.bookPage ? `Page ${q.bookPage}` : 'Rule'}</span>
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

            localStorage.setItem('neetu_last_practiced', JSON.stringify({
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
                ? `<div class="review-explanation-card"><div class="review-exp-header">Reason &amp; Rule (p.${q.bookPage || '-'}):</div><div class="review-exp-content"><div class="exp-bullet-row"><div class="exp-text">${escapeHtml(q.explanation)}</div></div></div></div>`
                : '';

            return `
                <div class="review-item-card ${statusClass}">
                    <div class="review-item-header">
                        <span style="color:#94a3b8;">Question ${item.qNum} · <span style="color:#38bdf8;">${escapeHtml(q.topic || 'Neetu Mam English')} (p.${q.bookPage || '-'})</span></span>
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
        const searchInput = document.getElementById('neetuSearchInput');
        const searchClear = document.getElementById('neetuSearchClear');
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
