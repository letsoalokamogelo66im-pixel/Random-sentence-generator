// Improved Script.js: Making it more game-like, stylish, and polished
// Enhancements:
// - Game-like elements: Added a score system where users earn points for generating sentences (simple streak multiplier).
//   Surprise Me! gives bonus points. Display score with animations.
// - Stylish flow: Smoother animations (fade-in with scale), button loading states, dynamic background color changes based on language.
// - Polished operations: Async/await for data loading, error handling with user-friendly messages, modular functions.
// - Refurbished: Better code structure, more comments, accessibility improvements (e.g., ARIA labels), localStorage for persisting score.
// - New Feature: Guessing game - After generating, user can input guess for meaning, submit to get 0-10 score based on similarity to translation.
//   Uses Jaccard similarity on words for scoring. Reveals translation after guess.

// Global variables
let languages = [];
let showTranslation = false;
let score = parseInt(localStorage.getItem('gameScore')) || 0;
let streak = 0;
let currentTranslation = ''; // Store current translation for guessing
const scoreDisplay = document.createElement('p'); // Dynamic score element
scoreDisplay.id = 'score';
scoreDisplay.textContent = `Score: ${score}`;
document.querySelector('#display-section').appendChild(scoreDisplay);

// Load data asynchronously with error handling
async function loadData() {
    try {
        const response = await fetch('sentences.json');
        if (!response.ok) {
            throw new Error('Failed to load sentences data.');
        }
        const data = await response.json();
        languages = data.languages;
        populateLanguageSelect();
    } catch (error) {
        console.error('Error loading sentences:', error);
        displayError('Oops! Could not load languages. Please refresh the page.');
    }
}

// Populate language dropdown
function populateLanguageSelect() {
    const select = document.getElementById('language-select');
    languages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang.code;
        option.textContent = lang.name;
        select.appendChild(option);
    });
    // Set ARIA for accessibility
    select.setAttribute('aria-label', 'Select a language');
}

// Display error message stylishly
function displayError(message) {
    const sentenceElem = document.getElementById('sentence');
    sentenceElem.textContent = message;
    sentenceElem.classList.add('error');
    setTimeout(() => sentenceElem.classList.remove('error'), 3000);
}

// Generate sentence logic (core function)
function generateSentence(lang, isSurprise = false) {
    if (!lang) return;

    const randomIndex = Math.floor(Math.random() * lang.sentences.length);
    const sentence = lang.sentences[randomIndex];
    currentTranslation = lang.translations[randomIndex]; // Store for guessing

    // Update display elements
    document.getElementById('sentence').textContent = sentence;
    document.getElementById('language').textContent = `Language: ${lang.name}`;
    document.getElementById('translation').textContent = `Translation: ${currentTranslation}`;
    showTranslation = false;
    document.getElementById('translation').style.display = 'none';
    document.getElementById('toggle-translation').style.display = 'none'; // Hide toggle initially

    // Show guessing elements
    document.getElementById('guess-input').style.display = 'block';
    document.getElementById('guess-input').value = ''; // Clear previous guess
    document.getElementById('submit-guess').style.display = 'block';
    document.getElementById('guess-score').textContent = '';

    // Game-like scoring for generation
    streak = isSurprise ? streak + 2 : streak + 1; // Bonus for surprise
    score += streak * 10; // Multiplier based on streak
    localStorage.setItem('gameScore', score);
    scoreDisplay.textContent = `Score: ${score} (Streak: x${streak})`;
    animateScore();

    // Stylish effects: Animate display and change background hue
    animateDisplay();
    changeBackgroundHue(lang.code);
}

// Animate score update (game-like pop)
function animateScore() {
    scoreDisplay.style.transform = 'scale(1.2)';
    scoreDisplay.style.color = '#ffd700'; // Gold color
    setTimeout(() => {
        scoreDisplay.style.transform = 'scale(1)';
        scoreDisplay.style.color = '#333';
    }, 500);
}

// Animate sentence display (fade-in with scale)
function animateDisplay() {
    const displaySection = document.getElementById('display-section');
    displaySection.style.opacity = 0;
    displaySection.style.transform = 'scale(0.95)';
    setTimeout(() => {
        displaySection.style.opacity = 1;
        displaySection.style.transform = 'scale(1)';
        displaySection.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    }, 100);
}

