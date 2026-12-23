const STORAGE_KEY = "ai-study-assistant-v1";

const STOP = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "can", "could", "did",
  "do", "does", "for", "from", "had", "has", "have", "how", "if", "in", "into", "is",
  "it", "its", "more", "most", "not", "of", "on", "or", "our", "out", "should", "so",
  "some", "than", "that", "the", "their", "them", "then", "there", "these", "they",
  "this", "those", "through", "to", "up", "was", "we", "were", "what", "when", "where",
  "which", "who", "why", "will", "with", "you", "your", "explain", "simply", "simple",
  "teach", "topic", "give", "example", "compare", "idea", "ideas", "memory", "trick",
  "exam", "prep", "revision", "easy", "remember", "highlight", "common", "confusion",
  "using", "point", "tell", "avoid", "mixing", "make", "quiz", "question", "words"
]);

const PROMPTS = [
  { title: "Explain simply", text: "Explain this topic in simple words and then give me one real-life example." },
  { title: "Memory trick", text: "Teach me this topic using a memory trick and point out one common mistake." },
  { title: "Compare ideas", text: "Compare these two concepts and tell me how to avoid mixing them up." },
  { title: "Exam prep", text: "Turn this topic into a last-minute revision sheet for an exam tomorrow." }
];

const GUIDES = {
  math: { lens: "look for the rule connecting the quantities", analogy: "Treat it like a machine: numbers go in, a rule acts, and a result comes out.", move: "Solve one worked example, hide it, then redo it from memory.", pitfall: "Students often remember the formula but miss what each part is doing." },
  science: { lens: "track the process, the inputs, and the outputs", analogy: "Think of it like a chain reaction where each step triggers the next.", move: "Redraw the process as arrows without looking at the notes.", pitfall: "Students often mix up the order of steps or the role of each part." },
  programming: { lens: "focus on how information moves from line to line", analogy: "Treat the code like a recipe where each instruction changes what happens next.", move: "Predict the output before you run a tiny example.", pitfall: "Students often remember syntax but not the flow of logic." },
  history: { lens: "link cause, event, and consequence", analogy: "Think of it like dominoes: one event pushes the next.", move: "Build a three-step timeline: before, during, after.", pitfall: "Students often memorize dates without attaching meaning to them." },
  literature: { lens: "connect theme, evidence, and effect", analogy: "Treat each quote like a spotlight on a larger idea.", move: "Match one quote, one theme, and one interpretation.", pitfall: "Students often retell the plot instead of analyzing it." },
  general: { lens: "identify the big idea, why it matters, and how it appears in practice", analogy: "Zoom out to the big picture first, then zoom in on one example.", move: "Explain it out loud in two sentences and test yourself once.", pitfall: "Students often recognize words from notes but cannot explain them back." }
};

const DEMO_NOTES = `Photosynthesis is the process by which green plants, algae, and some bacteria convert light energy into chemical energy. It mainly happens in the chloroplasts, especially in the leaves. During the light-dependent reactions, chlorophyll absorbs sunlight and helps produce ATP and NADPH. In the Calvin cycle, carbon dioxide is used to build glucose. Plants use glucose as stored energy, and oxygen is released as a by-product. The process is important because it supports food chains and helps maintain the balance of oxygen and carbon dioxide in the atmosphere.`;

const DEMO_TOPICS = [
  { unit: "Biology Unit 2", topic: "Cell membrane and transport", dueDate: daysFromToday(3), status: "In Progress", confidence: 2 },
  { unit: "Biology Unit 2", topic: "Photosynthesis", dueDate: daysFromToday(5), status: "Reviewing", confidence: 4 },
  { unit: "Biology Unit 3", topic: "Cellular respiration", dueDate: daysFromToday(7), status: "Not Started", confidence: 1 }
];

let state = loadState();
let el = {};
let recognition = null;
let listening = false;
let toastTimer = null;

document.addEventListener("DOMContentLoaded", init);

function init() {
  cache();
  bind();
  setupVoice();
  renderPrompts();
  renderAll();
}

