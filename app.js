/*
Student Names: Kumisbek Zhannur, Tussip Adilya
Student IDs: 240116047, 240116070
Course: PED 379 — Web Programming
Section: 04-P
Assignment: Midterm 2 Project
*/

"use strict";

/* Constants and storage */
const STORAGE_KEY = "sdu_exams";
const TRIVIA_URL = "https://opentdb.com/api.php";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const $ = (id) => document.getElementById(id);

// Demo data so the app looks like the design on first launch.
const DEFAULT_EXAMS = [
  { id: 1, subject: "Web programming", date: "2026-12-03", hours: 4, progress: 85, best: 9, bestTotal: 10 },
  { id: 2, subject: "Computer Networks", date: "2026-12-12", hours: 3, progress: 60, best: 8, bestTotal: 10 },
  { id: 3, subject: "Theory of Computation", date: "2026-12-21", hours: 2, progress: 20, best: null, bestTotal: null }
];

function loadExams() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_EXAMS.map((e) => ({ ...e }));
  } catch (error) {
    return DEFAULT_EXAMS.map((e) => ({ ...e }));
  }
}
let exams = loadExams();
function saveExams() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(exams)); } catch (error) { /* storage unavailable */ }
}

/* =====================================================
   Date helpers
   ===================================================== */
