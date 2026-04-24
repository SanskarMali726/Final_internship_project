// ───────── GLOBAL STATE ─────────
let questions = [];
let currentIndex = 0;
let score = 0;
let selectedType = "multiple";
let selectedDifficulty = "medium";
let selectedCategory = "";

// ───────── DOM ELEMENTS ─────────
const setupScreen = document.getElementById("setup-screen");
const loadingScreen = document.getElementById("loading-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");

const categorySelect = document.getElementById("category-select");
const startBtn = document.getElementById("start-btn");
const errorBox = document.getElementById("setup-error");

const qText = document.getElementById("q-text");
const optionsGrid = document.getElementById("options-grid");
const qCounter = document.getElementById("q-counter");
const scoreLive = document.getElementById("score-live");
const progressBar = document.getElementById("progress-bar");

const nextBtn = document.getElementById("next-btn");
const feedbackBox = document.getElementById("q-feedback");

const resultScore = document.getElementById("result-score-num");
const resultTitle = document.getElementById("result-title");
const resultSub = document.getElementById("result-sub");

// ───────── LOAD CATEGORIES ─────────
async function loadCategories() {
    try {
        const res = await fetch("/api/categories");
        const data = await res.json();

        data.forEach(cat => {
            const option = document.createElement("option");
            option.value = cat.id;
            option.textContent = cat.name;
            categorySelect.appendChild(option);
        });
    } catch (err) {
        console.error("Category load error:", err);
    }
}

loadCategories();

// ───────── TOGGLE HANDLING ─────────
document.querySelectorAll("#type-toggle .toggle-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll("#type-toggle .toggle-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedType = btn.dataset.value;
    });
});

document.querySelectorAll("#diff-toggle .toggle-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll("#diff-toggle .toggle-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        selectedDifficulty = btn.dataset.value;
    });
});

// ───────── START QUIZ ─────────
startBtn.addEventListener("click", async () => {
    selectedCategory = categorySelect.value;

    setupScreen.classList.remove("active");
    loadingScreen.classList.add("active");

    try {
        let type = selectedType;

        // ✅ FIX: handle "Both"
        if (type === "any") {
            type = "";
        }

        const url = `/api/questions?category=${selectedCategory}&type=${type}&difficulty=${selectedDifficulty}`;

        const res = await fetch(url);
        const data = await res.json();

        if (data.error) throw new Error(data.error);

        questions = data;
        currentIndex = 0;
        score = 0;

        loadingScreen.classList.remove("active");
        quizScreen.classList.add("active");

        showQuestion();

    } catch (err) {
        loadingScreen.classList.remove("active");
        setupScreen.classList.add("active");
        errorBox.textContent = err.message;
        errorBox.classList.remove("hidden");
    }
});

// ───────── SHOW QUESTION ─────────
function showQuestion() {
    const q = questions[currentIndex];

    qText.textContent = q.question;
    optionsGrid.innerHTML = "";

    qCounter.textContent = `${currentIndex + 1} / 10`;
    scoreLive.textContent = `Score: ${score}`;
    progressBar.style.width = `${(currentIndex / 10) * 100}%`;

    feedbackBox.classList.add("hidden");
    nextBtn.classList.add("hidden");

    q.options.forEach(option => {
        const btn = document.createElement("button");
        btn.className = "option-btn";
        btn.textContent = option;

        btn.onclick = () => selectAnswer(btn, option, q.correct_answer);
        optionsGrid.appendChild(btn);
    });
}

// ───────── SELECT ANSWER ─────────
function selectAnswer(button, selected, correct) {
    const buttons = document.querySelectorAll(".option-btn");

    buttons.forEach(btn => btn.disabled = true);

    if (selected === correct) {
        button.classList.add("correct");
        score++;
        feedbackBox.textContent = "Correct!";
        feedbackBox.className = "q-feedback correct-fb";
    } else {
        button.classList.add("wrong");

        buttons.forEach(btn => {
            if (btn.textContent === correct) {
                btn.classList.add("correct");
            }
        });

        feedbackBox.textContent = `Correct answer: ${correct}`;
        feedbackBox.className = "q-feedback wrong-fb";
    }

    feedbackBox.classList.remove("hidden");
    nextBtn.classList.remove("hidden");
}

// ───────── NEXT QUESTION ─────────
nextBtn.addEventListener("click", () => {
    currentIndex++;

    if (currentIndex < questions.length) {
        showQuestion();
    } else {
        showResult();
    }
});

// ───────── SHOW RESULT ─────────
function showResult() {
    quizScreen.classList.remove("active");
    resultScreen.classList.add("active");

    resultScore.textContent = score;

    if (score >= 8) {
        resultTitle.textContent = "Excellent!";
        resultSub.textContent = "You nailed it 🔥";
    } else if (score >= 5) {
        resultTitle.textContent = "Good Job!";
        resultSub.textContent = "Keep improving 👍";
    } else {
        resultTitle.textContent = "Try Again!";
        resultSub.textContent = "You can do better 💪";
    }
}

// ───────── RESTART QUIZ ─────────
document.getElementById("restart-btn").addEventListener("click", () => {
    resultScreen.classList.remove("active");
    setupScreen.classList.add("active");
});