function cache() {
  el = {
    askTutorBtn: id("askTutorBtn"),
    bulkSyllabusInput: id("bulkSyllabusInput"),
    chatFeed: id("chatFeed"),
    chatInput: id("chatInput"),
    clearChatBtn: id("clearChatBtn"),
    clearNotesBtn: id("clearNotesBtn"),
    completionRing: id("completionRing"),
    completionValue: id("completionValue"),
    confidenceInput: id("confidenceInput"),
    confidenceStat: id("confidenceStat"),
    confidenceValue: id("confidenceValue"),
    dailyPlanList: id("dailyPlanList"),
    focusOnTutorBtn: id("focusOnTutorBtn"),
    generateQuizBtn: id("generateQuizBtn"),
    importSyllabusBtn: id("importSyllabusBtn"),
    notesInput: id("notesInput"),
    notesSavedStat: id("notesSavedStat"),
    populateDemoBtn: id("populateDemoBtn"),
    promptChips: id("promptChips"),
    questionCountSelect: id("questionCountSelect"),
    quizDifficultySelect: id("quizDifficultySelect"),
    quizzesBuiltStat: id("quizzesBuiltStat"),
    quizOutput: id("quizOutput"),
    quizSourceInput: id("quizSourceInput"),
    recommendationList: id("recommendationList"),
    sendSummaryToTutorBtn: id("sendSummaryToTutorBtn"),
    speakLastBtn: id("speakLastBtn"),
    startVoiceBtn: id("startVoiceBtn"),
    statusInput: id("statusInput"),
    summarizeBtn: id("summarizeBtn"),
    summaryLengthSelect: id("summaryLengthSelect"),
    summaryOutput: id("summaryOutput"),
    syllabusForm: id("syllabusForm"),
    syllabusList: id("syllabusList"),
    toast: id("toast"),
    topicInput: id("topicInput"),
    topicsTrackedStat: id("topicsTrackedStat"),
    tutorModePill: id("tutorModePill"),
    unitInput: id("unitInput"),
    useLatestSummaryBtn: id("useLatestSummaryBtn"),
    useSummaryForQuizBtn: id("useSummaryForQuizBtn"),
    voiceStatus: id("voiceStatus")
  };
}

function bind() {
  el.askTutorBtn.addEventListener("click", askTutor);
  el.chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      askTutor();
    }
  });
  el.clearChatBtn.addEventListener("click", clearChat);
  el.summarizeBtn.addEventListener("click", summarizeNotes);
  el.sendSummaryToTutorBtn.addEventListener("click", activateLatestSummary);
  el.clearNotesBtn.addEventListener("click", () => { el.notesInput.value = ""; toast("Notes input cleared."); });
  el.generateQuizBtn.addEventListener("click", generateQuiz);
  el.useSummaryForQuizBtn.addEventListener("click", useSummaryForQuiz);
  el.useLatestSummaryBtn.addEventListener("click", activateLatestSummary);
  el.syllabusForm.addEventListener("submit", addTopic);
  el.importSyllabusBtn.addEventListener("click", importTopics);
  el.confidenceInput.addEventListener("input", () => { el.confidenceValue.textContent = el.confidenceInput.value; });
  el.focusOnTutorBtn.addEventListener("click", () => { id("tutorPanel").scrollIntoView({ behavior: "smooth" }); el.chatInput.focus(); });
  el.populateDemoBtn.addEventListener("click", loadDemo);
  el.startVoiceBtn.addEventListener("click", toggleVoice);
  el.speakLastBtn.addEventListener("click", speakLast);
  el.quizOutput.addEventListener("change", onQuizChange);
  el.quizOutput.addEventListener("click", onQuizClick);
  el.syllabusList.addEventListener("click", onTopicClick);
  el.syllabusList.addEventListener("input", onTopicInput);
  el.syllabusList.addEventListener("change", onTopicChange);
  el.recommendationList.addEventListener("click", onRecommendationClick);
}

function renderAll() {
  renderChat();
  renderSummary();
  renderQuiz();
  renderTopics();
  renderRecommendations();
  renderPlan();
  renderStats();
  renderTutorMode();
  saveState();
}

function renderPrompts() {
  el.promptChips.innerHTML = PROMPTS.map((p) => `
    <button class="chip" type="button" data-prompt="${escapeHtml(p.text)}">
      <strong>${escapeHtml(p.title)}</strong>
      <span>${escapeHtml(p.text)}</span>
    </button>
  `).join("");
  el.promptChips.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => { el.chatInput.value = btn.dataset.prompt; el.chatInput.focus(); });
  });
}

function renderChat() {
  const list = state.chatHistory.length ? state.chatHistory : [welcomeMessage()];
  el.chatFeed.innerHTML = list.map((m) => {
    if (m.role === "user") {
      return `<div class="message user"><div class="message-bubble"><strong>You</strong><p>${escapeHtml(m.text)}</p></div></div>`;
    }
    return `<div class="message assistant"><div class="message-bubble"><strong class="message-title">${escapeHtml(m.title)}</strong>${m.blocks.map((b) => `<div class="message-block"><strong>${escapeHtml(b.label)}</strong><p>${escapeHtml(b.text)}</p></div>`).join("")}</div></div>`;
  }).join("");
  el.chatFeed.scrollTop = el.chatFeed.scrollHeight;
}