// Change background color subtly based on language (stylish flow)
function changeBackgroundHue(langCode) {
    const hues = {
        en: 'hsl(200, 20%, 95%)', // Soft blue
        es: 'hsl(30, 20%, 95%)',  // Warm orange
        fr: 'hsl(240, 20%, 95%)', // Purple
        ja: 'hsl(0, 20%, 95%)',   // Reddish
        sw: 'hsl(120, 20%, 95%)'  // Green
    };
    document.body.style.backgroundColor = hues[langCode] || '#f4f4f9';
    document.body.style.transition = 'background-color 0.5s ease';
}

// Calculate similarity using Jaccard index (word set overlap)
function calculateSimilarity(guess, translation) {
    // Normalize: lowercase, remove punctuation
    guess = guess.toLowerCase().replace(/[^\w\s]/g, '');
    translation = translation.toLowerCase().replace(/[^\w\s]/g, '');

    const guessWords = new Set(guess.split(/\s+/).filter(word => word));
    const transWords = new Set(translation.split(/\s+/).filter(word => word));

    if (guessWords.size === 0 || transWords.size === 0) return 0;

    const intersection = new Set([...guessWords].filter(word => transWords.has(word)));
    const union = new Set([...guessWords, ...transWords]);

    return intersection.size / union.size;
}

// Button event listeners with loading states
document.getElementById('surprise-btn').addEventListener('click', async () => {
    setButtonLoading('surprise-btn', true);
    const randomLangIndex = Math.floor(Math.random() * languages.length);
    const lang = languages[randomLangIndex];
    generateSentence(lang, true);
    setButtonLoading('surprise-btn', false);
});

document.getElementById('generate-btn').addEventListener('click', () => {
    setButtonLoading('generate-btn', true);
    const selectedCode = document.getElementById('language-select').value;
    const lang = languages.find(l => l.code === selectedCode);
    if (lang) {
        generateSentence(lang);
        streak = 0; // Reset streak on manual select for game balance
    } else {
        displayError('Please select a language!');
    }
    setButtonLoading('generate-btn', false);
});

document.getElementById('toggle-translation').addEventListener('click', () => {
    showTranslation = !showTranslation;
    const translationElem = document.getElementById('translation');
    translationElem.style.display = showTranslation ? 'block' : 'none';
    document.getElementById('toggle-translation').textContent = showTranslation ? 'Hide Translation' : 'Show Translation';
    // Animate translation reveal
    if (showTranslation) {
        translationElem.style.opacity = 0;
        setTimeout(() => {
            translationElem.style.opacity = 1;
            translationElem.style.transition = 'opacity 0.3s ease';
        }, 100);
    }
});

document.getElementById('submit-guess').addEventListener('click', () => {
    const guess = document.getElementById('guess-input').value.trim();
    if (!guess || !currentTranslation) {
        displayError('Enter a guess first!');
        return;
    }

    const similarity = calculateSimilarity(guess, currentTranslation);
    const guessScore = Math.round(similarity * 10);
    document.getElementById('guess-score').textContent = `Your guess score: ${guessScore}/10`;

    // Reveal translation and toggle
    showTranslation = true;
    document.getElementById('translation').style.display = 'block';
    document.getElementById('toggle-translation').style.display = 'block';

    // Hide guessing elements
    document.getElementById('guess-input').style.display = 'none';
    document.getElementById('submit-guess').style.display = 'none';

    // Optional: Add guess score to overall score (e.g., + guessScore * 5)
    score += guessScore * 5;
    localStorage.setItem('gameScore', score);
    scoreDisplay.textContent = `Score: ${score} (Streak: x${streak})`;
    animateScore();
});

// Helper: Set button to loading state (polished UX)
function setButtonLoading(btnId, isLoading) {
    const btn = document.getElementById(btnId);
    if (isLoading) {
        btn.textContent = 'Generating...';
        btn.disabled = true;
    } else {
        btn.textContent = btnId === 'surprise-btn' ? 'Surprise Me!' : 'Generate Sentence';
        btn.disabled = false;
    }
}

// Add a reset score button for game-like restart (polished feature)
const resetBtn = document.createElement('button');
resetBtn.id = 'reset-score';
resetBtn.textContent = 'Reset Score';
resetBtn.addEventListener('click', () => {
    score = 0;
    streak = 0;
    localStorage.setItem('gameScore', 0);
    scoreDisplay.textContent = `Score: ${score}`;
    displayError('Score reset! Start generating to earn points.');
});
document.querySelector('#display-section').appendChild(resetBtn);

// Initialize on page load
window.addEventListener('load', loadData);