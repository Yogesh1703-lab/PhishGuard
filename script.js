// =====================================
// PHISHGUARD - URL SAFETY CHECKER
// =====================================

const urlInput = document.getElementById("urlInput");
const scanBtn = document.getElementById("scanBtn");
const scanResult = document.getElementById("scanResult");

function analyzeURL(input) {
  let score = 0;
  let warnings = [];

  let address = input.trim();

  if (!address) {
    return { error: "Please enter a website URL." };
  }

  // Add HTTPS if the user did not enter a protocol
  if (!/^https?:\/\//i.test(address)) {
    address = "https://" + address;
  }

  let parsed;

  try {
    parsed = new URL(address);
  } catch {
    return { error: "Invalid URL. Please enter a valid website address." };
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { error: "Only HTTP and HTTPS website URLs are supported." };
  }

  const host = parsed.hostname.toLowerCase();

  if (!host || !host.includes(".") || host.includes(" ")) {
    return { error: "Please enter a valid domain name." };
  }

  // Check 1: HTTP instead of HTTPS
  if (parsed.protocol === "http:") {
    score += 20;
    warnings.push("The website uses HTTP instead of encrypted HTTPS.");
  }

  // Check 2: Suspicious words in hostname
  const suspiciousWords = [
    "login", "verify", "secure", "account",
    "update", "banking", "free", "confirm"
  ];

  if (suspiciousWords.some(word => host.includes(word))) {
    score += 15;
    warnings.push("The domain contains words commonly used in deceptive links.");
  }

  // Check 3: IP address instead of domain
  const ipv4 = /^(\d{1,3}\.){3}\d{1,3}$/;

  if (ipv4.test(host)) {
    score += 25;
    warnings.push("The website uses an IP address instead of a normal domain name.");
  }

  // Check 4: @ symbol in URL
  if (address.includes("@")) {
    score += 25;
    warnings.push("The URL contains an @ symbol, which can hide the actual destination.");
  }

  // Check 5: Very long URL
  if (address.length > 100) {
    score += 10;
    warnings.push("The URL is unusually long.");
  }

  // Check 6: Excessive subdomains
  if (host.split(".").length > 4) {
    score += 15;
    warnings.push("The domain contains an unusually large number of subdomains.");
  }

  // Check 7: Suspicious domain characters
  if (host.includes("-")) {
    score += 5;
    warnings.push("The domain contains hyphens. Verify the exact domain carefully.");
  }

  // Check 8: Common URL shorteners
  const shorteners = [
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly"
  ];

  if (shorteners.includes(host)) {
    score += 20;
    warnings.push("This is a URL shortener. Its final destination is not visible here.");
  }

  score = Math.min(score, 100);

  let level = "LOW RISK";
  let message = "No common warning signs were detected by this basic checker.";
  let className = "safe";

  if (score >= 50) {
    level = "HIGHER RISK";
    message = "Several suspicious characteristics were found. Avoid entering personal information.";
    className = "danger";
  } else if (score >= 20) {
    level = "CAUTION";
    message = "Some warning signs were found. Verify the website independently.";
    className = "warning";
  }

  if (warnings.length === 0) {
    warnings.push("No configured suspicious URL patterns were detected.");
  }

  return {
    score,
    level,
    message,
    warnings,
    className,
    host
  };
}

function scanWebsite() {
  const result = analyzeURL(urlInput.value);

  scanResult.classList.remove(
    "hidden", "safe", "warning", "danger"
  );

  // Clear previous results safely
  scanResult.replaceChildren();

  function addText(tag, content) {
    const element = document.createElement(tag);
    element.textContent = content;
    scanResult.appendChild(element);
    return element;
  }

  if (result.error) {
    scanResult.classList.add("warning");
    addText("h3", "⚠️ Invalid Input");
    addText("p", result.error);
    return;
  }

  scanResult.classList.add(result.className);

  addText("h3", "🔎 Analysis Complete");
  addText("p", "Website: " + result.host);

  const scoreElement = addText(
    "div", result.score + "/100"
  );
  scoreElement.className = "risk-number";

  addText("h3", result.level);
  addText("p", result.message);

  const heading = addText("p", "Analysis findings:");
  heading.style.marginTop = "12px";

  const list = document.createElement("ul");

  result.warnings.forEach(warning => {
    const item = document.createElement("li");
    item.textContent = warning;
    list.appendChild(item);
  });

  scanResult.appendChild(list);

  addText(
    "p",
    "Educational heuristic only. This score is not a verified security verdict. A low score does not guarantee safety."
  );
}