function renderSummary() {
  const s = latestSummary();
  if (!s) {
    el.summaryOutput.className = "output-card empty-state";
    el.summaryOutput.innerHTML = "<strong>No summary yet</strong><p>Paste notes and the app will turn them into a quick study sheet.</p>";
    return;
  }
  el.summaryOutput.className = "output-card";
  el.summaryOutput.innerHTML = `
    <div class="summary-section"><h3>Quick Abstract</h3><p>${escapeHtml(s.abstract)}</p></div>
    <div class="summary-section"><h3>Key Ideas</h3>${s.keyIdeas.map((x) => `<p>${escapeHtml(x)}</p>`).join("")}</div>
    <div class="summary-section"><h3>Keywords</h3><div class="summary-list">${s.keywords.map((x) => `<span class="tag">${escapeHtml(title(x))}</span>`).join("")}</div></div>
    <div class="summary-section"><h3>Memory Hooks</h3>${s.memoryHooks.map((x) => `<p>${escapeHtml(x)}</p>`).join("")}</div>
    <div class="summary-section"><h3>Study Moves</h3>${s.studySteps.map((x) => `<p>${escapeHtml(x)}</p>`).join("")}</div>
  `;
}

function renderQuiz() {
  const quiz = state.currentQuiz;
  if (!quiz || !quiz.questions.length) {
    el.quizOutput.className = "output-card empty-state";
    el.quizOutput.innerHTML = "<strong>No quiz generated yet</strong><p>Paste notes or use the latest summary to create practice questions.</p>";
    return;
  }
  const score = quiz.submitted ? quizScoreMarkup(quiz) : "";
  el.quizOutput.className = "output-card";
  el.quizOutput.innerHTML = `${score}${quiz.questions.map(renderQuestion).join("")}
    <div class="quiz-actions">
      <button class="primary-btn" type="button" data-quiz-action="grade">Check Answers</button>
      <button class="ghost-btn" type="button" data-quiz-action="reset">Reset Choices</button>
    </div>`;
}

function renderQuestion(q, i) {
  const chosen = state.quizResponses[q.id];
  return `<section class="quiz-question">
    <h3>Q${i + 1}. ${escapeHtml(q.prompt)}</h3>
    <div class="quiz-choice-list">${q.options.map((opt, idx) => {
      const cls = state.currentQuiz.submitted ? (idx === q.answer ? "correct" : chosen === idx ? "incorrect" : "") : "";
      return `<label class="quiz-choice ${cls}"><input type="radio" name="${escapeHtml(q.id)}" value="${idx}" ${chosen === idx ? "checked" : ""}><span>${escapeHtml(opt)}</span></label>`;
    }).join("")}</div>
    <p class="quiz-meta">${escapeHtml(q.type)}</p>
    ${state.currentQuiz.submitted ? `<p class="quiz-meta">${escapeHtml(q.explanation)}</p>` : ""}
  </section>`;
}

