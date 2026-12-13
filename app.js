// Habitly — Week 4: polish, dark mode and launch
//
// Weeks 1–3 built the app: layout and habit cards, add / complete /
// delete with localStorage, a daily quote, streaks, a weekly chart,
// filters and summary stats. Week 4 adds dark mode (remembered), smooth
// animations with reduced-motion support, and mobile / accessibility
// polish — without changing how any Week 1–3 feature works.

// ---------- Helpers ----------

// YYYY-MM-DD in local time (not UTC — toISOString() is wrong before 5:30 AM in India).
// Brief helper: getDateString(daysAgo) — the streak and the chart both use it.
function getDateString(daysAgo) {
  var d = new Date();
  d.setDate(d.getDate() - (daysAgo || 0));
  return d.toLocaleDateString("en-CA");
}

function todayStr(offsetDays) {
  return getDateString(-(offsetDays || 0));
}

// Last n date strings, oldest first, ending today.
function lastNDays(n) {
  var days = [];
  for (var i = n - 1; i >= 0; i--) days.push(todayStr(-i));
  return days;
}

// Current streak: consecutive completed days ending today (or yesterday,
// so a habit done yesterday still shows its streak this morning).
// A missed day resets it to 0. Named calculateStreak per the Week 3 brief.
function calculateStreak(completedDates) {
  var set = {};
  completedDates.forEach(function (d) { set[d] = true; });
  var streak = 0;
  var cursor = todayStr();
  if (!set[cursor]) cursor = todayStr(-1);
  while (set[cursor]) {
    streak++;
    var parts = cursor.split("-").map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
    d.setDate(d.getDate() - 1);
    cursor = d.toLocaleDateString("en-CA");
  }
  return streak;
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// True when the user prefers reduced motion — animations are then skipped
// in JS (the CSS media query handles the rest).
var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Dark mode (Week 4) ----------
// The choice is saved in localStorage ("habitly-theme"). With no saved
// choice the system preference wins. A tiny script in <head> applies the
// same logic before first paint so the page never flashes the wrong
// theme; this code only keeps the toggle button in sync and handles clicks.
var THEME_KEY = "habitly-theme";

function getPreferredTheme() {
  try {
    var saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch (e) { /* storage unavailable — fall through to system preference */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  var btn = document.getElementById("theme-toggle");
  if (!btn) return;
  var isDark = theme === "dark";
  btn.setAttribute("aria-pressed", isDark ? "true" : "false");
  btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  btn.textContent = isDark ? "☀️" : "🌙";
}

var themeBtn = document.getElementById("theme-toggle");
if (themeBtn) {
  themeBtn.addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* keep the theme for this visit only */ }
    applyTheme(next);
  });
}

applyTheme(getPreferredTheme());

// ---------- Seed data ----------

// Same 5 habits as Week 1. completedDates mirror the Week 1 demo:
// streaks of 12 / 9 / 12 / 7 / 5 days, with 4 of 5 done today.
function defaultHabits() {
  return [
    { id: "morning-run", name: "Morning run", emoji: "🏃", desc: "30 minutes, every morning before breakfast.", completedDates: lastNDays(12) },
    { id: "read-pages", name: "Read 20 pages", emoji: "📖", desc: "Read a little every night before sleeping.", completedDates: lastNDays(9) },
    { id: "drink-water", name: "Drink 8 glasses of water", emoji: "💧", desc: "Stay hydrated through the day.", completedDates: lastNDays(12) },
    { id: "code-hour", name: "Code for 1 hour", emoji: "💻", desc: "Build something small every single day.", completedDates: lastNDays(7) },
    { id: "sleep-early", name: "Sleep by 11 pm", emoji: "🌙", desc: "Wind down early for a fresh morning.", completedDates: lastNDays(6).slice(0, 5) }
  ];
}

// ---------- Storage (localStorage, guarded) ----------

var STORAGE_KEY = "habitly-habits-v1";

var habits = loadHabits();

function loadHabits() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultHabits();
    var parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaultHabits();
    return parsed.filter(function (h) {
      return h && typeof h.name === "string" && Array.isArray(h.completedDates);
    });
  } catch (e) {
    return defaultHabits();
  }
}

function saveHabits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch (e) {
    // Storage full or unavailable — the page still works for this visit.
  }
}

// ---------- Render ----------

var listEl = document.getElementById("progress");
var countEl = document.getElementById("habits-count");

// Id of the habit that was just added, so only its card animates in
// (Week 4). Reset at the end of every renderHabits() call.
var newHabitId = null;