function today() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}
function daysLeft(iso) {
  return Math.round((parseISO(iso) - today()) / 86400000);
}
function formatDate(iso) {
  const d = parseISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
function formatISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function plural(n, word) { return `${n} ${word}${n === 1 ? "" : "s"}`; }
// A quiz can have 1–20 questions, so a best score is stored as score + total.
// Older saved exams have no bestTotal; those quizzes always had 10 questions.
function bestText(exam) { return `${exam.best}/${exam.bestTotal || 10}`; }
function bestRatio(exam) { return exam.best / (exam.bestTotal || 10); }
function sameSubject(a, b) { return a.trim().toLowerCase() === b.trim().toLowerCase(); }

/* =====================================================
   Routing (one page, four views)
   ===================================================== */
const ROUTES = ["home", "planner", "exams", "practice"];
function route() {
  const name = ROUTES.includes(location.hash.slice(1)) ? location.hash.slice(1) : "home";
  ROUTES.forEach((r) => { $("view-" + r).hidden = r !== name; });
  document.querySelectorAll("[data-route]").forEach((link) => {
    if (link.dataset.route === name) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (name === "home") renderHome();
  if (name === "exams") renderExams();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", route);

/* =====================================================
   Home
   ===================================================== */
function nextExam() {
  const upcoming = exams.filter((e) => daysLeft(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date));
  return upcoming[0] || null;
}
function renderHome() {
  $("stat-count").textContent = exams.length;
  const next = nextExam();
  $("stat-days").textContent = next ? plural(daysLeft(next.date), "day") : "–";
  $("stat-days-label").textContent = next ? "to " + next.subject : "to next exam";
  const scored = exams.filter((e) => typeof e.best === "number");
  const best = scored.length ? scored.reduce((a, b) => (bestRatio(b) > bestRatio(a) ? b : a)) : null;
  $("stat-best").textContent = best === null ? "–" : bestText(best);
}

/* =====================================================
   Planner form (custom validation)
   ===================================================== */
const form = $("exam-form");
function setError(fieldId, message) {
  $(fieldId + "-error").textContent = message;
  const input = fieldId === "date" ? $("exam-date") : $(fieldId);
  input.classList.toggle("invalid", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
}
// Accepts dd.mm.yyyy and returns an ISO string, or null when the date does not exist.
function parseDateInput(text) {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const [, dd, mm, yyyy] = match.map(Number);
  const d = new Date(yyyy, mm - 1, dd);
  if (d.getFullYear() !== yyyy || d.getMonth() !== mm - 1 || d.getDate() !== dd) return null;
  return `${yyyy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
}
function validateForm() {
  let valid = true;
  const subject = $("subject").value;
  const dateText = $("exam-date").value;
  const hours = Number($("hours").value);

  if (!subject) { setError("subject", "Please choose a subject."); valid = false; } else setError("subject", "");

  const iso = parseDateInput(dateText);
  if (!dateText.trim()) { setError("date", "Exam date is required."); valid = false; }
  else if (!iso) { setError("date", "Use the format dd.mm.yyyy with a real date."); valid = false; }
  else if (parseISO(iso) < today()) { setError("date", "Exam date cannot be in the past."); valid = false; }
  else setError("date", "");

  if ($("hours").value === "" || !Number.isInteger(hours) || hours < 1 || hours > 12) {
    setError("hours", "Hours must be a whole number from 1 to 12."); valid = false;
  } else setError("hours", "");

  return valid ? { subject, iso, hours } : null;
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  $("form-success").hidden = true;
  const data = validateForm();
  if (!data) return; // invalid data is never processed
  exams.push({ id: Date.now(), subject: data.subject, date: data.iso, hours: data.hours, progress: 0, best: null });
  exams.sort((a, b) => a.date.localeCompare(b.date));
  saveExams();
  $("form-success-text").textContent = `${data.subject} exam added — ${plural(daysLeft(data.iso), "day")} left.`;
  $("form-success").hidden = false;
});
$("clear-btn").addEventListener("click", () => {
  form.reset();
  ["subject", "date", "hours"].forEach((f) => setError(f, ""));
  $("form-success").hidden = true;
});
$("date-btn").addEventListener("click", () => {
  const picker = $("date-picker");
  try {
    if (typeof picker.showPicker === "function") picker.showPicker();
    else $("exam-date").focus(); // older browsers: type the date by hand
  } catch (error) {
    $("exam-date").focus();
  }
});
$("date-picker").addEventListener("change", (event) => {
  const value = event.target.value; // yyyy-mm-dd
  if (value) $("exam-date").value = value.split("-").reverse().join(".");
});

/* =====================================================
   My exams
   ===================================================== */
function statusOf(left) {
  if (left <= 3) return { text: "Soon", cls: "soon" };
  if (left <= 14) return { text: "In progress", cls: "progress" };
  return { text: "Planned", cls: "" };
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
let examsRenderId = 0;
async function loadExamHolidays(exam, startDate, elements, renderId) {
  try {
    const response = await fetch(`/api/holidays?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(exam.date)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Request failed with status ${response.status}.`);
    if (!Array.isArray(data)) throw new Error("The holidays service returned invalid data.");
    if (renderId !== examsRenderId) return;

    const holidays = data.filter((holiday) =>
      typeof holiday?.date === "string" &&
      holiday.date >= startDate &&
      holiday.date < exam.date &&
      typeof holiday.name === "string"
    );
    const studyDays = Math.max(0, daysLeft(exam.date) - holidays.length);
    elements.summary.textContent = `Study days: ${studyDays} · Total study hours: ${studyDays * exam.hours} h`;
    elements.summary.hidden = false;
    elements.holidays.replaceChildren();

    if (holidays.length) {
      holidays.forEach((holiday) => {
        elements.holidays.append(el("li", "holiday-item", `${formatDate(holiday.date)} — ${holiday.name} · Day off`));
      });
      elements.holidays.hidden = false;
      elements.status.textContent = "";
    } else {
      elements.holidays.hidden = true;
      elements.status.textContent = "No holidays in this study period.";
    }
  } catch (error) {
    if (renderId !== examsRenderId) return;
    elements.summary.hidden = true;
    elements.holidays.hidden = true;
    elements.status.classList.add("error");
    elements.status.textContent = `Could not load holidays: ${error.message}`;
  }
}
function renderExams() {
  const renderId = ++examsRenderId;
  const startDate = formatISODate(today());
  const list = $("exam-list");
  list.replaceChildren();
  const next = nextExam();
  $("exams-sub").textContent = exams.length
    ? `${exams.length} exams planned` + (next ? ` · next one in ${plural(daysLeft(next.date), "day")}` : "")
    : "No exams planned";
  $("exam-empty").hidden = exams.length > 0;

  exams.forEach((exam) => {
    const left = daysLeft(exam.date);
    const status = statusOf(left);
    const card = el("article", "card exam-card" + (status.cls === "soon" ? " soon" : ""));

    const top = el("div", "exam-top");
    top.append(el("h2", "", exam.subject), el("span", "badge " + status.cls, status.text));

    const info = el("p", "exam-info", `${formatDate(exam.date)} · ${exam.hours} h/day`);
    const days = el("p", "days-left" + (status.cls === "soon" ? " soon" : ""), left < 0 ? "Exam passed" : `${plural(left, "day")} left`);

    const studyDetails = el("div", "study-details");
    const studySummary = el("p", "study-summary");
    studySummary.hidden = true;
    const holidayStatus = el("p", "holiday-status", left >= 0 ? "Loading holidays…" : "");
    holidayStatus.setAttribute("role", "status");
    holidayStatus.setAttribute("aria-live", "polite");
    const holidayList = el("ul", "holiday-list");
    holidayList.hidden = true;
    studyDetails.append(studySummary, holidayStatus, holidayList);

    const line = el("div", "progress-line");
    const bar = el("div", "bar");
    const fill = el("div", "bar-fill");
    fill.style.width = exam.progress + "%";
    bar.append(fill);
    line.append(bar, el("span", "", exam.progress + "%"));

    const best = el("p", "best", typeof exam.best === "number" ? `Best score: ${bestText(exam)}` : "No quizzes yet");

    const actions = el("div", "exam-actions");
    const practice = el("button", "btn btn-lime", "Practice");
    practice.type = "button";
    practice.addEventListener("click", () => {
      $("quiz-subject").value = [...$("quiz-subject").options].some((o) => sameSubject(o.value, exam.subject)) ? [...$("quiz-subject").options].find((o) => sameSubject(o.value, exam.subject)).value : $("quiz-subject").value;
      location.hash = "#practice";
    });
    const del = el("button", "btn btn-outline", "Delete");
    del.type = "button";
    del.addEventListener("click", () => {
      exams = exams.filter((e) => e.id !== exam.id);
      saveExams();
      renderExams();
    });
    actions.append(practice, del);

    card.append(top, info, days);
    if (left >= 0) card.append(studyDetails);
    card.append(line, best, actions);
    list.append(card);
    if (left >= 0) {
      loadExamHolidays(exam, startDate, {
        summary: studySummary,
        status: holidayStatus,
        holidays: holidayList
      }, renderId);
    }
  });
}

/* =====================================================
   Practice quiz (Open Trivia DB REST API)
   ===================================================== */
const quiz = { questions: [], index: 0, score: 0, answered: false, seconds: 0, timer: null, mistakes: [], subject: "", difficulty: "" };

(function fillCountSelect() {
  for (let i = 1; i <= 20; i++) {
    const option = document.createElement("option");
    option.value = i;
    option.textContent = i;
    if (i === 10) option.selected = true;
    $("quiz-count").append(option);
  }
})();

function decodeHTML(text) {
  return new DOMParser().parseFromString(text, "text/html").documentElement.textContent;
}
function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
function showStatus(message, isError) {
  $("quiz-active").hidden = true;
  const status = $("quiz-status");
  status.hidden = false;
  status.textContent = message;
  status.classList.toggle("error", Boolean(isError));
}
function formatTime(total) {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
function stopTimer() { clearInterval(quiz.timer); quiz.timer = null; }

async function fetchQuestions(amount, difficulty) {
  const url = `${TRIVIA_URL}?amount=${amount}&category=18&difficulty=${difficulty}&type=multiple`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Server answered with status ${response.status}`);
  const data = await response.json();
  if (data.response_code === 5) throw new Error("Too many requests. Wait a few seconds and try again.");
  if (data.response_code !== 0 || !data.results.length) return [];
  return data.results.map((item) => {
    const correct = decodeHTML(item.correct_answer);
    return {
      category: "Computer Science",
      question: decodeHTML(item.question),
      correct,
      options: shuffle([correct, ...item.incorrect_answers.map(decodeHTML)])
    };
  });
}

$("quiz-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  stopTimer();
  $("finish-card").hidden = true;
  Object.assign(quiz, {
    index: 0, score: 0, answered: false, seconds: 0, mistakes: [],
    subject: $("quiz-subject").value, difficulty: $("quiz-difficulty").value
  });
  clearMistake();
  const amount = Math.min(20, Math.max(1, Number($("quiz-count").value) || 10));
  showStatus("Loading questions…", false); // loading state
  try {
    quiz.questions = await fetchQuestions(amount, quiz.difficulty);
    if (!quiz.questions.length) { showStatus("No questions found for these settings. Try another difficulty or fewer questions.", false); return; } // empty state
    quiz.timer = setInterval(() => { quiz.seconds++; $("quiz-timer").textContent = formatTime(quiz.seconds); }, 1000);
    showQuestion();
  } catch (error) { // error state
    showStatus(`Could not load questions: ${error.message}. Check your connection and press Start quiz again.`, true);
  }
});

function showQuestion() {
  const q = quiz.questions[quiz.index];
  const total = quiz.questions.length;
  clearMistake();
  quiz.answered = false;
  $("quiz-status").hidden = true;
  $("quiz-active").hidden = false;
  $("quiz-meta-text").textContent = `${q.category} - ${quiz.difficulty[0].toUpperCase() + quiz.difficulty.slice(1)} - ${quiz.index + 1} / ${total}`;
  $("quiz-percent").textContent = Math.round(((quiz.index + 1) / total) * 100) + "%";
  $("quiz-bar").style.width = ((quiz.index + 1) / total) * 100 + "%";
  $("quiz-question").textContent = q.question;
  $("quiz-score").textContent = quiz.score;
  $("quiz-timer").textContent = formatTime(quiz.seconds);
  $("next-btn").disabled = true;
  $("next-btn").textContent = quiz.index === total - 1 ? "Finish quiz" : "Next question";

  const box = $("quiz-options");
  box.replaceChildren();
  q.options.forEach((text, i) => {
    const button = el("button", "option");
    button.type = "button";
    button.append(el("span", "letter", "ABCD"[i]), el("span", "opt-text", text), el("span", "mark"));
    button.addEventListener("click", () => answer(button, text));
    box.append(button);
  });
}

const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CROSS_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

function answer(button, chosen) {
  if (quiz.answered) return;
  quiz.answered = true;
  const q = quiz.questions[quiz.index];
  [...$("quiz-options").children].forEach((b) => {
    b.disabled = true;
    if (b.querySelector(".opt-text").textContent === q.correct) { b.classList.add("correct"); b.querySelector(".mark").innerHTML = CHECK_SVG; }
  });
  if (chosen === q.correct) {
    quiz.score++;
    $("quiz-score").textContent = quiz.score;
  } else {
    button.classList.add("wrong");
    button.querySelector(".mark").innerHTML = CROSS_SVG;
    const mistake = { number: quiz.index + 1, question: q.question, chosen, correct: q.correct };
    quiz.mistakes.push(mistake);
    showMistake(mistake);
  }
  $("next-btn").disabled = false;
}
$("next-btn").addEventListener("click", () => {
  if (quiz.index < quiz.questions.length - 1) { quiz.index++; showQuestion(); }
  else finishQuiz();
});

function finishQuiz() {
  stopTimer();
  const total = quiz.questions.length;
  const exam = exams.find((e) => sameSubject(e.subject, quiz.subject));
  let isBest = false;
  if (exam) {
    // Compare percentages, because quizzes can have a different number of questions.
    isBest = typeof exam.best !== "number" || quiz.score / total > bestRatio(exam);
    if (isBest) { exam.best = quiz.score; exam.bestTotal = total; }
    exam.progress = Math.max(exam.progress, Math.round((quiz.score / total) * 100));
    saveExams();
  } else {
    isBest = false;
  }
  $("quiz-active").hidden = true;
  showStatus(`Finished in ${formatTime(quiz.seconds)}.`, false);
  $("finish-score").textContent = `${quiz.score}/${total}`;
  $("finish-best").textContent = isBest ? "— New best score!" : "";
  $("finish-card").hidden = false;
}
$("again-btn").addEventListener("click", () => $("quiz-form").requestSubmit());

/* =====================================================
   Gemini: explain a mistake
   ===================================================== */
let currentMistake = null;
let explanationRequestId = 0;

function showMistake(mistake) {
  currentMistake = mistake;
  $("ai-empty").hidden = true;
  $("ai-content").hidden = false;
  $("mistake-q").textContent = `Q${mistake.number}: ${mistake.question}`;
  $("mistake-a").textContent = `Your answer: ${mistake.chosen} · Correct: ${mistake.correct}`;
  $("ai-text").textContent = "Ask Gemini a question about this mistake.";
  $("ai-state").textContent = "AI can make mistakes";
}

function clearMistake() {
  explanationRequestId++;
  currentMistake = null;
  $("ai-empty").hidden = false;
  $("ai-content").hidden = true;
  $("mistake-q").textContent = "";
  $("mistake-a").textContent = "";
  $("ai-text").textContent = "";
  $("ai-state").textContent = "AI can make mistakes";
  $("ask-input").value = "";
  $("ask-error").textContent = "";
  $("ask-input").classList.remove("invalid");
  $("ask-input").disabled = false;
  $("ask-btn").disabled = false;
}

async function askGemini(studentQuestion) {
  if (!currentMistake || $("ask-btn").disabled) return;
  const mistake = currentMistake;
  const requestId = ++explanationRequestId;
  const button = $("ask-btn");
  const input = $("ask-input");
  button.disabled = true;
  input.disabled = true;
  $("ai-text").textContent = "";
  $("ai-state").textContent = "Gemini is thinking…";
  try {
    const response = await fetch("/api/explain-mistake", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: mistake.question,
        selectedAnswer: mistake.chosen,
        correctAnswer: mistake.correct,
        studentQuestion
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || `Request failed with status ${response.status}.`);
    if (typeof data.explanation !== "string" || !data.explanation.trim()) {
      throw new Error("Gemini returned an empty explanation. Try again.");
    }
    if (requestId !== explanationRequestId || currentMistake !== mistake) return;
    $("ai-text").textContent = data.explanation;
  } catch (error) {
    if (requestId !== explanationRequestId || currentMistake !== mistake) return;
    $("ai-text").textContent = `Could not explain this mistake: ${error.message}`;
  } finally {
    if (requestId === explanationRequestId && currentMistake === mistake) {
      button.disabled = false;
      input.disabled = false;
      $("ai-state").textContent = "AI can make mistakes";
    }
  }
}
$("ask-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const studentQuestion = $("ask-input").value.trim();
  const message = !studentQuestion ? "Type your question for Gemini first." : "";
  $("ask-error").textContent = message;
  $("ask-input").classList.toggle("invalid", Boolean(message));
  if (message || !currentMistake) return;
  askGemini(studentQuestion);
});
$("ask-input").addEventListener("input", () => {
  $("ask-error").textContent = "";
  $("ask-input").classList.remove("invalid");
});

/* =====================================================
   Start
   ===================================================== */
route();