function renderTopics() {
  if (!state.syllabus.length) {
    el.syllabusList.innerHTML = "<div class='stack-item'><strong>No topics tracked yet</strong><p>Add topics manually or import a list to build your roadmap.</p></div>";
    return;
  }
  const sorted = [...state.syllabus].sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
  el.syllabusList.innerHTML = sorted.map((t) => `<article class="topic-card">
    <div class="topic-card-header"><div><h3>${escapeHtml(t.topic)}</h3><div class="topic-meta">
      <span class="tag">${escapeHtml(t.unit || "General")}</span>
      <span class="tag">${escapeHtml(t.status)}</span>
      <span class="tag">${escapeHtml(t.dueDate ? `Due ${fmt(t.dueDate)}` : "No target date")}</span>
    </div></div></div>
    <div class="topic-controls">
      <div class="select-row"><label class="label">Status</label><select data-field="status" data-id="${escapeHtml(t.id)}">${["Not Started", "In Progress", "Reviewing", "Complete"].map((s) => `<option value="${s}" ${t.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      <div class="range-row"><label class="label">Confidence ${escapeHtml(String(t.confidence))}/5</label><input type="range" min="1" max="5" value="${escapeHtml(String(t.confidence))}" data-field="confidence" data-id="${escapeHtml(t.id)}"></div>
    </div>
    <div class="topic-actions">
      <button class="topic-action" type="button" data-topic-action="tutor" data-id="${escapeHtml(t.id)}">Ask Tutor</button>
      <button class="topic-action" type="button" data-topic-action="quiz" data-id="${escapeHtml(t.id)}">Make Quiz</button>
      <button class="topic-action" type="button" data-topic-action="remove" data-id="${escapeHtml(t.id)}">Remove</button>
    </div>
  </article>`).join("");
}

function renderRecommendations() {
  const recs = recommended(3);
  el.recommendationList.innerHTML = recs.length ? recs.map((r) => `<div class="stack-item">
    <strong>${escapeHtml(r.item.topic)}</strong>
    <p>${escapeHtml(r.reason)}</p>
    <div class="topic-actions"><button class="topic-action" type="button" data-rec-action="${r.action}" data-id="${escapeHtml(r.item.id)}">${r.action === "quiz" ? "Generate Quiz" : "Ask Tutor"}</button></div>
  </div>`).join("") : "<div class='stack-item'><strong>Everything is up to date</strong><p>Add more topics or lower confidence on weaker areas.</p></div>";
}

function renderPlan() {
  const plan = recommended(3);
  el.dailyPlanList.innerHTML = plan.length ? plan.map((r, i) => `<div class="stack-item"><small>Step ${i + 1}</small><strong>${escapeHtml(r.item.topic)}</strong><p>${escapeHtml(r.reason)}</p><small>${r.action === "quiz" ? "Best move: test recall" : "Best move: simplify the concept"}</small></div>`).join("") : "<div class='stack-item'><strong>Study plan is clear</strong><p>Your next targets will show up here once you add topics.</p></div>";
}

function renderStats() {
  const topics = state.syllabus.length;
  const done = topics ? Math.round((state.syllabus.filter((x) => x.status === "Complete").length / topics) * 100) : 0;
  const avg = topics ? (state.syllabus.reduce((sum, x) => sum + Number(x.confidence || 0), 0) / topics).toFixed(1) : "0.0";
  el.topicsTrackedStat.textContent = topics;
  el.notesSavedStat.textContent = state.savedSummaries.length;
  el.quizzesBuiltStat.textContent = state.stats.quizzesBuilt || 0;
  el.confidenceStat.textContent = `${avg}/5`;
  el.completionValue.textContent = `${done}%`;
  el.completionRing.style.setProperty("--fill", `${done * 3.6}deg`);
}

function renderTutorMode() {
  const s = activeSummary();
  el.tutorModePill.textContent = s ? `Context loaded: ${cut(s.abstract, 48)}` : "Using your notes and syllabus when available";
}

function askTutor() {
  const q = clean(el.chatInput.value);
  if (!q) return toast("Type a question for the tutor first.");
  state.chatHistory.push({ id: uid(), role: "user", text: q }, tutorAnswer(q));
  state.chatHistory = state.chatHistory.slice(-14);
  state.stats.tutorQuestions = (state.stats.tutorQuestions || 0) + 1;
  el.chatInput.value = "";
  renderAll();
}

function summarizeNotes() {
  const text = clean(el.notesInput.value);
  if (!text) return toast("Paste some notes to summarize.");
  const summary = makeSummary(text, el.summaryLengthSelect.value);
  state.savedSummaries.unshift(summary);
  state.savedSummaries = state.savedSummaries.slice(0, 8);
  state.activeSummaryId = summary.id;
  renderAll();
  toast("Summary created and linked to tutor context.");
}

function generateQuiz() {
  const source = clean(el.quizSourceInput.value) || latestSummaryText();
  if (!source) return toast("Add a topic or use the latest summary first.");
  state.currentQuiz = makeQuiz(source, Number(el.questionCountSelect.value), el.quizDifficultySelect.value);
  state.quizResponses = {};
  state.stats.quizzesBuilt = (state.stats.quizzesBuilt || 0) + 1;
  renderAll();
  toast("Quiz generated.");
}

function useSummaryForQuiz() {
  const text = latestSummaryText();
  if (!text) return toast("Create a summary first so the quiz has source material.");
  el.quizSourceInput.value = text;
  toast("Latest summary copied into the quiz source.");
}

function activateLatestSummary() {
  const s = latestSummary();
  if (!s) return toast("Create a summary first, then set it as tutor context.");
  state.activeSummaryId = s.id;
  renderTutorMode();
  saveState();
  el.chatInput.focus();
  toast("Latest summary is now guiding tutor answers.");
}

function clearChat() {
  state.chatHistory = [welcomeMessage()];
  renderAll();
  toast("Chat history cleared.");
}

function addTopic(e) {
  e.preventDefault();
  const topic = clean(el.topicInput.value);
  if (!topic) return toast("Add a topic name before saving.");
  state.syllabus.push({
    id: uid(),
    unit: clean(el.unitInput.value) || "General",
    topic,
    dueDate: document.getElementById("dueDateInput").value || "",
    status: el.statusInput.value,
    confidence: Number(el.confidenceInput.value)
  });
  el.syllabusForm.reset();
  el.statusInput.value = "Not Started";
  el.confidenceInput.value = 3;
  el.confidenceValue.textContent = "3";
  renderAll();
  toast("Topic added to syllabus tracker.");
}

function importTopics() {
  const lines = el.bulkSyllabusInput.value.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  if (!lines.length) return toast("Paste at least one syllabus line to import.");
  lines.forEach((line) => {
    const parts = line.split(" - ");
    state.syllabus.push({
      id: uid(),
      unit: parts.length > 1 ? parts[0].trim() : "Imported",
      topic: parts.length > 1 ? parts.slice(1).join(" - ").trim() : line,
      dueDate: "",
      status: "Not Started",
      confidence: 2
    });
  });
  el.bulkSyllabusInput.value = "";
  renderAll();
  toast(`${lines.length} topic${lines.length > 1 ? "s" : ""} imported.`);
}

function onQuizChange(e) {
  if (e.target.type === "radio") {
    state.quizResponses[e.target.name] = Number(e.target.value);
    saveState();
  }
}

function onQuizClick(e) {
  const btn = e.target.closest("[data-quiz-action]");
  if (!btn || !state.currentQuiz) return;
  if (btn.dataset.quizAction === "grade") {
    state.currentQuiz.submitted = true;
    renderQuiz();
    saveState();
    return toast("Answers checked.");
  }
  state.quizResponses = {};
  state.currentQuiz.submitted = false;
  renderQuiz();
  saveState();
  toast("Quiz choices reset.");
}

function onTopicClick(e) {
  const btn = e.target.closest("[data-topic-action]");
  if (!btn) return;
  const t = state.syllabus.find((x) => x.id === btn.dataset.id);
  if (!t) return;
  if (btn.dataset.topicAction === "remove") {
    state.syllabus = state.syllabus.filter((x) => x.id !== t.id);
    renderAll();
    return toast("Topic removed.");
  }
  if (btn.dataset.topicAction === "tutor") {
    el.chatInput.value = `Explain ${t.topic} in simple words, then give me one exam-style check question.`;
    id("tutorPanel").scrollIntoView({ behavior: "smooth" });
    el.chatInput.focus();
    return toast("Tutor prompt prepared.");
  }
  el.quizSourceInput.value = t.topic;
  id("quizPanel").scrollIntoView({ behavior: "smooth" });
  toast("Quiz source prepared.");
}

function onTopicInput(e) {
  if (e.target.dataset.field !== "confidence") return;
  const t = state.syllabus.find((x) => x.id === e.target.dataset.id);
  if (!t) return;
  t.confidence = Number(e.target.value);
  renderAll();
}

function onTopicChange(e) {
  if (e.target.dataset.field !== "status") return;
  const t = state.syllabus.find((x) => x.id === e.target.dataset.id);
  if (!t) return;
  t.status = e.target.value;
  renderAll();
}

function onRecommendationClick(e) {
  const btn = e.target.closest("[data-rec-action]");
  if (!btn) return;
  const t = state.syllabus.find((x) => x.id === btn.dataset.id);
  if (!t) return;
  if (btn.dataset.recAction === "quiz") {
    el.quizSourceInput.value = t.topic;
    id("quizPanel").scrollIntoView({ behavior: "smooth" });
    return toast("Recommended topic loaded into quiz generator.");
  }
  el.chatInput.value = `Explain ${t.topic} in a way that is easy to remember and highlight one common confusion.`;
  id("tutorPanel").scrollIntoView({ behavior: "smooth" });
  el.chatInput.focus();
  toast("Recommended topic loaded into tutor chat.");
}

function loadDemo() {
  el.notesInput.value = DEMO_NOTES;
  el.quizSourceInput.value = DEMO_NOTES;
  if (!state.syllabus.length) state.syllabus = DEMO_TOPICS.map((x) => ({ ...x, id: uid() }));
  const summary = makeSummary(DEMO_NOTES, "balanced");
  state.savedSummaries.unshift(summary);
  state.savedSummaries = state.savedSummaries.slice(0, 8);
  state.activeSummaryId = summary.id;
  if (state.chatHistory.length <= 1) {
    state.chatHistory.push({ id: uid(), role: "user", text: "Explain photosynthesis simply and give me a memory trick." });
    state.chatHistory.push(tutorAnswer("Explain photosynthesis simply and give me a memory trick."));
  }
  renderAll();
  toast("Demo content loaded.");
}

function makeSummary(text, mode) {
  const sentences = split(text);
  const freq = frequency(text);
  const keep = mode === "concise" ? 3 : mode === "detailed" ? 6 : 4;
  const keyIdeas = sentences.map((s, i) => ({ s, i, score: scoreSentence(s, freq) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(keep, sentences.length))
    .sort((a, b) => a.i - b.i)
    .map((x) => cut(x.s, 220));
  const keywords = topKeywords(text, 6);
  return {
    id: uid(),
    sourceText: text,
    abstract: keyIdeas.slice(0, 2).join(" "),
    keyIdeas,
    keywords,
    memoryHooks: keywords.slice(0, 3).map((k) => `${title(k)}: tie it to ${hookFor(k, sentences)}`),
    studySteps: [
      `Explain ${title(keywords[0] || "the core idea")} in your own words.`,
      `Turn the topic into a simple sequence instead of isolated facts.`,
      `Use the quiz generator next so you test recall instead of rereading.`
    ]
  };
}

function makeQuiz(text, count, difficulty) {
  const contexts = buildContexts(text, Math.max(count + 2, 6));
  const questions = [];
  const cycle = ["mcq", "blank", "tf"];
  for (let i = 0; i < count; i += 1) {
    const c = contexts[i % contexts.length];
    const type = cycle[i % cycle.length];
    if (type === "mcq") questions.push(mcq(c, contexts, difficulty));
    if (type === "blank") questions.push(blank(c, contexts));
    if (type === "tf") questions.push(tf(c, contexts, difficulty));
  }
  return { id: uid(), questions, submitted: false };
}

function tutorAnswer(q) {
  const lower = q.toLowerCase();
  const domain = detectDomain(lower);
  const guide = GUIDES[domain];
  const concept = title(topKeywords(q, 3)[0] || guessConcept(q) || "this topic");
  const summary = relevantSummary(q);
  const topic = relevantTopic(q);
  const intent = /(compare|difference|versus|vs)/.test(lower) ? "compare" : /(memory|trick|remember)/.test(lower) ? "memory" : /(exam|test|revise)/.test(lower) ? "exam" : "explain";
  const core = summary
    ? `Based on your notes, ${summary.abstract.toLowerCase()}`
    : intent === "compare"
      ? `${concept} becomes clearer when you separate what it is, what it does, and how it differs from nearby ideas.`
      : `${concept} is easiest to understand when you pin down the central idea, connect it to one example, and then explain it back in your own words.`;
  const example = summary
    ? `Your notes point to this: ${summary.keyIdeas[0] || summary.abstract}`
    : domain === "programming"
      ? "Try a tiny code example and predict the result before running it."
      : domain === "history"
        ? "Build a mini chain: cause, event, impact."
        : "Use one everyday example and one exam-style sentence.";
  const focus = topic ? `This also matches your tracked topic "${topic.topic}", so it is worth revising next.` : guide.move;
  return {
    id: uid(),
    role: "assistant",
    title: `${concept} Tutor`,
    blocks: [
      { label: "Core Idea", text: core },
      { label: "Simple Lens", text: `${guide.analogy} When you study it, ${guide.lens}.` },
      { label: "Example", text: example },
      { label: "Revision Tip", text: `${focus} ${guide.pitfall}` },
      { label: "Quick Check", text: intent === "compare" ? `What is the first difference you would mention between ${concept} and a related idea?` : `Can you explain ${concept} in one sentence and give one example without looking at your notes?` }
    ]
  };
}

function buildContexts(text, limit) {
  const sentences = split(text);
  const keys = topKeywords(text, limit + 2);
  const out = [];
  keys.forEach((k) => {
    const s = sentences.find((x) => x.toLowerCase().includes(k));
    if (s) out.push({ term: title(k), sentence: cut(s, 180) });
  });
  return uniqueBy(out.length ? out : [{ term: "Core Idea", sentence: cut(text, 180) }], (x) => x.term).slice(0, limit);
}

function mcq(c, contexts, difficulty) {
  const correct = cut(c.sentence, difficulty === "gentle" ? 170 : 140);
  const wrong = contexts.filter((x) => x.term !== c.term).slice(0, 3).map((x) => cut(x.sentence, 140));
  while (wrong.length < 3) wrong.push("It is a minor detail that does not affect the main concept.");
  const options = shuffle([correct, ...wrong]);
  return { id: uid(), type: "Multiple choice", prompt: `Which statement best explains ${c.term}?`, options, answer: options.indexOf(correct), explanation: `${c.term}: ${c.sentence}` };
}

function blank(c, contexts) {
  const answer = c.term;
  const options = shuffle(uniqueBy([answer, ...contexts.slice(0, 4).map((x) => x.term)], (x) => x).slice(0, 4));
  return { id: uid(), type: "Fill in the blank", prompt: replaceFirst(c.sentence, c.term, "_____"), options, answer: options.indexOf(answer), explanation: `${c.term} is the missing term. ${c.sentence}` };
}

function tf(c, contexts, difficulty) {
  const useTrue = difficulty === "gentle" ? true : Math.random() > 0.5;
  let prompt = c.sentence;
  let answer = 0;
  if (!useTrue && contexts.length > 1) {
    const other = contexts.find((x) => x.term !== c.term) || c;
    prompt = replaceFirst(c.sentence, c.term, other.term);
    if (prompt === c.sentence) prompt = `${c.term} is mainly about ${other.term.toLowerCase()}.`;
    answer = 1;
  }
  return { id: uid(), type: "True or false", prompt, options: ["True", "False"], answer, explanation: `${c.term}: ${c.sentence}` };
}

function recommended(limit) {
  return [...state.syllabus]
    .filter((x) => x.status !== "Complete")
    .map((item) => {
      const days = item.dueDate ? daysUntil(item.dueDate) : 30;
      const urgency = Math.max(0, 10 - days);
      const score = urgency + (6 - Number(item.confidence || 1)) + (item.status === "Not Started" ? 4 : item.status === "In Progress" ? 2 : 1);
      const action = Number(item.confidence) <= 2 || item.status === "Not Started" ? "tutor" : "quiz";
      const reason = item.dueDate ? `${item.status} with confidence ${item.confidence}/5 and due on ${fmt(item.dueDate)}.` : `${item.status} with confidence ${item.confidence}/5 and no target date set yet.`;
      return { item, score, action, reason };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function latestSummary() { return state.savedSummaries[0] || null; }
function activeSummary() { return state.savedSummaries.find((x) => x.id === state.activeSummaryId) || latestSummary(); }
function latestSummaryText() { const s = latestSummary(); return s ? `${s.abstract} ${s.keyIdeas.join(" ")}` : ""; }
function relevantSummary(q) { const keys = new Set(topKeywords(q, 4)); return state.savedSummaries.find((s) => s.keywords.some((k) => keys.has(k))) || activeSummary(); }
function relevantTopic(q) { const lower = q.toLowerCase(); return state.syllabus.find((x) => lower.includes(x.topic.toLowerCase())) || null; }

function setupVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    el.startVoiceBtn.disabled = true;
    setVoice("Voice input is not available in this browser.", true);
  } else {
    recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => { listening = true; el.startVoiceBtn.textContent = "Stop Listening"; setVoice("Listening for your question..."); };
    recognition.onresult = (e) => { el.chatInput.value = e.results[0][0].transcript; el.chatInput.focus(); setVoice("Voice captured. You can edit it before sending."); };
    recognition.onerror = (e) => { listening = false; el.startVoiceBtn.textContent = "Voice Input"; setVoice(`Voice input error: ${e.error}`, true); };
    recognition.onend = () => { listening = false; el.startVoiceBtn.textContent = "Voice Input"; if (!el.voiceStatus.textContent.includes("error")) setVoice("Voice support idle", true); };
  }
  if (!("speechSynthesis" in window)) el.speakLastBtn.disabled = true;
}

function toggleVoice() {
  if (!recognition) return toast("This browser does not support voice input.");
  if (listening) return recognition.stop();
  recognition.start();
}

function speakLast() {
  if (!("speechSynthesis" in window)) return toast("Text-to-speech is not available in this browser.");
  const last = [...state.chatHistory].reverse().find((x) => x.role === "assistant");
  if (!last) return toast("There is no tutor answer to read out yet.");
  const text = last.blocks.map((b) => `${b.label}. ${b.text}`).join(" ");
  const u = new SpeechSynthesisUtterance(text);
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
  setVoice("Reading the latest tutor answer aloud.");
}

function setVoice(text, muted) {
  el.voiceStatus.textContent = text;
  el.voiceStatus.className = muted ? "status-pill muted" : "status-pill";
}

function quizScoreMarkup(quiz) {
  const correct = quiz.questions.reduce((sum, q) => sum + (state.quizResponses[q.id] === q.answer ? 1 : 0), 0);
  const pct = Math.round((correct / quiz.questions.length) * 100);
  return `<section class="quiz-score"><h3>Your Score</h3><p>${correct}/${quiz.questions.length} correct (${pct}%)</p><p class="small-copy">${pct >= 70 ? "Strong recall. Push the weaker questions one more time." : "Good start. Review the explanations and retry for retention."}</p></section>`;
}

function welcomeMessage() {
  return {
    id: uid(),
    role: "assistant",
    title: "Welcome to your study desk",
    blocks: [
      { label: "What this app does", text: "Ask for explanations, turn long notes into summaries, generate quizzes, and track your syllabus in one place." },
      { label: "Best workflow", text: "Paste notes into the summarizer first, then use that summary as context for tutoring or quiz generation." }
    ]
  };
}

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    return {
      chatHistory: Array.isArray(raw.chatHistory) && raw.chatHistory.length ? raw.chatHistory : [welcomeMessage()],
      savedSummaries: Array.isArray(raw.savedSummaries) ? raw.savedSummaries : [],
      activeSummaryId: raw.activeSummaryId || null,
      currentQuiz: raw.currentQuiz || null,
      quizResponses: raw.quizResponses || {},
      syllabus: Array.isArray(raw.syllabus) ? raw.syllabus : [],
      stats: { tutorQuestions: 0, quizzesBuilt: 0, ...(raw.stats || {}) }
    };
  } catch {
    return { chatHistory: [welcomeMessage()], savedSummaries: [], activeSummaryId: null, currentQuiz: null, quizResponses: {}, syllabus: [], stats: { tutorQuestions: 0, quizzesBuilt: 0 } };
  }
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function toast(text) { el.toast.textContent = text; el.toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2200); }
function detectDomain(text) { return /(equation|derivative|algebra|geometry|probability|integral|solve)/.test(text) ? "math" : /(photosynthesis|cell|atom|energy|reaction|biology|chemistry|physics)/.test(text) ? "science" : /(code|program|function|array|loop|variable|algorithm|javascript|python|java)/.test(text) ? "programming" : /(war|revolution|empire|treaty|history|civilization)/.test(text) ? "history" : /(theme|poem|novel|character|metaphor|literature|drama)/.test(text) ? "literature" : "general"; }
function frequency(text) { return tokens(text).reduce((m, w) => ((m[w] = (m[w] || 0) + 1), m), {}); }
function scoreSentence(s, freq) { const words = tokens(s); return words.length ? words.reduce((sum, w) => sum + (freq[w] || 0), 0) / words.length : 0; }
function topKeywords(text, n) { return Object.entries(frequency(text)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([w]) => w); }
function split(text) { return clean(text).replace(/\u2022/g, ". ").split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean); }
function tokens(text) { return (text.toLowerCase().match(/[a-z0-9][a-z0-9'-]*/g) || []).filter((w) => !STOP.has(w) && w.length > 2); }
function hookFor(keyword, sentences) { const s = sentences.find((x) => x.toLowerCase().includes(keyword)) || ""; return cut(s.replace(new RegExp(`\\b${escapeRe(keyword)}\\b`, "ig"), "").trim(), 100) || "the main role this keyword plays in the topic"; }
function guessConcept(q) { return q.split(" ").filter((x) => x.length > 3).slice(0, 3).join(" "); }
function daysUntil(date) { return Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24)); }
function daysFromToday(n) { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function fmt(date) { return new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric" }); }
function title(text) { return String(text).replace(/\b\w/g, (c) => c.toUpperCase()); }
function cut(text, n) { return !text || text.length <= n ? text : `${text.slice(0, n - 1).trimEnd()}...`; }
function uniqueBy(arr, fn) { const seen = new Set(); return arr.filter((x) => (seen.has(fn(x)) ? false : (seen.add(fn(x)), true))); }
function shuffle(arr) { const out = [...arr]; for (let i = out.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; }
function replaceFirst(text, search, value) { return text.replace(new RegExp(escapeRe(search), "i"), value); }
function escapeRe(text) { return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function clean(text) { return String(text).replace(/\s+/g, " ").trim(); }
function escapeHtml(text) { return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function id(name) { return document.getElementById(name); }
function uid() { return Math.random().toString(36).slice(2, 10); }