function createHabitCard(habit) {
  var today = todayStr();
  var doneToday = habit.completedDates.indexOf(today) !== -1;
  var streak = calculateStreak(habit.completedDates);
  var last7 = habit.completedDates.filter(function (d) {
    return d >= todayStr(-6);
  }).length;
  var pct = Math.round((last7 / 7) * 100);
  return (
    '<article class="habit' + (habit.id === newHabitId ? " habit-new" : "") + '">' +
    '<div class="habit-top">' +
    '<div class="icon" aria-hidden="true">' + escapeHtml(habit.emoji || "✅") + "</div>" +
    '<span class="streak">🔥 ' + streak + "-day streak</span>" +
    "</div>" +
    "<h3>" + escapeHtml(habit.name) + "</h3>" +
    "<p>" + escapeHtml(habit.desc || "") + "</p>" +
    '<div class="progress-meta"><span>Last 7 days</span><span class="pct">' + pct + "%</span></div>" +
    '<div class="bar" role="img" aria-label="' + escapeHtml(habit.name) + " progress: " + pct + ' percent"><div style="width:' + pct + '%"></div></div>' +
    '<div class="habit-actions">' +
    '<button class="complete-btn' + (doneToday ? " done" : "") + '" data-action="toggle" data-id="' + habit.id + '">' +
    (doneToday ? "✓ Done today" : "Mark done") +
    "</button>" +
    '<button class="delete-btn" data-action="delete" data-id="' + habit.id + '" aria-label="Delete ' + escapeHtml(habit.name) + '">🗑️</button>' +
    "</div>" +
    "</article>"
  );
}

// ---------- Filters (Week 3) ----------

// "all" | "done" | "pending". Kept in one variable so the selected filter
// stays applied after add, complete or delete — every action re-renders
// through renderHabits(), which reads this value.
var currentFilter = "all";

function visibleHabits() {
  var today = todayStr();
  if (currentFilter === "done") {
    return habits.filter(function (h) { return h.completedDates.indexOf(today) !== -1; });
  }
  if (currentFilter === "pending") {
    return habits.filter(function (h) { return h.completedDates.indexOf(today) === -1; });
  }
  return habits;
}

function renderFilters() {
  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    var active = btn.getAttribute("data-filter") === currentFilter;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

document.getElementById("filters").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  currentFilter = btn.getAttribute("data-filter");
  renderHabits();
});

// ---------- Weekly chart (Week 3) ----------

// One bar per day for the last 7 days: % of habits completed that day.
// Plain CSS bars, no chart library. Today is highlighted.
// With no habits every bar is 0% — never divide by zero.
function renderChart() {
  var chartEl = document.getElementById("weekly-chart");
  var days = lastNDays(7);
  var today = todayStr();
  chartEl.innerHTML = days.map(function (dateStr) {
    var done = habits.filter(function (h) {
      return h.completedDates.indexOf(dateStr) !== -1;
    }).length;
    var pct = habits.length ? Math.round((done / habits.length) * 100) : 0;
    var parts = dateStr.split("-").map(Number);
    var dayName = new Date(parts[0], parts[1] - 1, parts[2])
      .toLocaleDateString("en-US", { weekday: "short" });
    var isToday = dateStr === today;
    return (
      '<div class="chart-col' + (isToday ? " today" : "") + '">' +
      '<div class="chart-value">' + pct + "%</div>" +
      '<div class="chart-track"><div class="chart-bar" style="height:' + pct + '%"></div></div>' +
      '<div class="chart-label">' + dayName + (isToday ? " •" : "") + "</div>" +
      "</div>"
    );
  }).join("");
}

function renderHabits() {
  renderFilters();
  renderChart();
  var shown = visibleHabits();
  if (habits.length === 0) {
    listEl.innerHTML =
      '<div class="empty-state"><strong>No habits yet 🌱</strong>' +
      "Add your first habit above and start your streak today.</div>";
  } else if (shown.length === 0) {
    listEl.innerHTML =
      '<div class="empty-state"><strong>Nothing here yet</strong>' +
      (currentFilter === "done"
        ? "No habit is done today — mark one done to see it here."
        : "All habits are done today 🎉 — switch to All or Done today to see them.") +
      "</div>";
  } else {
    listEl.innerHTML = shown.map(createHabitCard).join("");
  }
  countEl.textContent = habits.length + (habits.length === 1 ? " habit" : " habits") + " · updated today";
  newHabitId = null;
  renderStats();
}