scanBtn.addEventListener("click", scanWebsite);

urlInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    scanWebsite();
  }
});

document.querySelectorAll(".example-btn").forEach(button => {
  button.addEventListener("click", () => {
    urlInput.value = button.dataset.url;
    scanWebsite();
  });
});


// =====================================
// PHISHGUARD - CYBER SAFETY QUIZ
// =====================================

const questions = [
  {
    question: "What is phishing?",
    answers: [
      "A type of computer hardware",
      "A trick used to steal sensitive information",
      "A programming language",
      "A computer game"
    ],
    correct: 1,
    explanation: "Correct! Phishing tricks users into sharing sensitive information."
  },
  {
    question: "Should you share your OTP with an unknown person?",
    answers: [
      "Yes, if they ask politely",
      "Only on weekends",
      "Never share your OTP",
      "Yes, if they claim to be support"
    ],
    correct: 2,
    explanation: "Correct! Never share OTPs with anyone."
  },
  {
    question: "What should you do with a suspicious link?",
    answers: [
      "Click it immediately",
      "Forward it to friends",
      "Enter your password",
      "Avoid clicking and verify the source"
    ],
    correct: 3,
    explanation: "Correct! Verify unexpected links before opening them."
  },
  {
    question: "What does HTTPS indicate?",
    answers: [
      "An encrypted connection",
      "A guaranteed safe website",
      "A website without advertisements",
      "A virus-free computer"
    ],
    correct: 0,
    explanation: "Correct! HTTPS encrypts the connection, but does not guarantee that a site is trustworthy."
  },
  {
    question: "Which is a strong online safety practice?",
    answers: [
      "Using the same password everywhere",
      "Sharing passwords with friends",
      "Enabling two-factor authentication",
      "Clicking every email link"
    ],
    correct: 2,
    explanation: "Correct! Two-factor authentication adds another layer of account protection."
  }
];

let currentQuestion = 0;
let score = 0;
let answered = false;

const questionElement = document.getElementById("question");
const answersElement = document.getElementById("answers");
const questionCount = document.getElementById("questionCount");
const quizScore = document.getElementById("quizScore");
const feedback = document.getElementById("quizFeedback");
const nextBtn = document.getElementById("nextBtn");
const restartBtn = document.getElementById("restartBtn");
const progressBar = document.getElementById("progressBar");

function showQuestion() {
  answered = false;

  const q = questions[currentQuestion];

  questionCount.textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;

  quizScore.textContent = `Score: ${score}`;

  progressBar.style.width =
    `${((currentQuestion + 1) / questions.length) * 100}%`;

  questionElement.textContent = q.question;
  answersElement.innerHTML = "";
  feedback.textContent = "";

  nextBtn.classList.add("hidden");
  restartBtn.classList.add("hidden");

  q.answers.forEach((answer, index) => {
    const button = document.createElement("button");

    button.className = "answer-btn";
    button.textContent = answer;

    button.addEventListener("click", () => checkAnswer(index));

    answersElement.appendChild(button);
  });
}

function checkAnswer(selected) {
  if (answered) return;

  answered = true;

  const q = questions[currentQuestion];
  const buttons = answersElement.querySelectorAll("button");

  buttons.forEach((button, index) => {
    button.disabled = true;

    if (index === q.correct) {
      button.classList.add("correct");
    }

    if (index === selected && selected !== q.correct) {
      button.classList.add("wrong");
    }
  });

  if (selected === q.correct) {
    score++;
    feedback.textContent = "✓ " + q.explanation;
  } else {
    feedback.textContent = "✗ Incorrect. " + q.explanation;
  }

  quizScore.textContent = `Score: ${score}`;

  if (currentQuestion < questions.length - 1) {
    nextBtn.classList.remove("hidden");
  } else {
    feedback.textContent +=
      ` Final Score: ${score}/${questions.length}.`;

    questionElement.textContent = "Quiz Completed! 🎉";
    questionCount.textContent = "All questions completed";

    restartBtn.classList.remove("hidden");
  }
}

nextBtn.addEventListener("click", () => {
  currentQuestion++;
  showQuestion();
});

restartBtn.addEventListener("click", () => {
  currentQuestion = 0;
  score = 0;
  showQuestion();
});

showQuestion();