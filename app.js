// Game State
let currentMode = 'plus';
let score = 0;
let streak = 0;
let correctAnswer = 0;
let isWaiting = false;

// German feedback messages
const correctMessages = [
    'Super! 🎉',
    'Richtig! ⭐',
    'Toll gemacht! 🌟',
    'Klasse! 👏',
    'Sehr gut! 💪',
    'Perfekt! 🏆',
    'Wunderbar! 🎊',
    'Bravo! 🥳'
];

const wrongMessages = [
    'Versuche es nochmal! 💪',
    'Fast! Probier nochmal! 🤔',
    'Nicht ganz... 🙈',
    'Nochmal versuchen! 💫'
];

// Start the game
function startGame(mode) {
    currentMode = mode;
    score = 0;
    streak = 0;
    updateScore();
    updateStreak();
    showScreen('game-screen');
    nextProblem();
}

// Go back to home screen
function goHome() {
    showScreen('start-screen');
}

// Show a specific screen
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

// Generate a new problem
function nextProblem() {
    isWaiting = false;
    document.getElementById('feedback').textContent = '';
    document.getElementById('feedback').className = 'feedback';

    let num1, num2, operator;

    if (currentMode === 'plus') {
        operator = '+';
        num1 = randomInt(1, 10);
        num2 = randomInt(1, 10);
    } else if (currentMode === 'minus') {
        operator = '−';
        num1 = randomInt(2, 15);
        num2 = randomInt(1, num1); // Ensure no negative results
    } else {
        // Mixed mode
        if (Math.random() < 0.5) {
            operator = '+';
            num1 = randomInt(1, 10);
            num2 = randomInt(1, 10);
        } else {
            operator = '−';
            num1 = randomInt(2, 15);
            num2 = randomInt(1, num1);
        }
    }

    correctAnswer = operator === '+' ? num1 + num2 : num1 - num2;

    // Update display
    document.getElementById('num1').textContent = num1;
    document.getElementById('operator').textContent = operator;
    document.getElementById('num2').textContent = num2;

    // Show apple visuals
    showApples(num1, num2, operator);

    // Generate answer choices
    generateChoices(correctAnswer);
}

// Show apple visuals for the problem
function showApples(num1, num2, operator) {
    const container = document.getElementById('apples');
    container.innerHTML = '';

    const group1 = document.createElement('span');
    group1.className = 'apple-group';
    for (let i = 0; i < num1; i++) {
        group1.textContent += '🍎';
    }
    container.appendChild(group1);

    const sep = document.createElement('span');
    sep.className = 'apple-separator';
    sep.textContent = operator;
    container.appendChild(sep);

    const group2 = document.createElement('span');
    group2.className = 'apple-group';
    for (let i = 0; i < num2; i++) {
        group2.textContent += operator === '+' ? '🍏' : '🍎';
    }
    container.appendChild(group2);
}

// Generate 4 answer choices including the correct one
function generateChoices(correct) {
    const choices = new Set();
    choices.add(correct);

    while (choices.size < 4) {
        let wrong;
        const offset = randomInt(1, 4) * (Math.random() < 0.5 ? 1 : -1);
        wrong = correct + offset;
        if (wrong >= 0 && wrong !== correct) {
            choices.add(wrong);
        }
    }

    // Shuffle choices
    const shuffled = Array.from(choices).sort(() => Math.random() - 0.5);

    const container = document.getElementById('choices');
    container.innerHTML = '';

    shuffled.forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice;
        btn.onclick = () => checkAnswer(choice, btn);
        container.appendChild(btn);
    });
}

// Check if the selected answer is correct
function checkAnswer(selected, button) {
    if (isWaiting) return;

    const feedback = document.getElementById('feedback');

    if (selected === correctAnswer) {
        // Correct!
        isWaiting = true;
        score++;
        streak++;
        updateScore();
        updateStreak();

        button.classList.add('correct-answer');
        feedback.textContent = randomChoice(correctMessages);
        feedback.className = 'feedback correct';

        // Confetti on streaks of 3
        if (streak % 3 === 0) {
            launchConfetti();
        }

        // Next problem after a short delay
        setTimeout(() => {
            nextProblem();
        }, 1200);
    } else {
        // Wrong
        streak = 0;
        updateStreak();

        button.classList.add('wrong-answer');
        feedback.textContent = randomChoice(wrongMessages);
        feedback.className = 'feedback wrong';

        // Remove wrong styling after animation
        setTimeout(() => {
            button.classList.remove('wrong-answer');
        }, 600);
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
}

// Update streak display
function updateStreak() {
    const streakEl = document.getElementById('streak');
    if (streak >= 2) {
        streakEl.textContent = '🔥' + streak;
    } else {
        streakEl.textContent = '';
    }
}

// Utility: random integer between min and max (inclusive)
function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Utility: random choice from array
function randomChoice(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// Confetti animation
function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#f5576c', '#43e97b', '#667eea', '#ffd86f', '#f093fb', '#38f9d7'];

    for (let i = 0; i < 60; i++) {
        particles.push({
            x: canvas.width / 2 + (Math.random() - 0.5) * 200,
            y: canvas.height / 2,
            vx: (Math.random() - 0.5) * 12,
            vy: Math.random() * -14 - 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            size: Math.random() * 8 + 4,
            rotation: Math.random() * 360,
            rotationSpeed: (Math.random() - 0.5) * 10
        });
    }

    let frame = 0;
    function animate() {
        frame++;
        if (frame > 80) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.x += p.vx;
            p.vy += 0.3; // gravity
            p.y += p.vy;
            p.rotation += p.rotationSpeed;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = Math.max(0, 1 - frame / 80);
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        });

        requestAnimationFrame(animate);
    }

    animate();
}

// Register service worker for PWA
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {
        // Service worker registration failed, app still works
    });
}