function renderStats() {
  var today = todayStr();
  var doneToday = habits.filter(function (h) {
    return h.completedDates.indexOf(today) !== -1;
  }).length;
  var bestStreak = habits.reduce(function (max, h) {
    return Math.max(max, calculateStreak(h.completedDates));
  }, 0);
  var weekDone = habits.reduce(function (sum, h) {
    return sum + h.completedDates.filter(function (d) { return d >= todayStr(-6); }).length;
  }, 0);
  var weekTotal = habits.length * 7;
  var weekPct = weekTotal ? Math.round((weekDone / weekTotal) * 100) : 0;
  document.getElementById("stat-active").textContent = habits.length;
  document.getElementById("stat-streak").innerHTML = bestStreak + ' <span class="unit">day</span>';
  document.getElementById("stat-done").textContent = doneToday + " / " + habits.length;
  document.getElementById("stat-week").innerHTML = weekPct + '<span class="unit">%</span>';
}

// ---------- Add / complete / delete ----------

var form = document.getElementById("add-form");
var nameInput = document.getElementById("habit-name");
var messageEl = document.getElementById("form-message");
var selectedEmoji = "🏃";

document.getElementById("emoji-picker").addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-emoji]");
  if (!btn) return;
  selectedEmoji = btn.getAttribute("data-emoji");
  document.querySelectorAll("#emoji-picker button").forEach(function (b) {
    var selected = b === btn;
    b.classList.toggle("selected", selected);
    b.setAttribute("aria-pressed", selected ? "true" : "false");
  });
});

form.addEventListener("submit", function (e) {
  e.preventDefault();
  var name = nameInput.value.trim();
  if (!name) {
    messageEl.textContent = "Please type a habit name first.";
    nameInput.focus();
    return;
  }
  var duplicate = habits.some(function (h) {
    return h.name.toLowerCase() === name.toLowerCase();
  });
  if (duplicate) {
    messageEl.textContent = "“" + name + "” is already on your list.";
    nameInput.focus();
    return;
  }
  var newId = "habit-" + Date.now();
  habits.push({
    id: newId,
    name: name,
    emoji: selectedEmoji,
    desc: "",
    completedDates: []
  });
  newHabitId = newId;
  saveHabits();
  renderHabits();
  messageEl.textContent = "";
  nameInput.value = "";
  nameInput.focus();
});

function removeHabit(id) {
  habits = habits.filter(function (h) { return h.id !== id; });
  saveHabits();
  renderHabits();
}

// One listener for every card button (event delegation).
listEl.addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-action]");
  if (!btn) return;
  var id = btn.getAttribute("data-id");
  var habit = habits.find(function (h) { return h.id === id; });
  if (!habit) return;

  if (btn.getAttribute("data-action") === "toggle") {
    var today = todayStr();
    var i = habit.completedDates.indexOf(today);
    if (i === -1) habit.completedDates.push(today);
    else habit.completedDates.splice(i, 1);
    saveHabits();
    renderHabits();
  } else if (btn.getAttribute("data-action") === "delete") {
    if (!window.confirm('Delete "' + habit.name + '"?')) return;
    var card = btn.closest(".habit");
    // Week 4: slide the card out first, then remove it. With reduced
    // motion (or no card element) remove it straight away.
    if (!card || reduceMotion || card.classList.contains("habit-leaving")) {
      removeHabit(id);
    } else {
      card.classList.add("habit-leaving");
      setTimeout(function () { removeHabit(id); }, 220);
    }
  }
});

// ---------- Daily quote ----------

var FALLBACK_QUOTES = [
  { quote: "Small deeds done are better than great deeds planned.", author: "Peter Marshall" },
  { quote: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Will Durant" },
  { quote: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { quote: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { quote: "First we make our habits, and then our habits make us.", author: "John Dryden" }
];

async function loadQuote() {
  var textEl = document.getElementById("quote-text");
  var authorEl = document.getElementById("quote-author");
  try {
    var res = await fetch("https://dummyjson.com/quotes/random");
    if (!res.ok) throw new Error("Quote request failed");
    var data = await res.json();
    textEl.textContent = "“" + data.quote + "”";
    authorEl.textContent = "— " + data.author;
  } catch (err) {
    var fallback = FALLBACK_QUOTES[new Date().getDate() % FALLBACK_QUOTES.length];
    textEl.textContent = "“" + fallback.quote + "”";
    authorEl.textContent = "— " + fallback.author;
  }
}

// ---------- Start ----------

renderHabits();
loadQuote();
