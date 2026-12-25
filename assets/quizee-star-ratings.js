/**
 * SSC CGL MULTI-YEAR PYQ (2018–2025 + 2026) TOPIC IMPORTANCE RATINGS (2–5 ★)
 * Calibrated from actual Tier-1 & Tier-2 shift frequency across 2018–2025 PYQs.
 */
(function () {
    'use strict';

    const FIVE_STAR_KEYWORDS = [
        // English (45–50% Vocab + High-Yield Tier-2 Grammar)
        'synonyms', 'antonyms', 'spelling test',
        'one word substitution', 'ows · practice', 'idioms & phrases · practice',
        'idioms & phrases',
        'passive voice · practice', 'active & passive',
        'narration · practice', 'direct & indirect',
        'subject verb agreement', 'tense · spotting', 'preposition · spotting',
        'preposition · fill', 'top 100 repeated vocab', 'the hindu vocabulary',
        // Static GK (28–32% of GA — Highest Repeated Section)
        'classical dance', 'folk dance', 'dances of india', 'music and paintings',
        'festivals of india', 'national park', 'books and authors',
        'sports', 'olympics',
        // General Science (20–24% of GA)
        'vitamin', 'disease', 'cell', 'cytology',
        'periodic table', 'acid, base', 'reflection and refraction', 'electricity',
        // Polity (10–12% of GA)
        'fundamental rights', 'dpsp', 'parliament', 'amendment', 'schedules',
        // History (10–12% of GA)
        'gandhian', 'revolt of 1857', '1857', 'national congress',
        'indus valley', 'buddhism', 'jainism', 'delhi sultanate', 'mughal',
        // Geography (8–10% of GA)
        'drainage', 'river system', 'rivers of india', 'monsoon', 'census',
        // Economics (4–8% of GA)
        'banking', 'monetary policy', 'rbi', 'five year plan',
        // Maths (Highest Tier 1 + Tier 2 Weightage)
        'percentage', 'profit, loss', 'geometry', 'mensuration',
        'algebra', 'data interpretation', 'ratio, proportion'
    ];

    const FOUR_STAR_KEYWORDS = [
        // English
        'ows · book', 'idioms & phrases · book', 'vocabularies', 'phrasal verb',
        'conditional', 'pronoun', 'passive voice · spotting', 'narration · spotting',
        'spotting the errors',
        // Polity
        'president', 'supreme court', 'high court', 'panchayati raj', 'local government',
        'constitutional bodies', 'election', 'preamble', 'making of constitution',
        'high-yield article',
        // History
        'maurya', 'gupta', 'bhakti', 'sufi', 'quit india', 'cdm', 'simon commission',
        'bengal partition', 'socio religious', 'non-cooperation',
        // Geography
        'mountain', 'passes', 'physical divisions', 'soil', 'mineral',
        'india and its location', 'natural vegetation',
        // Science
        'circulatory', 'nervous', 'digestion', 'digestive', 'botany', 'plant',
        'endocrine', 'excretory', 'metals and non-metals', 'light', 'units',
        // Static GK & Economics
        'world heritage', 'temples', 'tribes', 'awards',
        'national income', 'budget', 'inflation',
        // Maths
        'trigonometry', 'time & work', 'pipes & cisterns',
        'speed, time, distance', 'statistics', 'probability', 'number system'
    ];

    const THREE_STAR_KEYWORDS = [
        // English
        'verb (basic)', 'conjunction', 'article', 'question tag', 'confused', 'homonyms',
        // GK
        'vedic', 'mahajanapada', 'maratha', 'advent of europeans',
        'state legislature', 'emergency', 'finance', 'union, territory', 'citizenship',
        'solar system', 'atmosphere', 'wind', 'ocean current', 'cyclone',
        'sound', 'human eye', 'chemical reaction', 'carbon', 'reproduction', 'hormone',
        'important days', 'dams', 'thermal power', 'first in world',
        'environmental conventions', 'poverty', 'balance of payment', 'foreign trade',
        // Maths
        'simple & compound interest', 'mixture', 'alligation', 'average', 'hcf', 'lcm'
    ];

    const TWO_STAR_KEYWORDS = [
        'verb (advance)', 'adjective', 'adverb', 'advanced vocabulary',
        'stone age', 'post-maurya', 'pre-historic', 'early medieval', 'after harsha',
        'sangam', 'vijayanagara', 'geomorphology', 'landform', 'rocks',
        'longitude', 'latitude', "earth's interior", 'plate tectonics',
        'motion', 'force', 'magnetic', 'matter', 'atom',
        'ecosystem', 'biogeochemical', 'basics of environmental', 'trophic',
        'microeconomics', 'basics of economy', 'salient features',
        'part 1 and part 2', 'superlatives', 'stadiums', 'coordinate geometry',
        'skeletal', 'muscular'
    ];

    function getStars(text) {
        const hay = String(text || '').toLowerCase();
        if (!hay) return 3;
        // Check more specific Book List / Spotting variants before broad 'ows'/'idioms'
        if (hay.includes('ows · book') || hay.includes('idioms & phrases · book') ||
            hay.includes('passive voice · spotting') || hay.includes('narration · spotting')) {
            return 4;
        }
        for (const kw of FIVE_STAR_KEYWORDS) {
            if (hay.includes(kw)) return 5;
        }
        for (const kw of FOUR_STAR_KEYWORDS) {
            if (hay.includes(kw)) return 4;
        }
        for (const kw of THREE_STAR_KEYWORDS) {
            if (hay.includes(kw)) return 3;
        }
        for (const kw of TWO_STAR_KEYWORDS) {
            if (hay.includes(kw)) return 2;
        }
        return 3;
    }

    function renderStarBadge(stars) {
        const s = Math.max(1, Math.min(5, Number(stars) || 3));
        const filled = '★'.repeat(s);
        const empty = '☆'.repeat(5 - s);
        const label = s === 5 ? 'Most Repeated PYQ (5/5)' : (s === 4 ? 'High PYQ Weightage (4/5)' : (s === 3 ? 'Moderate PYQ (3/5)' : 'Low/Niche PYQ (2/5)'));
        return `<span class="cgl-star-pill stars-${s}" title="SSC CGL PYQ (2018–2026): ${label}">${filled}${empty}</span>`;
    }

    window.QuizeeStars = {
        getStars,
        renderStarBadge
    };
})();
