/**
 * QUIZZEE TASKS PORTAL ENGINE
 * Renders added quiz topics with identical Topic Cards, Sets, and Quiz Player Modal
 */
(function () {
    'use strict';

    const expandedCards = new Set();
    const selectedTaskIds = new Set();
    let selectedMultiCount = 50;
    let resolvedCache = [];
    const translationCache = {};

    let activeTest = {
        isOpen: false,
        title: '',
        subtitle: '',
        setKey: null,
        source: null,
        setNumber: null,
        isFullSetMode: false,
        questions: [],
        currentIndex: 0,
        score: 0,
        isAnswerLocked: false,
        isHindiMode: false,
        allHindiMode: false,
        reviewItems: []
    };

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    const loadedScripts = {};
    function loadScriptOnce(src) {
        if (loadedScripts[src]) return loadedScripts[src];
        loadedScripts[src] = new Promise((resolve) => {
            const s = document.createElement('script');
            s.src = src;
            s.async = true;
            s.onload = () => resolve(true);
            s.onerror = () => resolve(false);
            document.body.appendChild(s);
        });
        return loadedScripts[src];
    }

    async function ensureDataLoadedForTasks(tasks) {
        const jobs = [];
        const needHome = tasks.some(t => t.source === 'home' || (t.id && t.id.startsWith('home_')));
        const needFatman = tasks.some(t => t.source === 'fatman' || (t.id && t.id.startsWith('fatman_')));
        const needNeetu = tasks.some(t => t.source === 'neetu' || (t.id && t.id.startsWith('neetu_')));

        if (needHome && !window.QUIZEE_ALL_QUESTIONS) jobs.push(loadScriptOnce('data/all_questions.js?v=4.6'));
        if (needFatman && !window.FATMAN_GK_DATA) jobs.push(loadScriptOnce('data/fatman_gk_data.js?v=2'));
        if (needNeetu && !window.NEETUMAM_ENGLISH_DATA) jobs.push(loadScriptOnce('data/neetumam_english_data.js?v=1'));
        if (jobs.length > 0) await Promise.all(jobs);
    }

    function shuffleArray(arr) {
        const copy = arr.slice();
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    function resolveTaskData(task) {
        if (!task || !task.id) return null;

        // 1. Home Topic Sets (home_<topicId>) resolved from window.QUIZEE_ALL_QUESTIONS
        if (task.source === 'home' || task.id.startsWith('home_')) {
            const topicId = task.id.replace(/^home_/, '');
            const SUB_NAMES = {
                math: 'Mathematics', english: 'English', static_gk: 'Static GK',
                history: 'History', geography: 'Geography', biology: 'Biology',
                polity: 'Polity', economics: 'Economics'
            };
            const allQ = window.QUIZEE_ALL_QUESTIONS || {};
            for (const subKey of Object.keys(allQ)) {
                const qs = allQ[subKey] || [];
                const subName = SUB_NAMES[subKey] || subKey;
                const catMap = new Map();
                qs.forEach(q => {
                    const cat = (q.category && q.category.trim()) ? q.category.trim() : subName;
                    if (!catMap.has(cat)) catMap.set(cat, []);
                    catMap.get(cat).push(q);
                });
                for (const [catName, qList] of catMap.entries()) {
                    const sanitizedCat = catName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
                    const tid = `topic_${subKey}_${sanitizedCat}`;
                    if (tid === topicId) {
                        const CHUNK_SIZE = 100;
                        const numSets = Math.ceil(qList.length / CHUNK_SIZE);
                        const sets = [];
                        for (let i = 0; i < numSets; i++) {
                            const start = i * CHUNK_SIZE;
                            const end = Math.min(start + CHUNK_SIZE, qList.length);
                            const setNum = i + 1;
                            sets.push({
                                setIndex: i,
                                label: `Set ${setNum}`,
                                range: `(Q ${start + 1}–${end})`,
                                setKey: `set_${subName.toLowerCase()}_${sanitizedCat}_${setNum}`,
                                questions: qList.slice(start, end)
                            });
                        }
                        return {
                            task,
                            title: task.title || catName,
                            meta: `${qList.length} Questions · ${sets.length} Sets · ${subName}`,
                            iconKey: subKey,
                            drillSize: 50,
                            sets,
                            allQuestions: qList,
                            source: 'home'
                        };
                    }
                }
            }
        }

        // 2. Fatman GK (fatman_<setNumber>)
        if (task.source === 'fatman' || task.id.startsWith('fatman_')) {
            const setNum = parseInt(task.id.replace(/^fatman_/, ''), 10);
            if (window.FATMAN_GK_DATA && Array.isArray(window.FATMAN_GK_DATA.sets)) {
                const s = window.FATMAN_GK_DATA.sets.find(x => x.setNumber === setNum);
                if (s) {
                    const qList = s.questions || [];
                    const SUBSET_SIZE = 50;
                    const sets = [];
                    for (let start = 0; start < qList.length; start += SUBSET_SIZE) {
                        const end = Math.min(start + SUBSET_SIZE, qList.length);
                        const subIdx = sets.length;
                        sets.push({
                            setIndex: subIdx,
                            label: `Subset ${subIdx + 1}`,
                            range: `(Q ${start + 1}–${end})`,
                            setKey: `fatman_set_${s.setNumber}_sub_${subIdx}`,
                            setNumber: s.setNumber,
                            questions: qList.slice(start, end)
                        });
                    }
                    const topicsList = (s.topics && s.topics.length > 0) ? s.topics : [s.subject];
                    return {
                        task,
                        title: `Set ${String(s.setNumber).padStart(2, '0')} · ${topicsList.slice(0, 2).join(', ')}`,
                        meta: `Pages ${s.bookPages} · ${qList.length} Qs · ${s.subject}`,
                        iconKey: 'geography',
                        drillSize: 30,
                        sets,
                        allQuestions: qList,
                        source: 'fatman',
                        setNumber: s.setNumber,
                        bookPages: s.bookPages,
                        bookPageStart: s.bookPageStart,
                        bookPageEnd: s.bookPageEnd
                    };
                }
            }
        }

        // 3. Neetu Mam English (neetu_<setNumber>)
        if (task.source === 'neetu' || task.id.startsWith('neetu_')) {
            const setNum = parseInt(task.id.replace(/^neetu_/, ''), 10);
            if (window.NEETUMAM_ENGLISH_DATA && Array.isArray(window.NEETUMAM_ENGLISH_DATA.sets)) {
                const s = window.NEETUMAM_ENGLISH_DATA.sets.find(x => x.setNumber === setNum);
                if (s) {
                    const qList = s.questions || [];
                    const SUBSET_SIZE = 50;
                    const sets = [];
                    for (let start = 0; start < qList.length; start += SUBSET_SIZE) {
                        const end = Math.min(start + SUBSET_SIZE, qList.length);
                        const subIdx = sets.length;
                        sets.push({
                            setIndex: subIdx,
                            label: `Set ${subIdx + 1}`,
                            range: `(Q ${start + 1}–${end})`,
                            setKey: `neetu_set_${s.setNumber}_sub_${subIdx}`,
                            setNumber: s.setNumber,
                            questions: qList.slice(start, end)
                        });
                    }
                    return {
                        task,
                        title: s.title || s.subject,
                        meta: `Book p.${s.bookPages} · ${qList.length} Qs · ${s.subject}`,
                        iconKey: 'english',
                        drillSize: 30,
                        sets,
                        allQuestions: qList,
                        source: 'neetu',
                        setNumber: s.setNumber,
                        bookPages: s.bookPages,
                        bookPageStart: s.bookPageStart,
                        bookPageEnd: s.bookPageEnd
                    };
                }
            }
        }

        return null;
    }

    function getSetCompletion(setKey) {
        if (!setKey) return { done: false, score: 0, total: 0 };
        const done = localStorage.getItem(`${setKey}_completed`) === 'true';
        const score = parseInt(localStorage.getItem(`${setKey}_score`) || '0', 10);
        const total = parseInt(localStorage.getItem(`${setKey}_total`) || '0', 10);
        return { done, score, total };
    }

    function getPerQuestionRecordSets(source, setNumber) {
        if (!setNumber || (source !== 'fatman' && source !== 'neetu')) return null;
        const storeKey = source === 'fatman' ? 'fatman_q_records_v1' : 'neetu_q_records_v1';
        try {
            const raw = localStorage.getItem(storeKey);
            const all = raw ? JSON.parse(raw) : {};
            const rec = all[String(setNumber)];
            if (!rec) return { doneSet: new Set(), wrongSet: new Set() };
            return {
                doneSet: new Set(Array.isArray(rec.done) ? rec.done : []),
                wrongSet: new Set(Array.isArray(rec.wrong) ? rec.wrong : [])
            };
        } catch (_) {
            return { doneSet: new Set(), wrongSet: new Set() };
        }
    }

    function recordTaskQuestionAttempt(source, setNumber, q, isCorrect) {
        if (!q || !q.id || !setNumber || (source !== 'fatman' && source !== 'neetu')) return;
        const storeKey = source === 'fatman' ? 'fatman_q_records_v1' : 'neetu_q_records_v1';
        try {
            const raw = localStorage.getItem(storeKey);
            const all = raw ? JSON.parse(raw) : {};
            const k = String(setNumber);
            if (!all[k] || typeof all[k] !== 'object') all[k] = { done: [], wrong: [] };
            if (!Array.isArray(all[k].done)) all[k].done = [];
            if (!Array.isArray(all[k].wrong)) all[k].wrong = [];
            if (!all[k].done.includes(q.id)) all[k].done.push(q.id);
            const wIdx = all[k].wrong.indexOf(q.id);
            if (!isCorrect && wIdx === -1) all[k].wrong.push(q.id);
            else if (isCorrect && wIdx !== -1) all[k].wrong.splice(wIdx, 1);
            localStorage.setItem(storeKey, JSON.stringify(all));
        } catch (_) {}
    }

    async function renderTasksPortal() {
        const container = document.getElementById('quizTasksQueueSection');
        if (!container || !window.QuizeeTasks) return;

        const tasks = window.QuizeeTasks.loadQuizTasks();
        const doneCount = tasks.filter(t => t.done).length;
        const pendingCount = tasks.length - doneCount;

        const tEl = document.getElementById('qtTotal');
        const dEl = document.getElementById('qtDone');
        const pEl = document.getElementById('qtPending');
        if (tEl) tEl.textContent = tasks.length;
        if (dEl) dEl.textContent = doneCount;
        if (pEl) pEl.textContent = pendingCount;

        if (tasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state" style="display:block; text-align:center; padding:44px 20px;">
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom:10px; opacity:0.6;"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                    <h3 style="margin:0 0 6px;">No tasks added yet</h3>
                    <p style="margin:0; color:var(--text-secondary); font-size:13.5px;">Long-press or check any quiz topic on Home, Fatman GK, or Neetu Mam English and tap <b>+ Add to Task</b>.</p>
                </div>
            `;
            updateTasksDockUI();
            return;
        }

        await ensureDataLoadedForTasks(tasks);
        const resolvedList = tasks.map(t => resolveTaskData(t)).filter(Boolean);
        resolvedCache = resolvedList;
        // Clean stale selected IDs
        const validIds = new Set(resolvedList.map(r => r.task.id));
        Array.from(selectedTaskIds).forEach(id => { if (!validIds.has(id)) selectedTaskIds.delete(id); });

        container.innerHTML = `
            <div class="topics-grid" id="tasksTopicsGrid">
                ${resolvedList.map((item, idx) => {
                    const { task, title, meta, iconKey, drillSize, sets, allQuestions } = item;
                    const isExp = expandedCards.has(task.id);
                    const isSelected = selectedTaskIds.has(task.id);
                    const topicVis = (typeof window.getQuizeeTopicVisual === 'function')
                        ? window.getQuizeeTopicVisual(title, iconKey, idx)
                        : { icon: '📘', style: '' };

                    const recSets = getPerQuestionRecordSets(item.source, item.setNumber);
                    const setsHtml = sets.map(s => {
                        const qLen = s.questions.length;
                        const comp = getSetCompletion(s.setKey);
                        const acc = (comp.done && comp.total > 0) ? Math.round((comp.score / comp.total) * 100) : 0;
                        let badgeHtml = '';
                        let isCardDone = comp.done;
                        if (recSets && qLen > 0) {
                            const subDone = s.questions.filter(q => recSets.doneSet.has(q.id)).length;
                            const subLeft = qLen - subDone;
                            const subMastered = subDone === qLen;
                            if (subMastered) isCardDone = true;
                            const badgeCls = subMastered ? 'badge-mastered' : (subDone > 0 ? 'badge-passed' : '');
                            const mutedStyle = subDone === 0 ? 'background:rgba(255,255,255,0.05); color:var(--text-muted); border-color:var(--card-border);' : '';
                            badgeHtml = `<span class="set-badge-done ${badgeCls}" style="${mutedStyle}">${subDone}/${qLen} Done · ${subLeft} Left</span>`;
                        } else {
                            badgeHtml = `<span class="set-badge-done ${comp.done ? (acc >= 80 ? 'badge-mastered' : 'badge-passed') : ''}" style="${!comp.done ? 'background:rgba(255,255,255,0.05); color:var(--text-muted); border-color:var(--card-border);' : ''}">${comp.done ? `${comp.score}/${comp.total} · ${acc}%` : `${qLen} Qs`}</span>`;
                        }
                        return `
                            <div class="web-set-card ${isCardDone ? 'set-completed' : ''}">
                                <div class="set-card-left">
                                    <div class="set-card-header-line">
                                        <span class="set-card-title">${escapeHtml(s.label)}</span>
                                        <span class="set-range-tag">${escapeHtml(s.range)}</span>
                                    </div>
                                    ${badgeHtml}
                                </div>
                                <div class="set-card-actions">
                                    <button type="button" class="btn-set-game" data-action="setGame" data-taskid="${escapeHtml(task.id)}" data-setidx="${s.setIndex}" title="Play 3D Survival Arena (Line-wise)">🎮 Game</button>
                                    <button type="button" class="btn-set-50" data-action="setDrill" data-taskid="${escapeHtml(task.id)}" data-setidx="${s.setIndex}">${drillSize} Qs Drill</button>
                                    <button type="button" class="btn-set-full" data-action="setFull" data-taskid="${escapeHtml(task.id)}" data-setidx="${s.setIndex}">Full (${qLen})</button>
                                </div>
                            </div>
                        `;
                    }).join('');

                    return `
                        <div class="web-topic-card ${isSelected ? 'selected' : ''}" id="task_card_${escapeHtml(task.id)}">
                            <div class="topic-card-top">
                                <input type="checkbox" class="topic-select-checkbox" ${isSelected ? 'checked' : ''} data-action="selectMixed" data-taskid="${escapeHtml(task.id)}" title="Select for mixed test">
                                <span class="card-icon-badge topic-sub-icon" style="${topicVis.style}" aria-hidden="true">${topicVis.icon}</span>
                                <div class="topic-main-info">
                                    <div class="topic-card-title" style="${task.done ? 'text-decoration:line-through; opacity:0.65;' : ''}">${escapeHtml(title)}</div>
                                    <div class="topic-card-meta">${escapeHtml(meta)}</div>
                                </div>
                                <button type="button" class="btn-clear-selection" style="padding:4px 8px; font-size:12px; ${task.done ? 'color:#4ade80; border-color:rgba(74,222,128,0.45); background:rgba(74,222,128,0.12);' : 'color:var(--text-muted);'}" data-action="toggleDone" data-taskid="${escapeHtml(task.id)}" title="${task.done ? 'Marked Done' : 'Mark Done'}">${task.done ? '✓ Done' : '✓'}</button>
                                <button type="button" class="btn-clear-selection" style="padding:4px 8px; font-size:12px;" data-action="removeTask" data-taskid="${escapeHtml(task.id)}" title="Remove from Tasks">✕</button>
                            </div>

                            <div class="topic-card-actions">
                                <button type="button" class="btn-toggle-sets" data-action="toggleSets" data-taskid="${escapeHtml(task.id)}">
                                    <span>${isExp ? 'Hide Sets ▲' : `Sets (${sets.length}) ▼`}</span>
                                </button>
                                <button type="button" class="btn-topic-drill" data-action="topicDrill" data-taskid="${escapeHtml(task.id)}">
                                    ${drillSize} Qs Drill (${allQuestions.length})
                                </button>
                                <button type="button" class="btn-topic-game" data-action="topicGame" data-taskid="${escapeHtml(task.id)}" title="Play 3D Survival Arena (Line-wise)">
                                    🎮 Game
                                </button>
                                ${(item.source === 'fatman' || item.source === 'neetu') && item.bookPageStart ? `
                                <button type="button" class="btn-see-book" data-action="seeBook" data-taskid="${escapeHtml(task.id)}">
                                    See in Book
                                </button>` : ''}
                            </div>

                            <div class="topic-sets-container" id="task_sets_${escapeHtml(task.id)}" style="display:${isExp ? 'flex' : 'none'};">
                                ${setsHtml}
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        attachTaskListeners(resolvedList);
        updateTasksDockUI();
    }

    function attachTaskListeners(resolvedList) {
        const map = {};
        resolvedList.forEach(item => { map[item.task.id] = item; });

        document.querySelectorAll('#tasksTopicsGrid [data-action="selectMixed"]').forEach(cb => {
            cb.addEventListener('change', () => {
                const tid = cb.getAttribute('data-taskid');
                if (cb.checked) selectedTaskIds.add(tid);
                else selectedTaskIds.delete(tid);
                const card = document.getElementById(`task_card_${tid}`);
                if (card) card.classList.toggle('selected', cb.checked);
                updateTasksDockUI();
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="toggleDone"]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.QuizeeTasks.toggleQuizTaskDone(btn.getAttribute('data-taskid'));
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="removeTask"]').forEach(btn => {
            btn.addEventListener('click', () => {
                window.QuizeeTasks.removeQuizTask(btn.getAttribute('data-taskid'));
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="toggleSets"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const tid = btn.getAttribute('data-taskid');
                const box = document.getElementById(`task_sets_${tid}`);
                const item = map[tid];
                if (!box || !item) return;
                if (expandedCards.has(tid)) {
                    expandedCards.delete(tid);
                    box.style.display = 'none';
                    btn.innerHTML = `<span>Sets (${item.sets.length}) ▼</span>`;
                } else {
                    expandedCards.add(tid);
                    box.style.display = 'flex';
                    btn.innerHTML = '<span>Hide Sets ▲</span>';
                }
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="topicDrill"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = map[btn.getAttribute('data-taskid')];
                if (!item) return;
                const picked = shuffleArray(item.allQuestions).slice(0, item.drillSize);
                launchModal(picked, item.title, `${picked.length} Qs Drill (Random)`, null, item.source, item.setNumber, false);
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="topicGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = map[btn.getAttribute('data-taskid')];
                if (!item || !window.launchQuizeeArenaGame) return;
                const firstSet = item.sets && item.sets[0];
                const qs = firstSet ? firstSet.questions.slice() : item.allQuestions.slice(0, 50);
                const label = firstSet ? `${item.title} · ${firstSet.label}` : item.title;
                window.launchQuizeeArenaGame(qs, label, `${qs.length} Qs (Line-wise)`, item.source);
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="setGame"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = map[btn.getAttribute('data-taskid')];
                const sIdx = parseInt(btn.getAttribute('data-setidx'), 10);
                if (!item || !item.sets[sIdx] || !window.launchQuizeeArenaGame) return;
                const s = item.sets[sIdx];
                window.launchQuizeeArenaGame(s.questions.slice(), `${item.title} · ${s.label}`, `${s.range} · Line-wise`, item.source);
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="seeBook"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = map[btn.getAttribute('data-taskid')];
                if (!item || !window.QuizeeBookReader) return;
                window.QuizeeBookReader.open({
                    book: item.source === 'neetu' ? 'neetu' : 'fatman',
                    title: item.title,
                    startPage: item.bookPageStart,
                    endPage: item.bookPageEnd
                });
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="setDrill"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = map[btn.getAttribute('data-taskid')];
                const sIdx = parseInt(btn.getAttribute('data-setidx'), 10);
                if (!item || !item.sets[sIdx]) return;
                const s = item.sets[sIdx];
                const picked = shuffleArray(s.questions).slice(0, item.drillSize);
                launchModal(picked, `${item.title} · ${s.label}`, `${picked.length} Qs Drill (Random)`, null, item.source, item.setNumber, false);
            });
        });

        document.querySelectorAll('#tasksTopicsGrid [data-action="setFull"]').forEach(btn => {
            btn.addEventListener('click', () => {
                const item = map[btn.getAttribute('data-taskid')];
                const sIdx = parseInt(btn.getAttribute('data-setidx'), 10);
                if (!item || !item.sets[sIdx]) return;
                const s = item.sets[sIdx];
                launchModal(s.questions.slice(), `${item.title} · ${s.label}`, `Full Set (${s.questions.length} Qs)`, s.setKey, item.source, item.setNumber, true);
            });
        });
    }

    function updateTasksDockUI() {
        const dock = document.getElementById('tasksMultiDock');
        if (!dock) return;
        if (selectedTaskIds.size > 0) {
            let totalPool = 0;
            selectedTaskIds.forEach(tid => {
                const item = resolvedCache.find(r => r.task.id === tid);
                if (item) totalPool += item.allQuestions.length;
            });
            document.getElementById('tasksDockSelectedText').textContent =
                `Selected: ${selectedTaskIds.size} Topics (${totalPool.toLocaleString()} Qs)`;
            const btnLabel = selectedMultiCount === 'full'
                ? `Start Mixed Test (Full · ${totalPool} Qs)`
                : `Start Mixed Test (${Math.min(selectedMultiCount, totalPool)} Qs)`;
            document.getElementById('btnStartTasksMixed').textContent = btnLabel;
            dock.style.display = 'block';
        } else {
            dock.style.display = 'none';
        }
    }

    window.clearTasksSelections = function () {
        selectedTaskIds.clear();
        renderTasksPortal();
    };

    window.selectTasksMultiCount = function (count) {
        selectedMultiCount = count;
        document.querySelectorAll('#tasksMultiDock .dock-chip').forEach(c => {
            const txt = c.textContent.trim().toLowerCase();
            const isMatch = count === 'full' ? txt === 'full' : parseInt(txt, 10) === count;
            c.classList.toggle('active', isMatch);
        });
        updateTasksDockUI();
    };

    window.startTasksCustomMixed = function () {
        const pool = [];
        selectedTaskIds.forEach(tid => {
            const item = resolvedCache.find(r => r.task.id === tid);
            if (item && item.allQuestions) pool.push(...item.allQuestions);
        });
        if (pool.length === 0) return;
        const count = selectedMultiCount === 'full' ? pool.length : Math.min(selectedMultiCount, pool.length);
        const picked = shuffleArray(pool).slice(0, count);
        launchModal(
            picked,
            `Tasks Mixed Test (${count} Qs)`,
            `From ${selectedTaskIds.size} selected topics`,
            null,
            'tasks_mixed',
            null,
            false
        );
    };

    function launchModal(questions, title, subtitle, setKey, source, setNumber, isFullSetMode) {
        if (!questions || questions.length === 0) return;
        activeTest = {
            isOpen: true,
            title,
            subtitle,
            setKey,
            source,
            setNumber,
            isFullSetMode: !!isFullSetMode,
            questions,
            currentIndex: 0,
            score: 0,
            isAnswerLocked: false,
            isHindiMode: false,
            allHindiMode: false,
            reviewItems: [],
            revenge: window.QuizeeRevenge ? window.QuizeeRevenge.createState() : null
        };

        document.getElementById('webTestModal').classList.add('active');
        document.body.style.overflow = 'hidden';
        document.getElementById('webTestActiveBody').style.display = 'block';
        document.getElementById('webTestFooter').style.display = 'flex';
        document.getElementById('webTestResultsView').style.display = 'none';
        document.getElementById('webTestHeaderTitle').textContent = title;
        document.getElementById('webTestScorePill').textContent = 'Score: 0';
        syncHindiButtonsUI();
        displayQuestion(0);
    }

    function displayQuestion(idx) {
        const revActive = activeTest.revenge && activeTest.revenge.active;
        if (!revActive) activeTest.currentIndex = idx;
        activeTest.isAnswerLocked = false;
        const total = activeTest.questions.length;
        const q = revActive ? revActive.q : activeTest.questions[idx];

        document.getElementById('webTestHeaderProgress').textContent = revActive
            ? `✨ Golden Revenge (Q${revActive.origNum} Reminder)`
            : `Question ${activeTest.currentIndex + 1} of ${total}`;
        document.getElementById('webTestProgressFill').style.width = `${Math.round((activeTest.currentIndex / total) * 100)}%`;

        const cardEl = document.querySelector('#webTestModal .web-question-card');
        if (cardEl) cardEl.classList.toggle('golden-revenge-card', !!revActive);

        const expBox = document.getElementById('webQuestionExplanation');
        expBox.style.display = 'none';
        expBox.innerHTML = '';

        const prevBtn = document.getElementById('btnTestPrev');
        if (prevBtn) {
            prevBtn.style.display = 'inline-block';
            prevBtn.disabled = (idx === 0);
        }
        const nextBtn = document.getElementById('btnTestNext');
        nextBtn.disabled = true;
        nextBtn.textContent = (idx === total - 1) ? 'Finish Test ✓' : 'Next Question ➔';

        renderQAndOpts(q);

        const prevReview = !revActive && activeTest.reviewItems.find(r => r.qNum === idx + 1);
        if (prevReview) {
            activeTest.isAnswerLocked = true;
            const btns = document.querySelectorAll('#webOptionsContainer .web-option-btn');
            btns.forEach(b => b.disabled = true);
            if (prevReview.selectedIndex >= 0 && btns[prevReview.selectedIndex]) {
                btns[prevReview.selectedIndex].classList.add(prevReview.isCorrect ? 'opt-correct' : 'opt-wrong');
                btns[prevReview.selectedIndex].querySelector('.web-option-feedback-icon').textContent = prevReview.isCorrect ? '✓' : '✕';
            }
            if (!prevReview.isCorrect && btns[q.correctIndex]) {
                btns[q.correctIndex].classList.add('opt-correct');
                btns[q.correctIndex].querySelector('.web-option-feedback-icon').textContent = '✓';
            }
            showExplanation(q);
            nextBtn.disabled = false;
        }

        if (activeTest.isHindiMode || activeTest.allHindiMode) {
            ensureQuestionTranslated(q, idx, false);
            const nextQ = activeTest.questions[idx + 1];
            if (nextQ && !translationCache[nextQ.id]) {
                ensureQuestionTranslated(nextQ, idx + 1, true);
            }
        }
    }

    function renderQAndOpts(q) {
        const qTextEl = document.getElementById('webQuestionText');
        const optsBox = document.getElementById('webOptionsContainer');
        const qKey = q.id || `${activeTest.currentIndex}_${q.question.slice(0, 24)}`;
        const tr = activeTest.isHindiMode && translationCache[qKey];
        qTextEl.textContent = tr ? tr.question : q.question;
        const opts = tr ? tr.options : q.options;
        if (window.QuizeeVoice) {
            window.QuizeeVoice.speakQuestion(qTextEl.textContent, opts, q.question_hi || '');
        }

        const badges = ['A', 'B', 'C', 'D'];
        optsBox.innerHTML = '';
        opts.forEach((optText, i) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'web-option-btn';
            btn.innerHTML = `
                <span class="web-option-badge">${badges[i]}</span>
                <span class="web-option-text">${escapeHtml(optText)}</span>
                <span class="web-option-feedback-icon"></span>
            `;
            btn.addEventListener('click', () => handleOption(i));
            optsBox.appendChild(btn);
        });

        const prevReview = activeTest.reviewItems.find(r => r.qNum === activeTest.currentIndex + 1);
        if (prevReview) {
            activeTest.isAnswerLocked = true;
            const btns = optsBox.querySelectorAll('.web-option-btn');
            btns.forEach(b => b.disabled = true);
            if (prevReview.selectedIndex >= 0 && btns[prevReview.selectedIndex]) {
                btns[prevReview.selectedIndex].classList.add(prevReview.isCorrect ? 'opt-correct' : 'opt-wrong');
                btns[prevReview.selectedIndex].querySelector('.web-option-feedback-icon').textContent = prevReview.isCorrect ? '✓' : '✕';
            }
            if (!prevReview.isCorrect && btns[q.correctIndex]) {
                btns[q.correctIndex].classList.add('opt-correct');
                btns[q.correctIndex].querySelector('.web-option-feedback-icon').textContent = '✓';
            }
        }
    }

    function handleOption(selIdx) {
        if (activeTest.isAnswerLocked) return;
        activeTest.isAnswerLocked = true;
        const revActive = activeTest.revenge && activeTest.revenge.active;
        const q = revActive ? revActive.q : activeTest.questions[activeTest.currentIndex];
        const isCorrect = selIdx === q.correctIndex;
        const btns = document.querySelectorAll('#webOptionsContainer .web-option-btn');
        btns.forEach(b => b.disabled = true);

        if (isCorrect) {
            if (!revActive) {
                activeTest.score++;
                document.getElementById('webTestScorePill').textContent = `Score: ${activeTest.score}`;
            }
            if (btns[selIdx]) {
                btns[selIdx].classList.add('opt-correct');
                btns[selIdx].querySelector('.web-option-feedback-icon').textContent = '✓';
            }
        } else {
            if (!revActive && window.QuizeeRevenge) {
                window.QuizeeRevenge.queueWrong(activeTest.revenge, q, activeTest.currentIndex + 1, 3);
            }
            if (btns[selIdx]) {
                btns[selIdx].classList.add('opt-wrong');
                btns[selIdx].querySelector('.web-option-feedback-icon').textContent = '✕';
            }
            if (btns[q.correctIndex]) {
                btns[q.correctIndex].classList.add('opt-correct');
                btns[q.correctIndex].querySelector('.web-option-feedback-icon').textContent = '✓';
            }
        }

        if (!revActive) {
            activeTest.reviewItems.push({ qNum: activeTest.currentIndex + 1, question: q, selectedIndex: selIdx, isCorrect });
            recordTaskQuestionAttempt(activeTest.source, activeTest.setNumber, q, isCorrect);
        }
        showExplanation(q);
        document.getElementById('btnTestNext').disabled = false;
    }

    window.handlePrevQuestion = function () {
        if (activeTest.currentIndex > 0) {
            displayQuestion(activeTest.currentIndex - 1);
        }
    };

    function showExplanation(q) {
        const expBox = document.getElementById('webQuestionExplanation');
        if (!q.explanation) { expBox.style.display = 'none'; return; }
        const qKey = q.id || `${activeTest.currentIndex}_${q.question.slice(0, 24)}`;
        const tr = activeTest.isHindiMode && translationCache[qKey] && translationCache[qKey].explanation;
        const expText = tr || q.explanation;
        expBox.innerHTML = `
            <div class="active-explanation-card">
                <div class="active-exp-header">
                    <span class="active-exp-title">Reason &amp; Rule</span>
                    <span class="active-exp-pill">${q.bookPage ? `Page ${q.bookPage}` : 'Explanation'}</span>
                </div>
                <div class="active-exp-content">
                    <div class="exp-bullet-row"><div class="exp-text">${escapeHtml(expText)}</div></div>
                </div>
            </div>
        `;
        expBox.style.display = 'block';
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
        const qKey = q.id || `${targetIndex}_${q.question.slice(0, 24)}`;
        if (!translationCache[qKey]) {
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
                translationCache[qKey] = { question: trQ, options: trOpts, explanation: trExp };
            } catch (e) {}
        }
        if (!isPrefetch && activeTest.isOpen && activeTest.currentIndex === targetIndex && (activeTest.isHindiMode || activeTest.allHindiMode)) {
            syncHindiButtonsUI();
            renderQAndOpts(q);
            const expBox = document.getElementById('webQuestionExplanation');
            if (expBox && expBox.style.display !== 'none') showExplanation(q);
        }
    }

    window.toggleTestLanguage = async function () {
        activeTest.isHindiMode = !activeTest.isHindiMode;
        if (!activeTest.isHindiMode) activeTest.allHindiMode = false;
        syncHindiButtonsUI();
        const q = activeTest.questions[activeTest.currentIndex];
        if (!q) return;
        if (activeTest.isHindiMode) {
            await ensureQuestionTranslated(q, activeTest.currentIndex, false);
        } else {
            renderQAndOpts(q);
            const expBox = document.getElementById('webQuestionExplanation');
            if (expBox && expBox.style.display !== 'none') showExplanation(q);
        }
    };

    window.toggleAllHindiMode = async function () {
        activeTest.allHindiMode = !activeTest.allHindiMode;
        activeTest.isHindiMode = activeTest.allHindiMode;
        syncHindiButtonsUI();
        const q = activeTest.questions[activeTest.currentIndex];
        if (!q) return;
        if (activeTest.allHindiMode) {
            await ensureQuestionTranslated(q, activeTest.currentIndex, false);
            const nextQ = activeTest.questions[activeTest.currentIndex + 1];
            if (nextQ) ensureQuestionTranslated(nextQ, activeTest.currentIndex + 1, true);
        } else {
            renderQAndOpts(q);
            const expBox = document.getElementById('webQuestionExplanation');
            if (expBox && expBox.style.display !== 'none') showExplanation(q);
        }
    };

    window.handleNextQuestion = function () {
        if (activeTest.revenge && activeTest.revenge.active) {
            activeTest.revenge.active = null;
            if (activeTest.currentIndex + 1 < activeTest.questions.length) {
                displayQuestion(activeTest.currentIndex + 1);
            } else {
                const nextDue = window.QuizeeRevenge ? window.QuizeeRevenge.popDue(activeTest.revenge, true) : null;
                if (nextDue) {
                    displayQuestion(activeTest.currentIndex);
                } else {
                    showResults();
                }
            }
            return;
        }
        const isLast = activeTest.currentIndex + 1 >= activeTest.questions.length;
        const due = window.QuizeeRevenge ? window.QuizeeRevenge.popDue(activeTest.revenge, isLast) : null;
        if (due) {
            displayQuestion(activeTest.currentIndex);
            return;
        }
        if (!isLast) {
            displayQuestion(activeTest.currentIndex + 1);
        } else {
            showResults();
        }
    };

    function showResults() {
        if (window.QuizeeVoice) window.QuizeeVoice.stop();
        document.getElementById('webTestProgressFill').style.width = '100%';
        document.getElementById('webTestActiveBody').style.display = 'none';
        document.getElementById('webTestFooter').style.display = 'none';
        document.getElementById('webTestResultsView').style.display = 'block';

        const total = activeTest.questions.length;
        const correct = activeTest.score;
        const wrong = activeTest.reviewItems.filter(r => !r.isCorrect && r.selectedIndex !== -1).length;
        const skipped = activeTest.reviewItems.filter(r => r.selectedIndex === -1).length;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

        document.getElementById('resultsSubtitle').textContent = `${activeTest.title} · ${activeTest.subtitle}`;
        document.getElementById('resultsScoreDigits').textContent = `${correct} / ${total}`;
        document.getElementById('resultsAccuracyPill').textContent = `${pct}% Accuracy`;
        document.getElementById('resultsMetricCorrect').textContent = correct;
        document.getElementById('resultsMetricWrong').textContent = wrong;
        document.getElementById('resultsMetricSkipped').textContent = skipped;

        if (activeTest.setKey && activeTest.isFullSetMode) {
            localStorage.setItem(`${activeTest.setKey}_completed`, 'true');
            localStorage.setItem(`${activeTest.setKey}_score`, String(correct));
            localStorage.setItem(`${activeTest.setKey}_total`, String(total));
            renderTasksPortal();
        }

        const badges = ['A', 'B', 'C', 'D'];
        document.getElementById('resultsReviewList').innerHTML = activeTest.reviewItems.map(item => {
            const q = item.question;
            const cls = item.isCorrect ? 'is-correct' : (item.selectedIndex === -1 ? 'is-skipped' : 'is-wrong');
            return `
                <div class="review-item-card ${cls}">
                    <div class="review-item-header">
                        <span>Question ${item.qNum}</span>
                        <span>${item.isCorrect ? '✓ Correct' : (item.selectedIndex === -1 ? 'Skipped' : '✕ Wrong')}</span>
                    </div>
                    <div class="review-item-qtext">${escapeHtml(q.question)}</div>
                    <div class="review-item-choice choice-correct"><b>Correct (${badges[q.correctIndex]}):</b> ${escapeHtml(q.options[q.correctIndex])}</div>
                    ${q.explanation ? `<div class="review-explanation-card"><div class="review-exp-content"><div class="exp-text">${escapeHtml(q.explanation)}</div></div></div>` : ''}
                </div>
            `;
        }).join('');
    }

    window.confirmExitTest = function () {
        if (!activeTest.isOpen) return;
        if (document.getElementById('webTestResultsView').style.display === 'block') {
            window.closeWebTest();
            return;
        }
        document.getElementById('webExitConfirmModal').classList.add('active');
    };

    window.closeWebTest = function () {
        activeTest.isOpen = false;
        document.getElementById('webTestModal').classList.remove('active');
        document.body.style.overflow = '';
        renderTasksPortal();
    };

    window.retestCurrentSet = function () {
        launchModal(activeTest.questions, activeTest.title, activeTest.subtitle, activeTest.setKey, activeTest.source, activeTest.setNumber, activeTest.isFullSetMode);
    };

    window.toggleResultsReview = function () {
        const list = document.getElementById('resultsReviewList');
        list.style.display = list.style.display === 'block' ? 'none' : 'block';
    };

    document.addEventListener('DOMContentLoaded', () => {
        const stay = document.getElementById('btnConfirmStay');
        const exit = document.getElementById('btnConfirmExit');
        if (stay) stay.addEventListener('click', () => document.getElementById('webExitConfirmModal').classList.remove('active'));
        if (exit) exit.addEventListener('click', () => { document.getElementById('webExitConfirmModal').classList.remove('active'); window.closeWebTest(); });
        renderTasksPortal();
    });
    window.addEventListener('pageshow', renderTasksPortal);
    window.addEventListener('focus', renderTasksPortal);
    window.addEventListener('storage', renderTasksPortal);
    window.addEventListener('quizee:quizTasksUpdated', renderTasksPortal);
})();
