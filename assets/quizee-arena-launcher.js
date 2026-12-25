/**
 * Quizee 3D Survival Arena Launcher
 * Normalizes any Quizee question set/subset (line-wise) and opens arena-game.html
 */
(function () {
    'use strict';

    function normalizeQuestionsForArena(questions, fallbackTag) {
        if (!Array.isArray(questions)) return [];
        return questions
            .filter(q => q && Array.isArray(q.options) && q.options.length >= 2)
            .map(q => {
                const opts = q.options.slice(0, 4);
                while (opts.length < 4) opts.push('—');
                const ansIdx = typeof q.correctIndex === 'number'
                    ? q.correctIndex
                    : (typeof q.ans === 'number' ? q.ans : 0);
                return {
                    q: q.question || q.q || 'Question',
                    options: opts,
                    ans: Math.max(0, Math.min(3, ansIdx)),
                    tag: q.subject || q.category || q.tag || fallbackTag || 'GK',
                    clue: q.explanation || q.clue || ''
                };
            });
    }

    window.launchQuizeeArenaGame = function (questions, title, subtitle, fallbackTag) {
        const normalized = normalizeQuestionsForArena(questions, fallbackTag);
        if (normalized.length === 0) {
            alert('Is subset mein koi valid questions nahi mile.');
            return;
        }

        const payload = {
            title: title || '3D MCQ Survival Arena',
            subtitle: subtitle || `${normalized.length} Questions • Line-wise`,
            returnUrl: window.location.href,
            questions: normalized
        };

        try {
            localStorage.setItem('quizee_arena_payload', JSON.stringify(payload));
        } catch (e) {
            try {
                sessionStorage.setItem('quizee_arena_payload', JSON.stringify(payload));
            } catch (_) {}
        }

        window.location.href = 'arena-game.html';
    };
})();
