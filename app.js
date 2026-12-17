"use strict";

const SVG_NS = "http://www.w3.org/2000/svg";
function svgIcon(id, cls) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "i" + (cls ? " " + cls : ""));
  svg.setAttribute("aria-hidden", "true");
  const sym = document.getElementById(id);
  if (sym) svg.innerHTML = sym.innerHTML;
  return svg;
}
const UTILITY_ICONS = { "\u{1F326}": "i-w-rain", "◷": "i-clock", "⌖": "i-pin", "◎": "i-compass", "✦": "i-spark" };
const WEATHER_ICONS = { "☀️": "i-w-sun", "\u{1F324}️": "i-w-partly", "⛅": "i-w-partly", "☁️": "i-w-cloud", "\u{1F32B}️": "i-w-fog", "\u{1F326}️": "i-w-rain", "\u{1F327}️": "i-w-rain", "\u{1F328}️": "i-w-snow", "❄️": "i-w-snow", "⛈️": "i-w-storm", "\u{1F321}️": "i-w-thermo" };
function fx() { return window.VyoionFX || null; }

const state = {
  mode: "text",
  thinkingLevel: "off",
  voiceGender: "female",
  keyReady: false,
  sharedApi: false,
  provider: "gemini",
  providerModels: [],
  providerCapabilities: null,
  history: [],
  chats: [],
  currentChatId: "",
  chatView: "recent",
  pendingDeleteChatId: "",
  saveChats: false,
  historyMessageBase: 0,
  memoryRefreshes: Object.create(null),
  memoryEpochs: Object.create(null),
  memoryRetryAfterCount: Object.create(null),
  historySuggestionDismissed: false,
  restoringHistory: false,
  animateRestore: false,
  knownChatIds: new Set(),
  chatPersistTimer: 0,
  onboardingIndex: 0,
  recentReportAttachments: [],
  attachments: [],
  followConversation: true,
  busy: false,
  activeChatController: null,
  stopRequested: false,
  cameraStream: null,
  cameraDeviceId: "",
  voiceStream: null,
  microphoneDeviceId: "",
  micTestStream: null,
  micTestContext: null,
  micTestFrame: 0,
  audioContext: null,
  analyser: null,
  analyserData: null,
  outputAnalyser: null,
  outputAnalyserData: null,
  outputAnalyserContext: null,
  speechAudioContext: null,
  speechAnalyser: null,
  speechAnalyserData: null,
  audioProcessor: null,
  silentGain: null,
  liveSocket: null,
  liveReady: false,
  liveConnecting: false,
  liveMode: null,
  liveUtilityTurnPending: false,
  liveUtilityWaitForTurn: false,
  liveUtilityWaitForCard: false,
  pendingUtilityFollowUp: null,
  liveAttempt: 0,
  liveVideoTimer: 0,
  livePlaybackTime: 0,
  liveAudioSources: [],
  liveAssistantBubble: null,
  liveAssistantText: "",
  liveAssistantVisible: 0,
  liveCaptionTarget: 0,
  liveCaptionSchedule: [],
  liveTurnComplete: false,
  liveCaptionFrame: 0,
  listening: false,
  speaking: false,
  voiceCaptionTimer: 0,
  voiceSpeechToken: 0,
  voiceCaptionBubble: null,
  voiceCaptionText: "",
  speechRequestController: null,
  speechAudio: null,
  speechAudioUrl: "",
  browserSpeechActive: false,
  syntheticVoiceLevel: 0,
  speechPulse: 0,
  speechPulseAt: 0,
  reactionLevel: 0,
  reactionFrame: 0,
  reactionLastFrame: 0,
  pointerTargetX: 0,
  pointerTargetY: 0,
  pointerX: 0,
  pointerY: 0,
  pointerActive: false,
  crystalPointerTargetX: 0,
  crystalPointerTargetY: 0,
  crystalPointerX: 0,
  crystalPointerY: 0,
  crystalFrame: 0,
  orbFrame: 0,
  orbDraw: null,
  orbPoints: [],
  toastTimer: 0,
  petResetTimer: 0,
  fullscreenPlaceholder: null,
  clockTimer: 0,
  composerResizeObserver: null
};

const el = {
  appShell: document.querySelector(".app-shell"),
  sidebar: document.getElementById("app-sidebar"),
  sidebarToggle: document.getElementById("sidebar-toggle"),
  launchIntro: document.getElementById("launch-intro"),
  launchCanvas: document.getElementById("launch-canvas"),
  launchWordmark: document.getElementById("launch-wordmark"),
  workspace: document.getElementById("workspace"),
  chatPanelToggle: document.getElementById("chat-panel-toggle"),
  modeTitle: document.getElementById("mode-title"),
  modeDescription: document.getElementById("mode-description"),
  thinkingOptions: Array.from(document.querySelectorAll(".thinking-option")),
  thinkingMenu: document.getElementById("thinking-menu"),
  thinkingTrigger: document.querySelector("#thinking-menu > summary"),
  thinkingValue: document.getElementById("thinking-value"),
  modeButtons: Array.from(document.querySelectorAll(".mode-button")),
  themeToggle: document.getElementById("theme-toggle"),
  mobileNewChat: document.getElementById("mobile-new-chat"),
  mobileHistoryToggle: document.getElementById("mobile-history-toggle"),
  chatList: document.getElementById("chat-list"),
  chatListEmpty: document.getElementById("chat-list-empty"),
  chatCount: document.getElementById("chat-count"),
  recentChatCount: document.getElementById("recent-chat-count"),
  archivedChatCount: document.getElementById("archived-chat-count"),
  chatViewButtons: Array.from(document.querySelectorAll("[data-chat-view]")),
  chatStorageCopy: document.getElementById("chat-storage-copy"),
  historySuggestion: document.getElementById("history-suggestion"),
  historySuggestionDismiss: document.getElementById("history-suggestion-dismiss"),
  historySuggestionSettings: document.getElementById("history-suggestion-settings"),
  saveHistoryToggle: document.getElementById("save-history-toggle"),
  historyWarning: document.getElementById("history-warning"),
  memorySummaryList: document.getElementById("memory-summary-list"),
  memorySummaryEmpty: document.getElementById("memory-summary-empty"),
  memoryClearAll: document.getElementById("memory-clear-all"),
  memorySummaryStatus: document.getElementById("memory-summary-status"),
  onboardingTip: document.getElementById("onboarding-tip"),
  onboardingStep: document.getElementById("onboarding-step"),
  onboardingTitle: document.getElementById("onboarding-title"),
  onboardingDescription: document.getElementById("onboarding-description"),
  onboardingNext: document.getElementById("onboarding-next"),
  onboardingDismiss: document.getElementById("onboarding-dismiss"),
  conversation: document.getElementById("conversation"),
  welcome: document.getElementById("welcome"),
  composerArea: document.getElementById("composer-area"),
  form: document.getElementById("composer-form"),
  input: document.getElementById("message-input"),
  send: document.getElementById("send-button"),
  stop: document.getElementById("stop-button"),
  attach: document.getElementById("attach-button"),
  fileInput: document.getElementById("file-input"),
  attachmentList: document.getElementById("attachment-list"),
  keyNotice: document.getElementById("key-notice"),
  connectionLabel: document.getElementById("connection-label"),
  statusDot: document.querySelector(".status-dot"),
  dialog: document.getElementById("settings-dialog"),
  healthDisclaimer: document.getElementById("health-disclaimer-dialog"),
  healthDisclaimerForm: document.getElementById("health-disclaimer-form"),
  healthDisclaimerInput: document.getElementById("health-disclaimer-confirm"),
  healthDisclaimerContinue: document.getElementById("health-disclaimer-continue"),
  healthDisclaimerStatus: document.getElementById("health-disclaimer-status"),
  keyInput: document.getElementById("api-key"),
  savedKeySelect: document.getElementById("saved-api-key"),
  providerSelect: document.getElementById("api-provider"),
  baseUrl: document.getElementById("api-base-url"),
  modelSelect: document.getElementById("provider-model"),
  providerNote: document.getElementById("provider-note"),
  voicePreferenceNote: document.getElementById("voice-preference-note"),
  keyForm: document.getElementById("key-form"),
  keyShortcut: document.getElementById("key-shortcut"),
  sharedApiNote: document.getElementById("shared-api-note"),
  voiceGender: document.getElementById("voice-gender"),
  microphoneSelect: document.getElementById("microphone-select"),
  cameraSelect: document.getElementById("camera-select"),
  micTestButton: document.getElementById("mic-test"),
  micTestStatus: document.getElementById("mic-test-status"),
  micMeter: document.querySelector(".mic-meter"),
  micMeterFill: document.getElementById("mic-meter-fill"),
  keyVisibility: document.getElementById("key-visibility"),
  killSwitchButton: document.getElementById("kill-switch-button"),
  dialogStatus: document.getElementById("dialog-status"),
  voiceState: document.getElementById("voice-state"),
  voiceHint: document.getElementById("voice-hint"),
  micToggle: document.getElementById("mic-toggle"),
  voiceCanvas: document.getElementById("voice-orb"),
  videoPanel: document.getElementById("video-panel"),
  cameraVideo: document.getElementById("camera-video"),
  cameraFrame: document.getElementById("camera-frame"),
  cameraStart: document.getElementById("camera-start"),
  cameraStop: document.getElementById("camera-stop"),
  cameraFullscreen: document.getElementById("camera-fullscreen"),
  analyzeFrame: document.getElementById("analyze-frame"),
  videoLiveToggle: document.getElementById("video-live-toggle"),
  videoLiveNote: document.getElementById("video-live-note"),
  cameraStatus: document.getElementById("camera-status"),
  cameraTitle: document.getElementById("camera-title"),
  cameraNote: document.getElementById("camera-note"),
  toast: document.getElementById("toast")
};
el.chatDeleteDialog = document.getElementById("chat-delete-dialog");
el.chatDeleteCancel = document.getElementById("chat-delete-cancel");
el.chatDeleteConfirm = document.getElementById("chat-delete-confirm");

function normalizeDisclaimerConfirmation(value) {
  const v = String(value || "").trim().toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!\s]+$/g, "").replace(/\s+/g, " ");
  return /^(?:i have|i've|ive|i)? ?(?:understood|understand)$/.test(v) ? "i've understood" : v;
}

const CHAT_STORAGE_KEY = "vyoion.savedChats.v1";
const SESSION_CHAT_KEY = "vyoion.sessionChats.v1";
const HISTORY_SUGGESTION_DISMISSED_KEY = "vyoion.historySuggestionDismissed";
const SIDEBAR_COLLAPSED_KEY = "vyoion.sidebarCollapsed";
const CHAT_LIMIT = 60;
const CONTEXT_LIMIT = 500;
const TOUR_STEPS = [
  { title: "Choose how you want to talk", description: "Text is ready now. Voice and video are available from the tabs on the left." },
  { title: "Bring a report when you need to", description: "Use the paperclip to add a PDF or image. The report is sent only when you send your message." },
  { title: "Adjust the reply depth anytime", description: "Open Think beside the send button to change the reasoning level, even during a chat." },
  { title: "Set up your devices in Settings", description: "Choose a microphone, test its level, and pick the camera before starting voice or video." }
];

function setTheme(theme, save, origin) {
  const selected = theme === "light" ? "light" : "dark";
  const apply = function () {
    document.body.dataset.theme = selected;
    document.documentElement.dataset.theme = selected;
    const isLight = selected === "light";
    el.themeToggle.setAttribute("aria-checked", isLight ? "true" : "false");
    el.themeToggle.setAttribute("aria-label", "Switch to " + (isLight ? "dark" : "light") + " mode");
    el.themeToggle.title = "Switch to " + (isLight ? "dark" : "light") + " mode";
    el.themeToggle.querySelector(".theme-toggle-copy").textContent = isLight ? "Light" : "Dark";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.content = isLight ? "#dfe4e9" : "#000000";
  };
  if (save && fx() && fx().themeSwitch) fx().themeSwitch(apply, origin, selected); else apply();
  if (save) { try { localStorage.setItem("vyoion.theme", selected); } catch (_) {} }
}

function animatePet() {
  state.speechPulse = Math.max(state.speechPulse, .2);
  state.speechPulseAt = performance.now();
  if (fx()) fx().pulse(.5);
}

document.addEventListener("pointermove", function (event) {
  const target = event.target instanceof Element ? event.target : null;
  const surface = target && target.closest(".suggestion-card, .utility-card");
  if (surface) {
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty("--spot-x", (event.clientX - rect.left) + "px");
    surface.style.setProperty("--spot-y", (event.clientY - rect.top) + "px");
  }
  if (event.pointerType === "touch") {
    state.pointerTargetX = 0;
    state.pointerTargetY = 0;
    state.pointerActive = false;
    return;
  }
  const visual = target && target.closest(".voice-stage, .video-panel");
  if (!visual) {
    state.pointerTargetX = 0;
    state.pointerTargetY = 0;
    state.pointerActive = false;
    return;
  }
  const rect = visual.getBoundingClientRect();
  state.pointerTargetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / Math.max(1, rect.width) - .5) * 2));
  state.pointerTargetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / Math.max(1, rect.height) - .5) * 2));
  state.pointerActive = true;
  ensureReactiveVisualLoop();
});
document.addEventListener("pointerout", function (event) {
  const target = event.target instanceof Element ? event.target : null;
  const from = target && target.closest(".voice-stage, .video-panel");
  const next = event.relatedTarget instanceof Element ? event.relatedTarget.closest(".voice-stage, .video-panel") : null;
  if (from && from !== next) {
    state.pointerTargetX = 0;
    state.pointerTargetY = 0;
    state.pointerActive = false;
  }
});
window.addEventListener("pointerleave", function () {
  state.pointerTargetX = 0;
  state.pointerTargetY = 0;
  state.pointerActive = false;
});

function ensureCrystalPointerLoop() {
  if (state.crystalFrame || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  const sculptures = Array.from(document.querySelectorAll(".chrome-sculpture"));
  if (!sculptures.length) return;
  function frame() {
    state.crystalPointerX += (state.crystalPointerTargetX - state.crystalPointerX) * .14;
    state.crystalPointerY += (state.crystalPointerTargetY - state.crystalPointerY) * .14;
    sculptures.forEach(function (sculpture) {
      const direction = sculpture.classList.contains("chrome-sculpture-left") ? 1 : -1;
      sculpture.style.setProperty("--crystal-tilt-x", (-state.crystalPointerY * 5).toFixed(2) + "deg");
      sculpture.style.setProperty("--crystal-tilt-y", (state.crystalPointerX * 8 * direction).toFixed(2) + "deg");
    });
    const settled = Math.abs(state.crystalPointerTargetX - state.crystalPointerX) < .01 && Math.abs(state.crystalPointerTargetY - state.crystalPointerY) < .01;
    if (settled) {
      state.crystalPointerX = state.crystalPointerTargetX;
      state.crystalPointerY = state.crystalPointerTargetY;
      state.crystalFrame = 0;
      return;
    }
    state.crystalFrame = requestAnimationFrame(frame);
  }
  state.crystalFrame = requestAnimationFrame(frame);
}

el.workspace.addEventListener("pointermove", function (event) {
  if (event.pointerType === "touch" || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
  const rect = el.workspace.getBoundingClientRect();
  state.crystalPointerTargetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / Math.max(1, rect.width) - .5) * 2));
  state.crystalPointerTargetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / Math.max(1, rect.height) - .5) * 2));
  ensureCrystalPointerLoop();
});
el.workspace.addEventListener("pointerleave", function () {
  state.crystalPointerTargetX = 0;
  state.crystalPointerTargetY = 0;
  ensureCrystalPointerLoop();
});

function safeReadChatStore(storage, key) {
  try {
    const stored = JSON.parse(storage.getItem(key) || "null");
    if (!stored || !Array.isArray(stored.chats)) return { chats: [], activeId: "" };
    const chats = stored.chats.filter(function (chat) {
      return chat && typeof chat.id === "string" && Array.isArray(chat.messages);
    }).map(function (chat) {
      const messages = chat.messages.slice(-CONTEXT_LIMIT).filter(function (message) {
        return message && (message.role === "user" || message.role === "assistant");
      }).map(function (message) {
        const saved = { role: message.role, text: String(message.text || "") };
        if (Array.isArray(message.attachments)) {
          saved.attachments = message.attachments.filter(function (item) { return item && item.name; }).map(function (item) { return { name: String(item.name) }; });
        }
        if (message.card && typeof message.card === "object") {
          try { saved.card = JSON.parse(JSON.stringify(message.card)); } catch (_) {}
        }
        return saved;
      });
      const messageCount = Math.max(messages.length, Number(chat.messageCount) || messages.length);
      const summary = String(chat.memorySummary || "").trim().slice(0, 1600);
      return {
        id: chat.id,
        title: String(chat.title || "New conversation"),
        messages: messages,
        updatedAt: Number(chat.updatedAt) || Date.now(),
        archived: chat.archived === true,
        hidden: chat.hidden === true,
        messageCount: messageCount,
        memorySummary: summary,
        memorySummaryDate: Number(chat.memorySummaryDate) || 0,
        memorySummaryThrough: Math.max(0, Math.min(messageCount, Number(chat.memorySummaryThrough) || 0))
      };
    }).slice(0, CHAT_LIMIT);
    return { chats: chats, activeId: String(stored.activeId || "") };
  } catch (_) { return { chats: [], activeId: "" }; }
}

function initializeChatStorage() {
  try { state.saveChats = localStorage.getItem("vyoion.saveChats") === "yes"; } catch (_) { state.saveChats = false; }
  try { state.historySuggestionDismissed = sessionStorage.getItem(HISTORY_SUGGESTION_DISMISSED_KEY) === "yes"; } catch (_) { state.historySuggestionDismissed = false; }
  let restored = { chats: [], activeId: "" };
  if (state.saveChats) {
    restored = safeReadChatStore(localStorage, CHAT_STORAGE_KEY);
  } else {
    // Saving off means memory-only. Remove temporary history written by older versions.
    try { sessionStorage.removeItem(SESSION_CHAT_KEY); } catch (_) {}
  }
  state.chats = restored.chats;
  // Keep history available, but every fresh app launch starts on the welcome dashboard.
  // Users can reopen any recent or archived conversation from the sidebar.
  state.currentChatId = "";
  state.historyMessageBase = 0;
  state.chatView = "recent";
  state.history = [];
  state.recentReportAttachments = [];
  el.saveHistoryToggle.checked = state.saveChats;
  updateChatStorageCopy();
  renderChatList();
  renderMemorySettings();
}

function updateChatStorageCopy() {
  if (state.saveChats) {
    el.chatStorageCopy.textContent = "Your chats are saved on this device. You can turn this off in Settings.";
    el.historyWarning.hidden = false;
  } else {
    el.chatStorageCopy.textContent = "Chats stay in memory and clear when you refresh or close this page. Turn on local history in Settings to keep them.";
    el.historyWarning.hidden = true;
  }
  updateHistorySuggestion();
}

function updateHistorySuggestion() {
  if (!el.historySuggestion) return;
  el.historySuggestion.hidden = state.saveChats || state.chats.length === 0 || state.historySuggestionDismissed;
}

function chatTitleFromMessages(messages) {
  const first = (messages || []).find(function (message) { return message.role === "user"; });
  const text = String(first && first.text || "Shared a report").replace(/\s+/g, " ").trim();
  if (!text) return "Shared a report";
  return text.length > 38 ? text.slice(0, 37).trimEnd() + "…" : text;
}

function redactMemorySecrets(value) {
  return String(value || "")
    .replace(/\bAQ\.[A-Za-z0-9_-]{16,}\b/g, "[credential redacted]")
    .replace(/\bAIza[0-9A-Za-z_-]{24,}\b/g, "[credential redacted]")
    .replace(/\bsk-[A-Za-z0-9_-]{16,}\b/g, "[credential redacted]")
    .replace(/\b(api[_ -]?key|password|access[_ -]?token)\s*[:=]\s*[^\s,;]+/gi, "$1=[credential redacted]");
}

function memoryMessageText(message) {
  let text = String(message && message.text || "").trim();
  if (!text && message && message.card) {
    const card = message.card;
    text = [card.title, card.locationName, card.description, card.condition].filter(Boolean).join(" — ");
  }
  if (Array.isArray(message && message.attachments) && message.attachments.length) {
    text += (text ? " " : "") + "[File shared: " + message.attachments.map(function (item) { return String(item.name || "file"); }).join(", ") + "]";
  }
  return redactMemorySecrets(text).slice(0, 5000);
}

async function requestMemorySummary(previousSummary, messages) {
  const controller = new AbortController();
  const timeout = window.setTimeout(function () { controller.abort(); }, 30000);
  try {
    const response = await fetch("/api/memory-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        previousSummary: redactMemorySecrets(previousSummary).slice(0, 1600),
        messages: messages.map(function (message) {
          return { role: message.role === "assistant" ? "assistant" : "user", text: memoryMessageText(message) };
        })
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      let payload = {};
      try { payload = await response.json(); } catch (_) {}
      throw new Error(apiErrorMessage(payload, response.status));
    }
    if (!response.body) throw new Error("The memory summary response was empty.");
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let output = "";
    let done = false;
    while (!done) {
      const read = await reader.read();
      done = read.done;
      buffer += decoder.decode(read.value || new Uint8Array(), { stream: !done });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";
      events.forEach(function (event) {
        const line = event.split(/\r?\n/).find(function (entry) { return entry.startsWith("data:"); });
        if (!line) return;
        const raw = line.slice(5).trim();
        if (!raw || raw === "[DONE]") return;
        let chunk;
        try { chunk = JSON.parse(raw); } catch (_) { return; }
        if (chunk.error) throw new Error(chunk.error.message || "The memory summary could not be updated.");
        const parts = ((((chunk.candidates || [])[0] || {}).content || {}).parts || []);
        output += parts.filter(function (part) { return part.text && !part.thought; }).map(function (part) { return part.text; }).join("");
      });
    }
    if (buffer.trim()) {
      const line = buffer.split(/\r?\n/).find(function (entry) { return entry.startsWith("data:"); });
      if (line) {
        const raw = line.slice(5).trim();
        if (raw && raw !== "[DONE]") {
          let chunk;
          try { chunk = JSON.parse(raw); } catch (_) { chunk = null; }
          if (chunk && chunk.error) throw new Error(chunk.error.message || "The memory summary could not be updated.");
          const parts = ((((chunk || {}).candidates || [])[0] || {}).content || {}).parts || [];
          output += parts.filter(function (part) { return part.text && !part.thought; }).map(function (part) { return part.text; }).join("");
        }
      }
    }
    return output.trim();
  } finally {
    window.clearTimeout(timeout);
    controller.abort();
  }
}

function requestChatSummary(chatId, historySnapshot, historyBase, requestedThrough, forceQueue) {
  const currentPending = state.memoryRefreshes[chatId];
  if (currentPending && !forceQueue) return currentPending;
  const previous = currentPending || Promise.resolve();
  const snapshot = historySnapshot.slice();
  const task = previous.catch(function () {}).then(async function () {
    const chat = state.chats.find(function (item) { return item.id === chatId; });
    if (!chat) return false;
    const memoryEpoch = Number(state.memoryEpochs[chatId]) || 0;
    const through = Math.min(requestedThrough, historyBase + snapshot.length);
    const cursor = Math.max(historyBase, Number(chat.memorySummaryThrough) || 0);
    const fromIndex = Math.max(0, cursor - historyBase);
    const toIndex = Math.max(0, through - historyBase);
    if (toIndex <= fromIndex) return false;
    const messages = snapshot.slice(fromIndex, toIndex);
    try {
      let summary = chat.memorySummary || "";
      let batch = [];
      let batchLength = 0;
      async function flushBatch() {
        if (!batch.length) return;
        summary = await requestMemorySummary(summary, batch);
        if (!summary || summary.length > 1600) throw new Error("The memory summary was empty or too long.");
        batch = [];
        batchLength = 0;
      }
      for (let index = 0; index < messages.length; index++) {
        const message = messages[index];
        const text = memoryMessageText(message);
        if (batch.length >= 24 || (batch.length && batchLength + text.length > 14000)) await flushBatch();
        batch.push(message);
        batchLength += text.length;
      }
      await flushBatch();
      if ((Number(state.memoryEpochs[chatId]) || 0) !== memoryEpoch) return false;
      summary = redactMemorySecrets(summary).trim();
      const latest = state.chats.find(function (item) { return item.id === chatId; });
      if (!latest) return false;
      latest.memorySummary = /^no lasting details noted\.?$/i.test(summary) ? "" : summary;
      latest.memorySummaryDate = latest.memorySummary ? Date.now() : 0;
      latest.memorySummaryThrough = Math.max(Number(latest.memorySummaryThrough) || 0, through);
      latest.messageCount = Math.max(Number(latest.messageCount) || 0, historyBase + snapshot.length);
      delete state.memoryRetryAfterCount[chatId];
      persistChatsNow();
      renderMemorySettings();
      if (el.memorySummaryStatus) el.memorySummaryStatus.textContent = "Memory updated just now.";
      return true;
    } catch (_) {
      // Keep the last good summary and let the conversation continue. A later
      // switch or overflow check can retry without losing the previous memory.
      state.memoryRetryAfterCount[chatId] = Math.max(Number(state.memoryRetryAfterCount[chatId]) || 0, historyBase + snapshot.length + 10);
      if (el.memorySummaryStatus) el.memorySummaryStatus.textContent = "The last memory update could not connect. The previous summary is still saved.";
      return false;
    }
  });
  state.memoryRefreshes[chatId] = task;
  task.finally(function () {
    if (state.memoryRefreshes[chatId] === task) delete state.memoryRefreshes[chatId];
  });
  return task;
}

function maybeSummarizeOverflow(chatId) {
  if (!chatId || state.memoryRefreshes[chatId] || !state.history.length) return;
  const chat = state.chats.find(function (item) { return item.id === chatId; });
  if (!chat) return;
  const total = state.historyMessageBase + state.history.length;
  const excludedThrough = Math.max(state.historyMessageBase, total - CONTEXT_LIMIT);
  const uncovered = excludedThrough - Math.max(state.historyMessageBase, Number(chat.memorySummaryThrough) || 0);
  const retryAfter = Number(state.memoryRetryAfterCount[chatId]) || 0;
  if (retryAfter && total < retryAfter) return;
  if (retryAfter) delete state.memoryRetryAfterCount[chatId];
  // Summarize as soon as the first turn crosses the 500-message window. Later
  // updates are batched so the provider is not called after every reply.
  const batchSize = Number(chat.memorySummaryThrough) > 0 ? 10 : 1;
  if (uncovered >= batchSize) requestChatSummary(chatId, state.history, state.historyMessageBase, excludedThrough, false);
}

function shortFollowUp(text) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean);
  const value = String(text || "").trim();
  const continuationCue = /\b(?:it|that|this|those|they|them|he|she|same|earlier|previous|as you said|you mentioned|also|and then|what about|how about|what next|next step|more detail|continue|go on|why does that|how so)\b/i.test(value);
  return words.length <= 3 && /^(?:and|also|then|why|how|what next|next|more|continue|go on|same|that|it|this)\b/i.test(value) || (words.length <= 8 && continuationCue);
}

function memoryTokens(text) {
  const stop = new Set(["the", "and", "for", "with", "that", "this", "from", "have", "has", "was", "were", "are", "you", "your", "about", "into", "then", "what", "when", "where", "which", "their", "they", "them", "there", "here", "would", "could", "should", "please", "tell", "help", "user"]);
  return new Set((String(text || "").toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter(function (word) { return !stop.has(word); }));
}

function buildMemoryContext(query) {
  const active = state.chats.find(function (chat) { return chat.id === state.currentChatId; });
  const candidates = state.chats.filter(function (chat) {
    return chat.id !== state.currentChatId && !chat.hidden && String(chat.memorySummary || "").trim();
  });
  const queryTokens = memoryTokens(query);
  candidates.forEach(function (chat) {
    const summaryTokens = memoryTokens(chat.title + " " + chat.memorySummary);
    let overlap = 0;
    queryTokens.forEach(function (token) { if (summaryTokens.has(token)) overlap++; });
    chat._memoryScore = queryTokens.size ? overlap / Math.sqrt(queryTokens.size * Math.max(1, summaryTokens.size)) : 0;
  });
  candidates.sort(function (a, b) { return b._memoryScore - a._memoryScore || (Number(b.memorySummaryDate) || b.updatedAt) - (Number(a.memorySummaryDate) || a.updatedAt); });
  const selected = candidates.filter(function (chat) { return chat._memoryScore > 0.04; }).slice(0, 3);
  if (shortFollowUp(query) && candidates.length) {
    const newest = candidates.slice().sort(function (a, b) { return (Number(b.memorySummaryDate) || b.updatedAt) - (Number(a.memorySummaryDate) || a.updatedAt); })[0];
    if (newest && !selected.some(function (item) { return item.id === newest.id; })) selected.push(newest);
  }
  const blocks = [];
  if (active && active.memorySummary && Number(active.memorySummaryThrough) > state.historyMessageBase) {
    blocks.push("Earlier in this chat (historical summary): " + active.title + " — " + active.memorySummary);
  }
  selected.slice(0, 4).forEach(function (chat) {
    const date = new Date(Number(chat.memorySummaryDate) || chat.updatedAt).toLocaleDateString();
    blocks.push("Past chat (" + date + ", historical): " + chat.title + " — " + chat.memorySummary);
  });
  candidates.forEach(function (chat) { delete chat._memoryScore; });
  return blocks.join("\n").slice(0, 5200);
}

function buildLiveRecentContext() {
  const lines = [];
  let length = 0;
  for (let index = state.history.length - 1; index >= Math.max(0, state.history.length - CONTEXT_LIMIT); index--) {
    const message = state.history[index];
    let line = (message.role === "assistant" ? "Assistant: " : "User: ") + memoryMessageText(message);
    const remaining = 3600 - length;
    if (remaining <= 0) break;
    if (line.length > remaining) line = line.slice(0, remaining);
    lines.unshift(line);
    length += line.length + 1;
  }
  return lines.join("\n");
}

async function waitForPreviousChatMemory() {
  const pending = Object.keys(state.memoryRefreshes).map(function (id) { return state.memoryRefreshes[id]; });
  if (!pending.length) return;
  let timeout = 0;
  await Promise.race([
    Promise.allSettled(pending),
    new Promise(function (resolve) { timeout = window.setTimeout(resolve, 7000); })
  ]);
  window.clearTimeout(timeout);
}

function renderMemorySettings() {
  if (!el.memorySummaryList) return;
  el.memorySummaryList.replaceChildren();
  const summaries = state.chats.filter(function (chat) { return !chat.hidden && String(chat.memorySummary || "").trim(); });
  summaries.forEach(function (chat) {
    const item = document.createElement("article");
    item.className = "memory-summary-item";
    const copy = document.createElement("div");
    copy.className = "memory-summary-copy";
    const heading = document.createElement("strong");
    heading.textContent = chat.title;
    const date = document.createElement("small");
    date.textContent = Number(chat.memorySummaryDate) ? new Date(chat.memorySummaryDate).toLocaleDateString() : "Date unavailable";
    const summary = document.createElement("p");
    summary.textContent = chat.memorySummary;
    copy.append(heading, date, summary);
    const forget = document.createElement("button");
    forget.type = "button";
    forget.className = "secondary-button memory-forget-button";
    forget.textContent = "Forget";
    forget.setAttribute("aria-label", "Forget summary for " + chat.title);
    forget.addEventListener("click", function () {
      state.memoryEpochs[chat.id] = (Number(state.memoryEpochs[chat.id]) || 0) + 1;
      delete state.memoryRetryAfterCount[chat.id];
      chat.memorySummary = "";
      chat.memorySummaryDate = 0;
      chat.memorySummaryThrough = Number(chat.messageCount) || chat.messages.length;
      persistChatsNow();
      renderMemorySettings();
    });
    item.append(copy, forget);
    el.memorySummaryList.appendChild(item);
  });
  el.memorySummaryEmpty.hidden = summaries.length > 0;
  el.memoryClearAll.disabled = summaries.length === 0;
}

function clearMemorySummaries() {
  const summaries = state.chats.filter(function (chat) { return !chat.hidden && String(chat.memorySummary || "").trim(); });
  if (!summaries.length) return;
  if (!window.confirm("Forget all conversation summaries? Chat transcripts will remain, but these summaries will no longer be used across chats.")) return;
  state.chats.forEach(function (chat) {
    state.memoryEpochs[chat.id] = (Number(state.memoryEpochs[chat.id]) || 0) + 1;
    delete state.memoryRetryAfterCount[chat.id];
    chat.memorySummary = "";
    chat.memorySummaryDate = 0;
    chat.memorySummaryThrough = Number(chat.messageCount) || chat.messages.length;
  });
  if (state.currentChatId) saveActiveChat();
  persistChatsNow();
  renderMemorySettings();
  if (el.memorySummaryStatus) el.memorySummaryStatus.textContent = "All conversation summaries were forgotten.";
}

function persistChatsNow() {
  window.clearTimeout(state.chatPersistTimer);
  if (!state.saveChats) {
    try { sessionStorage.removeItem(SESSION_CHAT_KEY); } catch (_) {}
    return;
  }
  const payload = JSON.stringify({ chats: state.chats.slice(0, CHAT_LIMIT), activeId: state.currentChatId });
  try {
    localStorage.setItem(CHAT_STORAGE_KEY, payload);
  } catch (_) {
    state.saveChats = false;
    el.saveHistoryToggle.checked = false;
    try { localStorage.setItem("vyoion.saveChats", "no"); } catch (_) {}
    try { localStorage.removeItem(CHAT_STORAGE_KEY); } catch (_) {}
    try { sessionStorage.removeItem(SESSION_CHAT_KEY); } catch (_) {}
    updateChatStorageCopy();
    showToast("This device could not save chat history. Chats will clear when you refresh or close this page.");
  }
}

function queueChatPersist() {
  window.clearTimeout(state.chatPersistTimer);
  state.chatPersistTimer = window.setTimeout(persistChatsNow, 260);
}

function saveActiveChat() {
  if (!state.history.length) { renderChatList(); return; }
  if (!state.currentChatId) state.currentChatId = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : "chat-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  const chat = state.chats.find(function (item) { return item.id === state.currentChatId; });
  const messages = state.history.slice(-CONTEXT_LIMIT).map(function (message) {
    const saved = { role: message.role, text: String(message.text || "") };
    if (Array.isArray(message.attachments)) saved.attachments = message.attachments.filter(function (item) { return item && item.name; }).map(function (item) { return { name: String(item.name) }; });
    if (message.card && typeof message.card === "object") {
      try { saved.card = JSON.parse(JSON.stringify(message.card)); } catch (_) {}
    }
    return saved;
  });
  const updated = {
    id: state.currentChatId,
    title: chatTitleFromMessages(messages),
    messages: messages,
    updatedAt: Date.now(),
    archived: Boolean(chat && chat.archived),
    hidden: Boolean(chat && chat.hidden),
    messageCount: state.historyMessageBase + state.history.length,
    memorySummary: chat ? String(chat.memorySummary || "") : "",
    memorySummaryDate: chat ? Number(chat.memorySummaryDate) || 0 : 0,
    memorySummaryThrough: chat ? Number(chat.memorySummaryThrough) || 0 : 0
  };
  if (chat) Object.assign(chat, updated);
  else state.chats.unshift(updated);
  state.chats.sort(function (a, b) { return b.updatedAt - a.updatedAt; });
  state.chats = state.chats.slice(0, CHAT_LIMIT);
  renderChatList();
  queueChatPersist();
  maybeSummarizeOverflow(state.currentChatId);
}

function renderChatList() {
  if (!el.chatList) return;
  el.chatList.replaceChildren();
  const shownChats = state.chats.filter(function (chat) { return !chat.hidden; });
  const recentCount = shownChats.filter(function (chat) { return !chat.archived; }).length;
  const archivedCount = shownChats.filter(function (chat) { return chat.archived; }).length;
  const visibleChats = shownChats.filter(function (chat) { return state.chatView === "archived" ? chat.archived : !chat.archived; }).slice(0, CHAT_LIMIT);
  el.chatViewButtons.forEach(function (button) {
    const selected = button.dataset.chatView === state.chatView;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  });
  const selectedViewButton = state.chatView === "archived" ? "chat-view-archived" : "chat-view-recent";
  el.chatList.setAttribute("aria-labelledby", selectedViewButton);
  el.chatCount.textContent = String(shownChats.length);
  el.recentChatCount.textContent = String(recentCount);
  el.archivedChatCount.textContent = String(archivedCount);
  el.chatListEmpty.textContent = state.chatView === "archived" ? "No archived chats yet." : "Your chats will appear here.";
  visibleChats.forEach(function (chat) {
    const row = document.createElement("div");
    row.className = "chat-list-row" + (chat.id === state.currentChatId ? " active" : "");
    if (!state.knownChatIds.has(chat.id)) { row.classList.add("is-new"); row.style.setProperty("--i", String(Math.min(state.knownChatIds.size, 10))); }
    row.dataset.chatId = chat.id;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "chat-list-item";
    button.setAttribute("aria-current", chat.id === state.currentChatId ? "page" : "false");
    button.title = chat.title;
    const glyph = document.createElement("span");
    glyph.className = "chat-list-glyph";
    glyph.appendChild(svgIcon(chat.archived ? "i-archive" : "i-clock"));
    glyph.setAttribute("aria-hidden", "true");
    const title = document.createElement("span");
    title.className = "chat-list-title";
    title.textContent = chat.title;
    button.append(glyph, title);
    button.addEventListener("click", function () { openChat(chat.id); });
    const menuToggle = document.createElement("button");
    menuToggle.type = "button";
    menuToggle.className = "chat-action-toggle";
    menuToggle.appendChild(svgIcon("i-dots"));
    menuToggle.setAttribute("aria-label", "Actions for " + chat.title);
    menuToggle.setAttribute("aria-expanded", "false");
    const menu = document.createElement("div");
    menu.className = "chat-action-menu";
    menu.hidden = true;
    const primaryAction = document.createElement("button");
    primaryAction.type = "button";
    primaryAction.className = "chat-action-item";
    primaryAction.dataset.chatAction = chat.archived ? "restore" : "archive";
    primaryAction.textContent = chat.archived ? "Restore to recent" : "Archive chat";
    const deleteAction = document.createElement("button");
    deleteAction.type = "button";
    deleteAction.className = "chat-action-item danger-action";
    deleteAction.dataset.chatAction = "delete";
    deleteAction.textContent = "Delete chat";
    const hideAction = document.createElement("button");
    hideAction.type = "button"; hideAction.className = "chat-action-item"; hideAction.dataset.chatAction = "hide"; hideAction.textContent = "Hide chat";
    hideAction.addEventListener("click", function (event) { event.stopPropagation(); hideChat(chat.id); });
    menu.append(primaryAction, hideAction, deleteAction);
    menuToggle.addEventListener("click", function (event) {
      event.stopPropagation();
      const willOpen = menu.hidden;
      closeChatActionMenus();
      menu.hidden = !willOpen;
      menuToggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
      row.classList.toggle("menu-open", willOpen);
      if (willOpen) requestAnimationFrame(function () { menu.scrollIntoView({ block: "nearest", inline: "nearest" }); });
    });
    primaryAction.addEventListener("click", function (event) {
      event.stopPropagation();
      if (chat.archived) restoreChat(chat.id);
      else archiveChat(chat.id);
    });
    deleteAction.addEventListener("click", function (event) {
      event.stopPropagation();
      requestDeleteChat(chat.id);
    });
    row.append(button, menuToggle, menu);
    el.chatList.appendChild(row);
  });
  visibleChats.forEach(function (chat) { state.knownChatIds.add(chat.id); });
  el.chatListEmpty.hidden = visibleChats.length > 0;
  updateHistorySuggestion();
}

function closeChatActionMenus() {
  document.querySelectorAll(".chat-action-menu:not([hidden])").forEach(function (menu) {
    menu.hidden = true;
    const row = menu.closest(".chat-list-row");
    if (row) {
      row.classList.remove("menu-open");
      const toggle = row.querySelector(".chat-action-toggle");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
  });
}

function setChatView(view) {
  state.chatView = view === "archived" ? "archived" : "recent";
  state.knownChatIds = new Set();
  renderChatList();
}

function archiveChat(id) {
  const chat = state.chats.find(function (item) { return item.id === id; });
  if (!chat) return;
  if (state.busy && id === state.currentChatId) { closeChatActionMenus(); showToast("Stop the current reply before archiving this chat."); return; }
  chat.archived = true;
  closeChatActionMenus();
  if (id === state.currentChatId) {
    startNewChat();
  } else {
    renderChatList();
    persistChatsNow();
  }
  showToast("Chat archived. You can restore it from Archived.");
}

function restoreChat(id) {
  const chat = state.chats.find(function (item) { return item.id === id; });
  if (!chat) return;
  chat.archived = false;
  state.chatView = "recent";
  closeChatActionMenus();
  renderChatList();
  persistChatsNow();
  showToast("Chat restored to Recent.");
}

function requestDeleteChat(id) {
  if (state.busy && id === state.currentChatId) { closeChatActionMenus(); showToast("Stop the current reply before deleting this chat."); return; }
  if (!state.chats.some(function (chat) { return chat.id === id; })) return;
  state.pendingDeleteChatId = id;
  closeChatActionMenus();
  el.chatDeleteDialog.showModal();
  el.chatDeleteCancel.focus();
}

function deletePendingChat() {
  const id = state.pendingDeleteChatId;
  if (!id) return;
  const wasCurrent = id === state.currentChatId;
  state.chats = state.chats.filter(function (chat) { return chat.id !== id; });
  state.pendingDeleteChatId = "";
  el.chatDeleteDialog.close();
  if (wasCurrent) {
    state.currentChatId = "";
    state.history = [];
    state.historyMessageBase = 0;
    state.chatView = "recent";
    startNewChat();
  } else {
    renderChatList();
    persistChatsNow();
  }
  showToast("Conversation deleted.");
}

function openChat(id) {
  if (state.busy) { showToast("Stop the current reply before switching chats."); return; }
  const chat = state.chats.find(function (item) { return item.id === id; });
  if (!chat) return;
  if (id === state.currentChatId) return;
  document.body.classList.remove("mobile-history-open");
  el.mobileHistoryToggle.setAttribute("aria-expanded", "false");
  saveActiveChat();
  if (state.currentChatId && state.history.length) {
    const outgoingId = state.currentChatId;
    requestChatSummary(outgoingId, state.history, state.historyMessageBase, state.historyMessageBase + state.history.length, true);
  }
  persistChatsNow();
  state.currentChatId = chat.id;
  state.chatView = chat.archived ? "archived" : "recent";
  state.history = chat.messages.slice(-CONTEXT_LIMIT);
  state.historyMessageBase = Math.max(0, (Number(chat.messageCount) || chat.messages.length) - state.history.length);
  state.recentReportAttachments = [];
  state.attachments = [];
  renderAttachments();
  rerenderHistory(true);
  renderChatList();
  el.input.value = "";
  resizeInput();
  state.followConversation = true;
  requestAnimationFrame(function () { scrollConversationToLatest(true); });
}

function startNewChat() {
  if (state.busy) { showToast("Stop the current reply before starting a new chat."); return; }
  document.body.classList.remove("mobile-history-open");
  el.mobileHistoryToggle.setAttribute("aria-expanded", "false");
  saveActiveChat();
  if (state.currentChatId && state.history.length) {
    const outgoingId = state.currentChatId;
    requestChatSummary(outgoingId, state.history, state.historyMessageBase, state.historyMessageBase + state.history.length, true);
  }
  persistChatsNow();
  state.currentChatId = "";
  state.historyMessageBase = 0;
  state.chatView = "recent";
  state.history = [];
  state.recentReportAttachments = [];
  state.attachments = [];
  state.pendingUtilityFollowUp = null;
  renderAttachments();
  rerenderHistory();
  renderChatList();
  el.input.value = "";
  resizeInput();
  if (state.mode === "voice") { el.voiceState.textContent = "Ready to listen"; el.voiceHint.textContent = "Tap the microphone, then speak naturally."; }
  state.followConversation = true;
}

function setChatPersistence(enabled) {
  if (enabled) {
    state.saveChats = true;
    try { localStorage.setItem("vyoion.saveChats", "yes"); }
    catch (_) { state.saveChats = false; el.saveHistoryToggle.checked = false; showToast("Local history is unavailable in this browser."); return; }
    updateChatStorageCopy();
    saveActiveChat();
    persistChatsNow();
    showToast("New chats will be saved on this device.");
    return;
  }
  if (state.saveChats && !window.confirm("Turn off local chat saving and clear saved chat history from this PC?")) {
    el.saveHistoryToggle.checked = true;
    return;
  }
  state.saveChats = false;
  el.saveHistoryToggle.checked = false;
  try { localStorage.setItem("vyoion.saveChats", "no"); localStorage.removeItem(CHAT_STORAGE_KEY); } catch (_) {}
  try { sessionStorage.removeItem(SESSION_CHAT_KEY); } catch (_) {}
  updateChatStorageCopy();
  persistChatsNow();
  showToast("Local history is off. Chats will clear when you refresh or close this page.");
}

function showOnboardingStep(index) {
  const step = TOUR_STEPS[index];
  if (!step) return;
  state.onboardingIndex = index;
  el.onboardingStep.textContent = "A QUICK TOUR · " + (index + 1) + " OF " + TOUR_STEPS.length;
  el.onboardingTitle.textContent = step.title;
  el.onboardingDescription.textContent = step.description;
  el.onboardingNext.innerHTML = index === TOUR_STEPS.length - 1 ? "Done <svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-check\"/></svg>" : "Next <svg class=\"i\" aria-hidden=\"true\"><use href=\"#i-arrow-r\"/></svg>";
}

function showOnboarding() {
  let done = false;
  try { done = localStorage.getItem("vyoion.quickTourDone") === "yes"; } catch (_) {}
  if (done) return;
  showOnboardingStep(0);
  el.onboardingTip.hidden = false;
}

function finishOnboarding() {
  el.onboardingTip.hidden = true;
  try { localStorage.setItem("vyoion.quickTourDone", "yes"); } catch (_) {}
}

function hasAcceptedHealthDisclaimer() {
  try {
    if (localStorage.getItem("vyoion.healthDisclaimerAccepted") === "yes") return true;
  } catch (_) {}
  return document.cookie.split(";").some(function (entry) {
    return entry.trim() === "vyoion_health_disclaimer=yes";
  });
}

function initializeHealthDisclaimer() {
  if (hasAcceptedHealthDisclaimer()) { afterDisclaimer(); return; }

  function updateConfirmationState() {
    const confirmed = normalizeDisclaimerConfirmation(el.healthDisclaimerInput.value) === "i've understood";
    el.healthDisclaimerContinue.disabled = !confirmed;
    el.healthDisclaimerStatus.textContent = confirmed
      ? "Select Continue to start using vyoiōn."
      : "This confirmation appears once in this browser.";
  }

  el.healthDisclaimerInput.addEventListener("input", updateConfirmationState);
  el.healthDisclaimerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (normalizeDisclaimerConfirmation(el.healthDisclaimerInput.value) !== "i've understood") return;
    try { localStorage.setItem("vyoion.healthDisclaimerAccepted", "yes"); } catch (_) {}
    try { document.cookie = "vyoion_health_disclaimer=yes; Max-Age=315360000; Path=/; SameSite=Strict"; } catch (_) {}
    el.healthDisclaimer.close();
    afterDisclaimer();
  });
  el.healthDisclaimer.addEventListener("cancel", function (event) { event.preventDefault(); });
  el.healthDisclaimer.showModal();
  window.setTimeout(function () { el.healthDisclaimerInput.focus(); }, 40);
}

function setStatus(label, busy) {
  el.connectionLabel.textContent = label;
  el.statusDot.classList.toggle("busy", Boolean(busy));
}

function setThinkingLevel(level) {
  state.thinkingLevel = ["off", "low", "medium", "high"].includes(level) ? level : "off";
  el.thinkingValue.textContent = state.thinkingLevel === "medium" ? "Mid" : state.thinkingLevel[0].toUpperCase() + state.thinkingLevel.slice(1);
  el.thinkingOptions.forEach(function (button) {
    const selected = button.dataset.thinking === state.thinkingLevel;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  });
  el.thinkingMenu.open = false;
  try { localStorage.setItem("vyoion.thinkingLevel", state.thinkingLevel); } catch (_) {}
}

function openSettings() {
  el.keyInput.value = "";
  el.voiceGender.value = state.voiceGender;
  el.dialogStatus.textContent = "";
  el.dialogStatus.classList.remove("error");
  el.dialog.classList.remove("closing");
  if (!el.dialog.open) el.dialog.showModal();
  renderMemorySettings();
  renderProfileSettings();
  refreshMicrophoneDevices();
  refreshCameraDevices();
  if (!state.sharedApi) {
    refreshSavedKeys().then(function (result) {
      window.setTimeout(function () { (result.keys.length ? el.savedKeySelect : el.keyInput).focus(); }, 60);
    }).catch(function () { window.setTimeout(function () { el.keyInput.focus(); }, 60); });
  }
}

function setVoiceGender(gender, announce) {
  state.voiceGender = gender === "male" ? "male" : "female";
  el.voiceGender.value = state.voiceGender;
  try { localStorage.setItem("vyoion.voiceGender", state.voiceGender); } catch (_) {}
  if (announce) showToast("Narrator voice set to " + (state.voiceGender === "male" ? "masculine" : "feminine") + ".");
}

function microphoneConstraints() {
  const audio = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };
  if (state.microphoneDeviceId) audio.deviceId = { exact: state.microphoneDeviceId };
  const supported = navigator.mediaDevices && navigator.mediaDevices.getSupportedConstraints ? navigator.mediaDevices.getSupportedConstraints() : {};
  if (supported && supported.voiceIsolation) audio.voiceIsolation = true;
  return { audio: audio, video: false };
}

async function refreshMicrophoneDevices() {
  if (!el.microphoneSelect || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const microphones = devices.filter(function (device) { return device.kind === "audioinput"; });
    el.microphoneSelect.replaceChildren();
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "System default microphone";
    el.microphoneSelect.appendChild(defaultOption);
    if (state.microphoneDeviceId && !microphones.some(function (device) { return device.deviceId === state.microphoneDeviceId; })) {
      const unavailableOption = document.createElement("option");
      unavailableOption.value = state.microphoneDeviceId;
      unavailableOption.textContent = "Saved microphone (not available)";
      el.microphoneSelect.appendChild(unavailableOption);
    }
    microphones.forEach(function (device, index) {
      const option = document.createElement("option");
      option.value = device.deviceId;
      option.textContent = device.label || ("Microphone " + (index + 1));
      el.microphoneSelect.appendChild(option);
    });
    el.microphoneSelect.value = state.microphoneDeviceId;
  } catch (_) {
    el.microphoneSelect.replaceChildren();
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "System default microphone";
    el.microphoneSelect.appendChild(option);
  }
}

async function refreshCameraDevices() {
  if (!el.cameraSelect || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const cameras = devices.filter(function (device) { return device.kind === "videoinput" && device.deviceId; });
    el.cameraSelect.replaceChildren();
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "System default camera";
    el.cameraSelect.appendChild(defaultOption);
    if (state.cameraDeviceId && !cameras.some(function (device) { return device.deviceId === state.cameraDeviceId; })) {
      const unavailableOption = document.createElement("option");
      unavailableOption.value = state.cameraDeviceId;
      unavailableOption.textContent = "Saved camera (not available)";
      el.cameraSelect.appendChild(unavailableOption);
    }
    cameras.forEach(function (device, index) {
      const option = document.createElement("option");
      option.value = device.deviceId;
      option.textContent = device.label || ("Camera " + (index + 1));
      el.cameraSelect.appendChild(option);
    });
    el.cameraSelect.value = state.cameraDeviceId;
  } catch (_) {
    el.cameraSelect.replaceChildren();
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "System default camera";
    el.cameraSelect.appendChild(option);
  }
}

function setMicrophoneTestStatus(message, isError) {
  el.micTestStatus.textContent = message;
  el.micTestStatus.classList.toggle("error", Boolean(isError));
}

function stopMicrophoneTest(updateStatus) {
  if (state.micTestFrame) cancelAnimationFrame(state.micTestFrame);
  state.micTestFrame = 0;
  if (state.micTestStream) {
    state.micTestStream.getTracks().forEach(function (track) { track.stop(); });
    state.micTestStream = null;
  }
  if (state.micTestContext) {
    state.micTestContext.close().catch(function () {});
    state.micTestContext = null;
  }
  el.micTestButton.textContent = "Test microphone";
  el.micMeterFill.style.width = "0%";
  el.micMeter.setAttribute("aria-valuenow", "0");
  if (updateStatus) setMicrophoneTestStatus("Microphone test stopped. Test audio stays on this device.", false);
}

async function toggleMicrophoneTest() {
  if (state.micTestStream) { sfx("end"); stopMicrophoneTest(true); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setMicrophoneTestStatus("Microphone testing is not supported in this browser.", true);
    return;
  }
  el.micTestButton.disabled = true;
  setMicrophoneTestStatus("Waiting for microphone permission…", false);
  sfx("connecting");
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia(microphoneConstraints());
    state.micTestStream = stream;
    sfx("connected");
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Web Audio is unavailable.");
    const context = new AudioContextClass({ latencyHint: "interactive" });
    state.micTestContext = context;
    await context.resume();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.72;
    source.connect(analyser);
    await refreshMicrophoneDevices();
    el.micTestButton.textContent = "Stop test";
    setMicrophoneTestStatus("Speak to see the level. Test audio stays on this device.", false);
    const samples = new Uint8Array(analyser.fftSize);
    function animateMeter() {
      if (state.micTestContext !== context) return;
      analyser.getByteTimeDomainData(samples);
      let energy = 0;
      for (let i = 0; i < samples.length; i++) {
        const sample = (samples[i] - 128) / 128;
        energy += sample * sample;
      }
      const level = Math.min(100, Math.round(Math.sqrt(energy / samples.length) * 900));
      el.micMeterFill.style.width = level + "%";
      el.micMeter.setAttribute("aria-valuenow", String(level));
      state.micTestFrame = requestAnimationFrame(animateMeter);
    }
    animateMeter();
  } catch (error) {
    if (state.micTestStream) stopMicrophoneTest(false);
    else if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
    const message = error && error.name === "NotAllowedError"
      ? "Microphone access was blocked. Allow it in your browser to test this mic."
      : error && (error.name === "OverconstrainedError" || error.name === "NotFoundError")
        ? "That microphone is unavailable. Choose another microphone in Settings."
        : "Could not start the microphone test. Check the device and browser permissions.";
    setMicrophoneTestStatus(message, true);
  } finally {
    el.micTestButton.disabled = false;
  }
}

function microphoneStartError(error) {
  if (error && error.name === "NotAllowedError") return "Microphone access was blocked. Allow it in your browser, then start the live session again.";
  if (error && (error.name === "OverconstrainedError" || error.name === "NotFoundError")) return "The selected microphone is unavailable. Choose another microphone in Settings.";
  if (error && error.name === "NotReadableError") return "The microphone is busy or unavailable. Close other apps using it, then try again.";
  return error && error.message ? error.message : "Could not start the live conversation.";
}

function requestedVoiceGender(text) {
  const value = String(text || "").trim();
  if (!value || !/\bvoice\b|आवाज़|आवाज|awaaz|awaz/i.test(value)) return "";
  if (!/\b(use|switch|change|set|choose|select|speak|talk|want|prefer|make|please)\b|\b(bolo|bol|karo|chahiye)\b|बोलो|करो|चाहिए/i.test(value)) return "";
  if (/\b(?:not|don't|do not|never)\b.{0,22}\b(?:male|masculine|man|female|feminine|woman)\b/i.test(value)) return "";
  if (/\b(?:male|masculine|manly|man's|guy)\b|पुरुष|मर्दाना|आदमी|mardana/i.test(value)) return "male";
  if (/\b(?:female|feminine|girly|woman|lady)\b|महिला|स्त्री|लड़की|ladki|aurat/i.test(value)) return "female";
  return "";
}

function closeSettings() {
  if (!el.dialog.open || el.dialog.classList.contains("closing")) return;
  stopMicrophoneTest(false);
  el.dialog.classList.add("closing");
  window.setTimeout(function () {
    if (el.dialog.open) el.dialog.close();
    el.dialog.classList.remove("closing");
  }, 290);
}

async function saveKey(key, provider) {
  const response = await fetch("/api/key", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key: key, provider: provider || el.providerSelect.value || "gemini", baseUrl: (el.baseUrl && el.baseUrl.value || "").trim() })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(result.error || "Could not configure the local app.");
  state.keyReady = Boolean(result.configured);
  state.provider = String(result.provider || provider || "gemini");
  state.providerCapabilities = {};
  updateProviderCapabilities({});
  el.keyInput.value = "";
  await refreshSavedKeys(result.activeId);
  updateWelcome();
  return state.keyReady;
}

async function refreshSavedKeys(preferredId) {
  const response = await fetch("/api/keys", { cache: "no-store" });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(result.error || "Could not load saved API keys.");
  const keys = Array.isArray(result.keys) ? result.keys : [];
  const selectedId = preferredId || result.activeId || "";
  el.savedKeySelect.replaceChildren();
  if (!keys.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No saved keys yet";
    el.savedKeySelect.appendChild(option);
  } else {
    keys.forEach(function (profile, index) {
      const option = document.createElement("option");
      option.value = String(profile.id || "");
      const provider = String(profile.provider || "gemini");
      const providerName = ({ gemini: "Gemini", groq: "Groq", openrouter: "OpenRouter", openai: "OpenAI", anthropic: "Anthropic", custom: "Custom" })[provider] || "Gemini";
      option.textContent = providerName + " · " + String(profile.label || ("Saved key " + (index + 1)));
      el.savedKeySelect.appendChild(option);
    });
    if (keys.some(function (profile) { return String(profile.id) === selectedId; })) el.savedKeySelect.value = selectedId;
  }
  const activeProfile = keys.find(function (profile) { return String(profile.id) === (el.savedKeySelect.value || result.activeId || ""); });
  if (activeProfile) {
    state.provider = String(activeProfile.provider || "gemini");
    el.providerSelect.value = state.provider;
    if (el.baseUrl) el.baseUrl.value = String(activeProfile.baseUrl || "");
  }
  document.getElementById("forget-key").disabled = !el.savedKeySelect.value || state.sharedApi;
  return { keys: keys, activeId: result.activeId || "" };
}

async function selectSavedKey(id) {
  const response = await fetch("/api/key/select", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(result.error || "Could not select that saved key.");
  state.keyReady = Boolean(result.configured);
  state.provider = String(result.provider || "gemini");
  el.providerSelect.value = state.provider;
  await refreshSavedKeys(result.activeId);
  updateWelcome();
  return result;
}

async function removeSavedKey(id) {
  const response = await fetch("/api/key/remove", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id: id })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(result.error || "Could not remove that saved key.");
  state.keyReady = Boolean(result.configured);
  state.provider = String(result.provider || "gemini");
  await refreshSavedKeys(result.activeId);
  updateWelcome();
  return state.keyReady;
}

async function verifyKeyAccess(force) {
  const response = await fetch("/api/verify-key", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh: Boolean(force) })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok || !result.verified) {
    const error = new Error(result.error || "The key could not be verified.");
    error.invalidKey = response.status === 401 || response.status === 403;
    error.status = response.status;
    throw error;
  }
  state.modelCheck = { probed: result.probed === true, build: String(result.build || "old"), count: Array.isArray(result.models) ? result.models.length : 0, at: Date.now() };
  return { model: String(result.model || ""), modelChanged: result.modelChanged === true, models: Array.isArray(result.models) ? result.models : [], capabilities: result.capabilities || {} };
}

async function savedProfileHasModel() {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    if (!response.ok) return false;
    const result = await response.json();
    return Boolean(result.configured && String(result.model || "").trim());
  } catch (_) { return false; }
}

function renderProviderModels(models, selectedModel, emptyLabel) {
  state.providerModels = Array.isArray(models) ? models : [];
  el.modelSelect.replaceChildren();
  if (!state.providerModels.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = emptyLabel || "No text models found for this key";
    el.modelSelect.appendChild(option);
    el.modelSelect.disabled = true;
    renderModelMenu();
    return;
  }
  state.providerModels.forEach(function (model) {
    const option = document.createElement("option");
    option.value = String(model.id || "");
    const features = [];
    if (model.vision) features.push("image");
    if (model.pdf) features.push("PDF");
    option.textContent = String(model.name || model.id) + (features.length ? " · " + features.join(" + ") : " · text");
    el.modelSelect.appendChild(option);
  });
  el.modelSelect.disabled = state.sharedApi;
  if (selectedModel && state.providerModels.some(function (model) { return String(model.id) === selectedModel; })) el.modelSelect.value = selectedModel;
  else el.modelSelect.selectedIndex = 0;
  renderModelMenu();
}

function updateProviderCapabilities(capabilities) {
  state.providerCapabilities = capabilities || {};
  const configured = state.keyReady && !state.sharedApi;
  const thinkingUnavailable = configured && !state.providerCapabilities.thinking;
  el.thinkingMenu.classList.remove("is-unavailable");
  el.thinkingMenu.inert = false;
  el.thinkingTrigger.setAttribute("aria-disabled", "false");
  el.thinkingTrigger.title = thinkingUnavailable
    ? "This model may ignore the thinking setting and use its own default."
    : "Applies to written replies and single-frame questions. Live voice and video use their real-time mode.";
  if (el.voicePreferenceNote) {
    el.voicePreferenceNote.textContent = configured && !state.providerCapabilities.cloudSpeech
      ? "This provider does not offer cloud narration here. Spoken replies use your browser’s built-in voice when available. Live voice chat is available only when the selected provider supports it."
      : "Spoken replies use cloud narration and may add API usage charges. Hindi and Hinglish wording follows this voice choice; new live sessions use the selected voice too. You can also change it in chat.";
  }
  if (el.providerNote) {
    if (!configured) {
      el.providerNote.textContent = "Each saved key keeps its own provider and model. Unsupported modes are disabled after verification; availability depends on the selected model.";
    } else if (state.provider === "gemini") {
      el.providerNote.textContent = "Gemini supports live voice, live video, cloud narration, and thinking controls here. Image and PDF support depends on the selected model.";
    } else if (state.provider === "openrouter") {
      el.providerNote.textContent = "OpenRouter can parse PDFs for listed models; its file parser may add usage charges. Image input depends on the selected model. Live voice, live video, cloud narration, and thinking controls are unavailable here.";
    } else {
      el.providerNote.textContent = "Text chat and memory summaries are available. Live voice, live video, cloud narration, and thinking controls are unavailable for this provider; image and PDF support depends on the selected model.";
    }
  }
  const restrictions = {
    voice: !state.providerCapabilities.liveVoice,
    video: !state.providerCapabilities.liveVideo && !state.providerCapabilities.image
  };
  el.modeButtons.forEach(function (button) {
    const mode = button.dataset.mode;
    const unavailable = configured && Boolean(restrictions[mode]);
    button.disabled = unavailable;
    button.title = unavailable
      ? (mode === "voice" ? "Live voice is not available with this provider." : "This model does not support images or live video.")
      : "";
    button.setAttribute("aria-disabled", unavailable ? "true" : "false");
  });
  if (el.micToggle) {
    const unavailable = configured && !state.providerCapabilities.liveVoice;
    el.micToggle.disabled = unavailable;
    el.micToggle.title = unavailable ? "Live voice is not available with this provider." : "";
  }
  if (el.videoLiveToggle) {
    const unavailable = configured && !state.providerCapabilities.liveVideo;
    el.videoLiveToggle.dataset.providerDisabled = unavailable ? "true" : "false";
    el.videoLiveToggle.title = unavailable ? "Live video is not available with this provider; single-frame analysis may still work." : "";
    el.videoLiveToggle.disabled = unavailable || !state.cameraStream;
  }
  if (configured && state.liveMode === "voice" && !state.providerCapabilities.liveVoice) stopLiveSession();
  if (configured && state.liveMode === "video" && !state.providerCapabilities.liveVideo) stopLiveSession();
  const canAttachImage = !configured || Boolean(state.providerCapabilities.image);
  const canAttachPdf = !configured || Boolean(state.providerCapabilities.pdf);
  el.fileInput.accept = [canAttachPdf ? "application/pdf" : "", canAttachImage ? "image/jpeg,image/png,image/webp" : ""].filter(Boolean).join(",");
  el.attach.disabled = configured && !canAttachPdf && !canAttachImage;
  if (state.mode === "voice" && restrictions.voice && configured) setMode("text");
  if (state.mode === "video" && restrictions.video && configured) setMode("text");
}

async function selectProviderModel(model) {
  const response = await fetch("/api/model/select", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: model })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(result.error || "Could not select that model.");
  updateProviderCapabilities(result.capabilities || {});
  return result;
}

async function refreshKeyStatus() {
  let initialModel = "";
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    if (!response.ok) throw new Error("Local status unavailable");
    const result = await response.json();
    state.keyReady = Boolean(result.configured);
    state.sharedApi = Boolean(result.shared);
    state.provider = String(result.provider || "gemini");
    initialModel = String(result.model || "");
    el.providerSelect.value = state.provider;
    updateProviderCapabilities(result.capabilities || {});
  } catch (_) {
    state.keyReady = false;
    state.sharedApi = false;
  }
  el.keyForm.hidden = state.sharedApi;
  el.sharedApiNote.hidden = !state.sharedApi;
  el.keyShortcut.textContent = state.sharedApi ? "Cloud service" : "API key";
  if (!state.sharedApi) { try { await refreshSavedKeys(); } catch (_) {} }
  if (state.keyReady && !state.sharedApi) {
    try {
      const verification = await verifyKeyAccess();
      renderProviderModels(verification.models, initialModel || verification.model);
      state.keyReady = true;
      updateProviderCapabilities(verification.capabilities);
    } catch (error) {
      if (error && error.invalidKey) {
        state.keyReady = false;
        updateProviderCapabilities({});
        setStatus("API key needs attention", false);
      } else if (!initialModel) {
        state.keyReady = false;
        updateProviderCapabilities({});
        setStatus("Verify your API key to continue", false);
      }
      /* Network outages do not erase a locally saved key or its last verified model. */
    }
  }
  updateWelcome();
}

function showToast(message) {
  sfx("notify");
  el.toast.textContent = message;
  el.toast.classList.add("visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(function () { el.toast.classList.remove("visible"); }, 3000);
}

function setMode(mode) {
  const configured = state.keyReady && !state.sharedApi;
  if (configured && mode === "voice" && state.providerCapabilities && !state.providerCapabilities.liveVoice) {
    showToast("Live voice is not available with this provider. Text chat remains ready.");
    return;
  }
  if (configured && mode === "video" && state.providerCapabilities && !state.providerCapabilities.liveVideo && !state.providerCapabilities.image) {
    showToast("This model does not support image or live video input.");
    return;
  }
  if (state.liveMode && state.liveMode !== mode) stopLiveSession();
  state.mode = mode;
  el.workspace.classList.remove("mode-text", "mode-voice", "mode-video");
  el.workspace.classList.add("mode-" + mode);
  updateWelcome();
  el.modeButtons.forEach(function (button) {
    const selected = button.dataset.mode === mode;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
  if (mode === "text") {
    el.modeTitle.textContent = "Let’s make sense of it.";
    el.modeDescription.textContent = "Ask a question or bring a report. I’ll explain it in clear, everyday language.";
    el.input.placeholder = "Ask vyoiōn anything...";
  } else if (mode === "voice") {
    el.modeTitle.textContent = "Let’s talk it through.";
    el.modeDescription.textContent = "Talk naturally for a real-time, spoken conversation, or type below.";
    el.input.placeholder = "Type a message or start live voice chat...";
    updateVoiceCopy();
  } else {
    el.modeTitle.textContent = "Let’s look together.";
    el.modeDescription.textContent = "Preview your camera, then start a live conversation or ask about one frame.";
    el.input.placeholder = "Ask about the camera frame or type a question...";
  }
  if (mode !== "video") stopCamera();
  if (mode !== "voice") stopVoice();
  state.followConversation = true;
  requestAnimationFrame(function () {
    if (mode === "text" && !state.history.length) {
      el.workspace.scrollTop = 0;
      el.workspace.classList.remove("scrolled-content");
    } else {
      scrollConversationToLatest(true);
    }
    resizeOrb();
    if (mode === "voice" || mode === "video") ensureReactiveVisualLoop();
    else if (state.reactionFrame) {
      cancelAnimationFrame(state.reactionFrame);
      state.reactionFrame = 0;
      state.reactionLevel = 0;
      state.pointerX = 0;
      state.pointerY = 0;
    }
    if (mode === "voice" && state.orbDraw && !state.orbFrame) state.orbFrame = requestAnimationFrame(state.orbDraw);
  });
}

function updateWelcome() {
  const hasMessages = state.history.length > 0;
  el.workspace.classList.toggle("has-messages", hasMessages);
  el.welcome.hidden = hasMessages || state.mode !== "text";
  el.keyNotice.hidden = state.keyReady || hasMessages;
  el.chatPanelToggle.hidden = !hasMessages;
  applyConversationCollapsed();
}

const convoHidden = { text: false, voice: true, video: true };
function applyConversationCollapsed() {
  const collapsed = state.history.length > 0 && Boolean(convoHidden[state.mode]);
  el.workspace.classList.toggle("conversation-collapsed", collapsed);
  el.chatPanelToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  el.chatPanelToggle.querySelector("span").textContent = collapsed ? "Show chat" : "Hide chat";
}
function setConversationCollapsed(collapsed) {
  convoHidden[state.mode] = Boolean(collapsed);
  applyConversationCollapsed();
  return;
  el.workspace.classList.toggle("conversation-collapsed", Boolean(collapsed));
  el.chatPanelToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  el.chatPanelToggle.querySelector("span").textContent = collapsed ? "Show chat" : "Hide chat";
}

function safeMarkdown(text) {
  const escaped = String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const lines = escaped.split(/\r?\n/);
  let output = "";
  let inList = false;
  function closeList() { if (inList) output += "</ul>"; inList = false; }
  function inline(line) { return line.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); }
  lines.forEach(function (line) {
    const trimmed = line.trim();
    if (!trimmed) { closeList(); return; }
    if (/^#{1,3}\s+/.test(trimmed)) {
      closeList();
      output += "<h3>" + inline(trimmed.replace(/^#{1,3}\s+/, "")) + "</h3>";
      return;
    }
    if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) output += "<ul>";
      inList = true;
      output += "<li>" + inline(trimmed.replace(/^[-*]\s+/, "")) + "</li>";
      return;
    }
    closeList();
    output += "<p>" + inline(trimmed) + "</p>";
  });
  closeList();
  return output;
}

function renderMessage(message, options) {
  const opts = options || {};
  const item = document.createElement("article");
  item.className = "message " + (message.role === "user" ? "user" : "assistant");
  if (state.restoringHistory) {
    if (state.animateRestore) { item.classList.add("cascade"); item.style.setProperty("--i", String(Math.min(el.conversation.children.length, 14))); }
    else item.classList.add("restored");
  }
  if (message.justUpdated) { item.classList.add("updated"); delete message.justUpdated; }
  if (message.role !== "user") {
    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.appendChild(logoAvatar());
    avatar.setAttribute("aria-hidden", "true");
    item.appendChild(avatar);
  }
  const content = document.createElement("div");
  content.className = "message-content";
  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  if (opts.loading) item.classList.add("is-loading");
  if (opts.loading) {
    bubble.innerHTML = '<div class="typing-row"><span></span><span></span><span></span><b>vyoiōn is thinking</b></div>';
  } else if (message.role === "user") {
    bubble.textContent = message.text;
  } else {
    bubble.innerHTML = safeMarkdown(message.text);
  }
  content.appendChild(bubble);
  if (!opts.loading && message.card) content.appendChild(renderUtilityCard(message));
  (message.attachments || []).forEach(function (attachment) {
    const badge = document.createElement("div");
    badge.className = "message-attachment";
    badge.appendChild(svgIcon("i-file")); badge.appendChild(document.createTextNode(attachment.name));
    content.appendChild(badge);
  });
  if (!opts.loading && message.role !== "user") {
    const stamp = document.createElement("div");
    stamp.className = "message-stamp";
    stamp.textContent = "vyoiōn";
    content.appendChild(stamp);
  }
  if (!opts.loading) attachMessageActions(message, content, bubble);
  item.appendChild(content);
  el.conversation.appendChild(item);
  if (!opts.noScroll) scrollConversationToLatest(Boolean(opts.forceScroll));
  if (!opts.loading && !state.restoringHistory) {
    saveActiveChat();
    animatePet();
  }
  return { item: item, bubble: bubble, content: content };
}

function activeConversationScroller() {
  const c = el.conversation;
  if (state.mode !== "text" && c.scrollHeight > c.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(c).overflowY)) return c;
  return el.workspace;
}

function isNearConversationBottom(scroller) {
  return scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight <= 110;
}

function scrollConversationToLatest(force) {
  const scroller = activeConversationScroller();
  if (!force && !state.followConversation) return;
  // The workspace has smooth scrolling for manual navigation. Using that same
  // behavior for token-by-token updates leaves the pane temporarily above the
  // bottom, causing its scroll handler to disable follow mode mid-response.
  const previousBehavior = scroller.style.scrollBehavior;
  scroller.style.scrollBehavior = "auto";
  scroller.scrollTop = scroller.scrollHeight;
  scroller.style.scrollBehavior = previousBehavior;
  state.followConversation = true;
}

function updateConversationFollow(scroller) {
  state.followConversation = isNearConversationBottom(scroller);
  scroller.classList.toggle("scrolled-content", scroller.scrollTop > 36);
}

function renderConnectionError(message) {
  sfx("error");
  const item = document.createElement("article");
  item.className = "message connection-error";
  item.setAttribute("role", "alert");
  const icon = document.createElement("div");
  icon.className = "message-avatar connection-error-icon";
  icon.appendChild(svgIcon("i-alert"));
  icon.setAttribute("aria-hidden", "true");
  const content = document.createElement("div");
  content.className = "message-content";
  const bubble = document.createElement("div");
  bubble.className = "message-bubble connection-error-bubble";
  const title = document.createElement("strong");
  title.className = "connection-error-title";
  title.textContent = "Couldn’t get a reply";
  const detail = document.createElement("p");
  detail.className = "connection-error-detail";
  detail.textContent = message || "The cloud service could not complete this request. Please try again.";
  bubble.append(title, detail);
  content.appendChild(bubble);
  item.append(icon, content);
  el.conversation.appendChild(item);
  scrollConversationToLatest(true);
}

function utilityCardElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function addMapPreview(card, container) {
  const lat = Number(card.latitude);
  const lon = Number(card.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return;
  const south = Math.max(-85, lat - 0.025);
  const north = Math.min(85, lat + 0.025);
  const west = Math.max(-180, lon - 0.04);
  const east = Math.min(180, lon + 0.04);
  const map = document.createElement("iframe");
  map.className = "utility-map-frame";
  map.loading = "lazy";
  map.referrerPolicy = "no-referrer";
  map.title = "Map of " + (card.locationName || "the selected location");
  map.src = "https://www.openstreetmap.org/export/embed.html?bbox=" + [west, south, east, north].join(",") + "&layer=mapnik&marker=" + lat + "," + lon;
  container.appendChild(map);
  const link = document.createElement("a");
  link.className = "utility-map-link";
  link.href = "https://www.openstreetmap.org/?mlat=" + encodeURIComponent(lat) + "&mlon=" + encodeURIComponent(lon) + "#map=14/" + encodeURIComponent(lat) + "/" + encodeURIComponent(lon);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.append("Open larger map", svgIcon("i-arrow-ur"));
  container.appendChild(link);
}

function renderUtilityCard(message) {
  const data = message.card;
  const card = utilityCardElement("section", "utility-card utility-card-" + data.type);
  card.setAttribute("aria-label", data.title || "Information card");
  const heading = utilityCardElement("div", "utility-card-heading");
  const icon = utilityCardElement("span", "utility-card-icon");
  icon.appendChild(svgIcon(UTILITY_ICONS[data.icon] || "i-spark"));
  icon.setAttribute("aria-hidden", "true");
  const headingText = utilityCardElement("div", "utility-card-heading-text");
  headingText.appendChild(utilityCardElement("strong", "", data.title || "Details"));
  if (data.subtitle) headingText.appendChild(utilityCardElement("small", "", data.subtitle));
  heading.append(icon, headingText);
  card.appendChild(heading);

  if (data.type === "loading") {
    card.appendChild(utilityCardElement("p", "utility-card-copy utility-card-loading", data.subtitle || "Loading current information…"));
  } else if (data.type === "weatherPrompt" || data.type === "locationPrompt") {
    card.appendChild(utilityCardElement("p", "utility-card-copy", data.description || "Share a place name and I’ll look it up."));
    if (data.action) {
      const action = utilityCardElement("button", "utility-card-action", data.actionLabel || "Use my location");
      action.type = "button";
      action.addEventListener("click", function () {
        state.pendingUtilityFollowUp = null;
        resolveCurrentLocation(message, data.action);
      });
      card.appendChild(action);
    }
  } else if (data.type === "weather") {
    const current = utilityCardElement("div", "weather-current");
    const weatherGlyph = utilityCardElement("span", "weather-emoji");
    weatherGlyph.appendChild(svgIcon(WEATHER_ICONS[data.weatherIcon] || "i-w-partly"));
    current.appendChild(weatherGlyph);
    const reading = utilityCardElement("div", "weather-reading");
    reading.appendChild(utilityCardElement("strong", "weather-temperature", data.temperature + "°C"));
    reading.appendChild(utilityCardElement("span", "", data.condition || "Current conditions"));
    current.appendChild(reading);
    card.appendChild(current);
    const grid = utilityCardElement("div", "utility-stat-grid");
    [
      ["Feels like", data.apparent + "°C"],
      ["Humidity", data.humidity + "%"],
      ["Wind", data.wind + " km/h"],
      ["Today", data.low + "° / " + data.high + "°"]
    ].forEach(function (entry) {
      const stat = utilityCardElement("div", "utility-stat");
      stat.append(utilityCardElement("small", "", entry[0]), utilityCardElement("strong", "", entry[1]));
      grid.appendChild(stat);
    });
    card.appendChild(grid);
    card.appendChild(utilityCardElement("div", "utility-card-attribution", "Open-Meteo forecast model · " + (data.updated || "latest available conditions")));
    const refresh = utilityCardElement("button", "utility-card-action", "Refresh weather");
    refresh.type = "button";
    refresh.addEventListener("click", function () { refreshWeatherMessage(message, data); });
    card.appendChild(refresh);
  } else if (data.type === "clock") {
    card.dataset.timezone = data.timezone || "local";
    const clock = utilityCardElement("strong", "clock-time", "");
    clock.dataset.timezone = data.timezone || "local";
    const date = utilityCardElement("div", "clock-date", "");
    date.dataset.timezone = data.timezone || "local";
    card.append(clock, date);
    card.appendChild(utilityCardElement("div", "utility-card-attribution", data.locationName ? "Local time · " + data.locationName : "Your device’s local time"));
    updateClockCard(card);
    if (!state.clockTimer) state.clockTimer = window.setInterval(updateVisibleClocks, 1000);
  } else if (data.type === "location" || data.type === "map") {
    card.appendChild(utilityCardElement("p", "utility-location-name", data.locationName || "Selected location"));
    card.appendChild(utilityCardElement("div", "utility-coordinates", Number(data.latitude).toFixed(4) + "°, " + Number(data.longitude).toFixed(4) + "°"));
    addMapPreview(data, card);
    card.appendChild(utilityCardElement("div", "utility-card-attribution", "Map data © OpenStreetMap contributors · Place search by Open-Meteo / GeoNames"));
  }
  return card;
}

function updateClockCard(card) {
  const now = new Date();
  const timeZone = card.dataset.timezone || "local";
  const resolvedZone = timeZone === "local" ? (Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC") : timeZone;
  const options = timeZone === "local" ? {} : { timeZone: timeZone };
  const timeNode = card.querySelector(".clock-time");
  const dateNode = card.querySelector(".clock-date");
  try {
    timeNode.textContent = new Intl.DateTimeFormat("en-US", Object.assign({ hour: "numeric", minute: "2-digit", second: "2-digit" }, options)).format(now);
    const dateText = new Intl.DateTimeFormat("en-US", Object.assign({ weekday: "long", year: "numeric", month: "long", day: "numeric" }, options)).format(now);
    let offset = "GMT";
    try { offset = new Intl.DateTimeFormat("en-US", { timeZone: resolvedZone, timeZoneName: "longOffset" }).formatToParts(now).find(function (part) { return part.type === "timeZoneName"; }).value; } catch (_) {}
    dateNode.textContent = dateText + " · " + offset;
  } catch (_) {
    timeNode.textContent = new Intl.DateTimeFormat().format(now);
    dateNode.textContent = "Local device time · GMT";
  }
}

function updateVisibleClocks() {
  document.querySelectorAll(".clock-time").forEach(function (node) {
    const card = node.closest(".utility-card");
    if (card) { card.dataset.timezone = node.dataset.timezone || "local"; updateClockCard(card); }
  });
}

function identifyUtilityRequest(text) {
  const normalized = String(text || "").trim();
  const explicitCurrentLocation = /\bwhere\s+am\s+i\b|\bmy\s+(?:current\s+)?location\b|\bmeri?\s+location\b|\bmera\s+location\b|\bmy\s+aas\s+paas\b|\bmere\s+(?:aas\s+paas|paas)\b|\bmain\s+kahan\s+hoon\b|मेरी\s+लोकेशन|मेरा\s+लोकेशन|मैं\s+कहाँ\s+हूँ/i.test(normalized);
  const currentAreaReference = /\bnear\s+me\b|\baround\s+me\b|\bhere\b|\bwhere\s+i\s+am\b|\bin\s+my\s+area\b|\bmy\s+(?:country|city)\b/i.test(normalized);
  const asksForLocalInfo = /\b(?:weather|forecast|rain|sunny|mausam|time|clock|date|map|maps|directions|location)\b|मौसम|बारिश|समय|वक़्त|नक्शा|रास्ता/i.test(normalized);
  const currentLocation = explicitCurrentLocation || (currentAreaReference && asksForLocalInfo);
  if (currentLocation) {
    if (/\b(?:weather|forecast|rain|sunny|mausam)\b|मौसम|बारिश/i.test(normalized)) return { type: "weather", current: true };
    if (/\b(?:time|clock|samay|waqt)\b|समय|वक़्त/i.test(normalized)) return { type: "clock", current: true };
    if (/\bmap|directions\b|नक्शा|रास्ता/i.test(normalized)) return { type: "map", current: true };
    return { type: "location", current: true };
  }
  if (/\b(?:weather|forecast|rainfall|rainy|sunny|snowfall|mausam)\b|मौसम|बारिश/i.test(normalized)) return { type: "weather", place: extractUtilityPlace(normalized) };
  if (/\bwhat(?:'s| is)\s+(?:the\s+)?time\b|\bwhat\s+time\s+is\s+it\b|\b(?:current|local)\s+time\b|\btime\s+(?:now|in|at|for)\b|\bclock(?:\s+(?:now|in|at|for))?\b|\b(?:tell|show|give)\s+(?:me|my)\s+(?:the\s+)?(?:current\s+)?time\b|\bwhat(?:'s| is)\s+(?:the\s+)?date\b|\bdate\s+(?:in|at|for|here)\b|\b(?:samay|waqt)\b|\b(?:kya\s+)?time\s+(?:hai|hua)\b|समय|वक़्त/i.test(normalized) || /^\s*(?:time|clock|date)\s*[?!.]*\s*$/i.test(normalized)) return { type: "clock", place: extractUtilityPlace(normalized) };
  if (/\bmap\b|\bmaps\b|\bdirections\b|\bnaksha\b|नक्शा|नक्शे|रास्ता/i.test(normalized)) return { type: "map", place: extractUtilityPlace(normalized) };
  if (/\bwhere\s+is\s+[^?]+|\blocation\s+(?:of|for)\s+[^?]+/i.test(normalized)) return { type: "location", place: extractUtilityPlace(normalized) };
  return null;
}

function pendingUtilityType() {
  if (state.pendingUtilityFollowUp && state.pendingUtilityFollowUp.type) return state.pendingUtilityFollowUp.type;
  const last = state.history[state.history.length - 1];
  if (!last || last.role !== "assistant") return null;
  if (last.card && (last.card.type === "weatherPrompt" || last.card.type === "locationPrompt")) return last.card.action || (last.card.type === "weatherPrompt" ? "weather" : null);
  if (!/\b(?:which|what)\s+(?:city|country|place)|\bwhere\s+should\s+i\s+(?:check|look)|\bwhat\s+city\s+or\s+country\b/i.test(last.text || "")) return null;
  for (let i = state.history.length - 2; i >= 0; i--) {
    const prior = state.history[i];
    if (prior.role !== "user") continue;
    const intent = identifyUtilityRequest(prior.text || "");
    return intent && !intent.place && !intent.current ? intent.type : null;
  }
  return null;
}

function resolveUtilityFollowUpIntent(text, consume) {
  const type = pendingUtilityType();
  if (!type) return null;
  const value = String(text || "").trim().replace(/[.!?]+$/, "").trim();
  if (!value || value.length > 80) return null;
  if (/^(?:use\s+(?:my\s+)?(?:current\s+)?location|(?:my\s+)?current\s+location|my\s+location|near\s+me|here)$/i.test(value)) {
    if (consume !== false) state.pendingUtilityFollowUp = null;
    return { type: type, current: true };
  }
  if (identifyUtilityRequest(value) || /\b(?:i|me|my|you|we|they|he|she|it|can|could|would|should|what|why|how|when|where|tell|show|give|please|thanks|thank|no|not|yes|yeah|okay|ok|sure|hello|hi|hey|stop|skip|cancel)\b/i.test(value)) return null;
  if (!/^[\p{L}\p{M}\p{N}\s,.'’()\-]+$/u.test(value)) return null;
  if (consume !== false) state.pendingUtilityFollowUp = null;
  return { type: type, place: value };
}

function extractUtilityPlace(text) {
  const value = String(text || "");
  const possessiveMatch = value.match(/^\s*(.+?)\s+(?:ka|ki|ke|का|की|के)\s+(?:weather|mausam|time|samay|समय|map|maps|location|मौसम|नक्शा)(?=\s|[?.!]|$)/i);
  if (possessiveMatch) return possessiveMatch[1].replace(/^(?:what(?:'s| is)\s+)?/i, "").replace(/\s+/g, " ").trim().replace(/[,.]+$/, "");
  const whereMatch = value.match(/\bwhere\s+is\s+(.+?)(?:[?.!]|$)/i);
  if (whereMatch) return whereMatch[1].replace(/\b(?:today|tomorrow|tonight|now|please|thanks|thank you)\b.*$/i, "").replace(/\s+/g, " ").trim().replace(/[,.]+$/, "");
  const weatherMatch = value.match(/(?:weather|forecast|mausam|मौसम)\s+(?:like\s+)?(?:in|at|for|near)?\s*(.+?)(?:[?.!]|$)/i);
  if (weatherMatch) return weatherMatch[1].replace(/\b(?:today|tomorrow|tonight|now|please|thanks|thank you|batao|bataye|bataiye|kaisa hai|kaisi hai|kaise hai|kya hai)\b.*$/i, "").replace(/\s+/g, " ").trim().replace(/[,.]+$/, "");
  const match = value.match(/\b(?:in|at|near|for|of|to|around)\s+(.+?)(?:[?.!]|$)/i);
  if (!match) return "";
  return match[1].replace(/\b(?:today|tomorrow|tonight|now|right now|please|thanks|thank you)\b.*$/i, "").replace(/\s+/g, " ").trim().replace(/[,.]+$/, "");
}

function weatherDescription(code) {
  const map = {
    0: ["Clear sky", "☀️"], 1: ["Mostly clear", "🌤️"], 2: ["Partly cloudy", "⛅"], 3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"], 48: ["Rime fog", "🌫️"], 51: ["Light drizzle", "🌦️"], 53: ["Drizzle", "🌦️"], 55: ["Heavy drizzle", "🌧️"],
    56: ["Freezing drizzle", "🌧️"], 57: ["Heavy freezing drizzle", "🌧️"], 61: ["Light rain", "🌧️"], 63: ["Rain", "🌧️"], 65: ["Heavy rain", "🌧️"],
    66: ["Freezing rain", "🌧️"], 67: ["Heavy freezing rain", "🌧️"], 71: ["Light snow", "🌨️"], 73: ["Snow", "🌨️"], 75: ["Heavy snow", "❄️"],
    77: ["Snow grains", "🌨️"], 80: ["Light showers", "🌦️"], 81: ["Rain showers", "🌧️"], 82: ["Heavy showers", "⛈️"],
    85: ["Snow showers", "🌨️"], 86: ["Heavy snow showers", "❄️"], 95: ["Thunderstorm", "⛈️"], 96: ["Thunderstorm with hail", "⛈️"], 99: ["Severe thunderstorm with hail", "⛈️"]
  };
  return map[Number(code)] || ["Conditions unavailable", "🌡️"];
}

async function fetchJson(url, signal) {
  const requestController = new AbortController();
  let timedOut = false;
  const timeout = window.setTimeout(function () {
    timedOut = true;
    requestController.abort();
  }, 6500);
  const abortRequest = function () { requestController.abort(); };
  if (signal) {
    if (signal.aborted) abortRequest();
    else signal.addEventListener("abort", abortRequest, { once: true });
  }
  try {
    const response = await fetch(url, { cache: "no-store", signal: requestController.signal });
    if (!response.ok) throw new Error("The location service returned an error.");
    return await response.json();
  } catch (error) {
    if (signal && signal.aborted) throw new Error("Response stopped.");
    if (timedOut) throw new Error("The location service took too long to respond. Check your internet connection and try again.");
    if (error && error.message === "The location service returned an error.") throw error;
    throw new Error("I couldn’t reach the location service. Check your internet connection and try again.");
  } finally {
    window.clearTimeout(timeout);
    if (signal) signal.removeEventListener("abort", abortRequest);
  }
}

async function searchUtilityPlace(query, signal) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "5");
  url.searchParams.set("language", "en");
  const payload = await fetchJson(url.toString(), signal);
  const results = payload.results || [];
  const exactName = String(query || "").split(",")[0].trim().toLocaleLowerCase();
  const result = results.find(function (item) { return String(item.name || "").toLocaleLowerCase() === exactName; }) || results[0];
  if (!result) throw new Error("I couldn’t find that place. Try a city and country, such as “Pune, India”.");
  const placeNames = [result.name, result.admin1 && result.admin1 !== result.name ? result.admin1 : "", result.country].filter(Boolean);
  const uniquePlaceNames = placeNames.filter(function (name, index) { return placeNames.findIndex(function (candidate) { return candidate.toLocaleLowerCase() === name.toLocaleLowerCase(); }) === index; });
  return {
    latitude: Number(result.latitude),
    longitude: Number(result.longitude),
    timezone: result.timezone || "local",
    locationName: uniquePlaceNames.join(", ")
  };
}

function requestCurrentPosition() {
  return new Promise(function (resolve, reject) {
    if (!navigator.geolocation) { reject(new Error("This browser does not provide location access.")); return; }
    navigator.geolocation.getCurrentPosition(function (position) {
      resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude, timezone: "local", locationName: "Your current location" });
    }, function (error) {
      reject(new Error(error.code === 1 ? "Location access was blocked. Allow location access in your browser, then ask again." : "I couldn’t get your location. Check the device’s location settings and try again."));
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
}

async function resolveTimezone(place, signal) {
  if (place.timezone && place.timezone !== "local") return place.timezone;
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set("current", "temperature_2m");
  url.searchParams.set("timezone", "auto");
  const payload = await fetchJson(url.toString(), signal);
  if (!payload.timezone) throw new Error("I couldn’t determine the local time zone for that location.");
  return payload.timezone;
}

async function fetchWeather(place, signal) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m");
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_probability_max");
  url.searchParams.set("forecast_days", "1");
  url.searchParams.set("timezone", place.timezone && place.timezone !== "local" ? place.timezone : "auto");
  url.searchParams.set("timeformat", "unixtime");
  const payload = await fetchJson(url.toString(), signal);
  const current = payload.current || {};
  const daily = payload.daily || {};
  const condition = weatherDescription(current.weather_code);
  const timezone = payload.timezone || place.timezone || "UTC";
  const dataTimestamp = Number(current.time);
  const updated = Number.isFinite(dataTimestamp)
    ? new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "numeric", minute: "2-digit", timeZoneName: "longOffset" }).format(new Date(dataTimestamp * 1000))
    : "time unavailable";
  return {
    type: "weather", title: "Weather", subtitle: place.locationName,
    locationName: place.locationName,
    latitude: place.latitude, longitude: place.longitude, timezone: timezone,
    temperature: Math.round(Number(current.temperature_2m)),
    apparent: Math.round(Number(current.apparent_temperature)),
    humidity: Math.round(Number(current.relative_humidity_2m)),
    wind: Math.round(Number(current.wind_speed_10m)),
    low: Math.round(Number(daily.temperature_2m_min && daily.temperature_2m_min[0])),
    high: Math.round(Number(daily.temperature_2m_max && daily.temperature_2m_max[0])),
    condition: condition[0], weatherIcon: condition[1], updated: "Model data at " + updated,
    precipitation: daily.precipitation_probability_max && daily.precipitation_probability_max[0]
  };
}

function updateUtilityMessage(message, text, card) {
  message.text = text || "";
  message.card = card || null;
  message.justUpdated = true;
  rerenderHistory();
}

async function refreshWeatherMessage(message, previousData) {
  const place = {
    latitude: previousData.latitude,
    longitude: previousData.longitude,
    timezone: previousData.timezone,
    locationName: previousData.locationName
  };
  updateUtilityMessage(message, "", { type: "loading", title: "Refreshing weather", icon: "🌦", subtitle: "Fetching the latest available model data" });
  try { updateUtilityMessage(message, "", await fetchWeather(place)); }
  catch (error) { updateUtilityMessage(message, error.message || "I couldn’t refresh the weather right now.", null); }
}

async function resolveCurrentLocation(message, action, signal) {
  message.text = "";
  message.card = { type: "loading", title: "Finding your location", icon: "⌖", subtitle: "Waiting for your permission" };
  rerenderHistory();
  try {
    const place = await requestCurrentPosition();
    if (signal && signal.aborted) throw new Error("Response stopped.");
    if (action === "weather") updateUtilityMessage(message, "", await fetchWeather(place, signal));
    else if (action === "clock") {
      const timezone = await resolveTimezone(place, signal);
      updateUtilityMessage(message, "", { type: "clock", title: "Local time", icon: "◷", ...place, timezone });
    } else updateUtilityMessage(message, "", { type: action === "map" ? "map" : "location", title: action === "map" ? "Map" : "Your location", icon: action === "map" ? "⌖" : "◎", ...place });
  } catch (error) {
    updateUtilityMessage(message, error.message, null);
  }
}

async function runUtilityRequest(intent, message, signal) {
  try {
    if (signal && signal.aborted) throw new Error("Response stopped.");
    if (intent.place) state.pendingUtilityFollowUp = null;
    if (intent.type === "clock" && (intent.current || !intent.place)) {
      await resolveCurrentLocation(message, "clock", signal);
      return;
    }
    if (intent.current) {
      state.pendingUtilityFollowUp = { type: intent.type };
      const weather = intent.type === "weather";
      const title = weather ? "Where should I check the weather?" : intent.type === "clock" ? "Where should I check the time?" : "Find your current location";
      const description = weather
        ? "Tell me a city or country, or choose your current location. I won’t use device location unless you press the button and allow it."
        : intent.type === "clock"
          ? "Tell me a city or country, or choose your current location. I’ll show its local time with the GMT offset."
          : "Choose the button to share your current location with this app. Your browser will ask before sharing it.";
      updateUtilityMessage(message, "", { type: weather ? "weatherPrompt" : "locationPrompt", title: title, icon: weather ? "🌦" : intent.type === "clock" ? "◷" : "⌖", description: description, action: intent.type, actionLabel: "Use my location" });
      return;
    }
    if (intent.type === "weather" && !intent.place && !intent.current) {
      state.pendingUtilityFollowUp = { type: intent.type };
      updateUtilityMessage(message, "", { type: "weatherPrompt", title: "Where should I check the weather?", icon: "🌦", description: "Tell me a city or country, or choose your current location. I won’t use device location unless you press the button and allow it.", action: "weather", actionLabel: "Use my location" });
      return;
    }
    if ((intent.type === "map" || intent.type === "location") && !intent.place && !intent.current) {
      state.pendingUtilityFollowUp = { type: intent.type };
      const title = intent.type === "map" ? "Find a place" : "Look up a place";
      updateUtilityMessage(message, "", { type: "locationPrompt", title: title, icon: "⌖", description: "Add a city or place name, or choose your current location.", action: intent.type, actionLabel: "Use my location" });
      return;
    }
    const place = await searchUtilityPlace(intent.place, signal);
    if (signal && signal.aborted) throw new Error("Response stopped.");
    if (intent.type === "weather") updateUtilityMessage(message, "", await fetchWeather(place, signal));
    else if (intent.type === "clock") {
      const timezone = await resolveTimezone(place, signal);
      updateUtilityMessage(message, "", { type: "clock", title: "Local time", icon: "◷", ...place, timezone });
    }
    else updateUtilityMessage(message, "", { type: intent.type === "map" ? "map" : "location", title: intent.type === "map" ? "Map" : "Location", icon: "⌖", ...place });
  } catch (error) {
    updateUtilityMessage(message, error.message || "I couldn’t load that information right now.", null);
  }
}

function handleUtilityRequest(text, attachments, userMessage, onComplete, intentOverride) {
  if (attachments.length) return false;
  const intent = intentOverride || identifyUtilityRequest(text);
  if (!intent) return false;
  const assistantMessage = { role: "assistant", text: "", card: { type: "loading", title: "Getting details", icon: "✦", subtitle: "Checking current information" } };
  state.history.push(assistantMessage);
  renderMessage(assistantMessage);
  updateWelcome();
  state.stopRequested = false;
  const controller = new AbortController();
  state.activeChatController = controller;
  setBusy(true, intent.type === "weather" ? "Checking the weather…" : intent.type === "clock" ? "Checking local time…" : "Finding that place…");
  runUtilityRequest(intent, assistantMessage, controller.signal).finally(function () {
    if (state.activeChatController === controller) state.activeChatController = null;
    state.stopRequested = false;
    setBusy(false);
    if (typeof onComplete === "function") onComplete();
  });
  return true;
}

function instantGreeting(text) {
  const value = String(text || "").trim();
  if (/^(?:नमस्ते|नमस्कार|हाय|हेलो|हैलो)[!,.?\s]*$/u.test(value)) return "Namaste! Bataiye, main kaise help karun?";
  if (/^(?:what(?:'|’)s\s+up|wassup|what\s+is\s+up|sup|yo)(?:\s+bro)?[!,.?\s]*$/i.test(value)) return "Hey! What can I help with?";
  if (!/^(?:hi|hello|hey|hiya|heya|good morning|good afternoon|good evening|namaste|namaskar|salaam)(?:\s+vyoiōn)?[!,.?\s]*$/i.test(value)) return "";
  if (/^(?:namaste|namaskar|salaam)/i.test(value)) return "Namaste! Batao, main kaise help karun?";
  return "Hi! How can I help?";
}

function showInstantExchange(text, reply, speak) {
  const userMessage = { role: "user", text: text, attachments: [] };
  const assistantMessage = { role: "assistant", text: reply };
  state.history.push(userMessage, assistantMessage);
  renderMessage(userMessage, { forceScroll: true });
  const rendered = renderMessage(assistantMessage);
  if (speak && state.mode === "voice") speakReply(reply, rendered.bubble);
  updateWelcome();
}

function rerenderHistory(animated) {
  state.restoringHistory = true;
  state.animateRestore = Boolean(animated);
  el.conversation.replaceChildren();
  state.history.forEach(function (message) { renderMessage(message, { noScroll: true }); });
  state.restoringHistory = false;
  state.animateRestore = false;
  updateWelcome();
  renderChatList();
  if (state.history.length) saveActiveChat();
  requestAnimationFrame(function () {
    // In text mode the workspace also contains the welcome screen. Scrolling an
    // empty conversation to its bottom clips the heading and logo on startup.
    if (state.mode === "text" && !state.history.length) {
      el.workspace.scrollTop = 0;
      state.followConversation = true;
      el.workspace.classList.remove("scrolled-content");
      return;
    }
    scrollConversationToLatest(true);
  });
}

function resizeInput() {
  el.input.style.height = "auto";
  const contentHeight = el.input.scrollHeight;
  const maxHeight = Math.min(220, Math.max(96, Math.floor(window.innerHeight * .32)));
  el.input.style.height = Math.min(contentHeight, maxHeight) + "px";
  el.input.style.overflowY = contentHeight > maxHeight ? "auto" : "hidden";
  syncComposerReserve();
}

function syncComposerReserve() {
  if (!el.appShell || !el.composerArea) return;
  const reserve = Math.ceil(el.composerArea.getBoundingClientRect().height + 24);
  el.appShell.style.setProperty("--composer-reserve", reserve + "px");
}

function setSidebarCollapsed(collapsed, savePreference) {
  collapsed = Boolean(collapsed);
  el.appShell.classList.toggle("sidebar-collapsed", collapsed);
  el.sidebarToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  el.sidebarToggle.setAttribute("aria-label", collapsed ? "Show sidebar" : "Hide sidebar");
  el.sidebarToggle.title = collapsed ? "Show sidebar" : "Hide sidebar";
  el.sidebar.inert = collapsed;
  if (savePreference) {
    try {
      if (collapsed) localStorage.setItem(SIDEBAR_COLLAPSED_KEY, "yes");
      else localStorage.removeItem(SIDEBAR_COLLAPSED_KEY);
    } catch (_) {}
  }
  if (collapsed && document.body.classList.contains("mobile-history-open")) {
    document.body.classList.remove("mobile-history-open");
    el.mobileHistoryToggle.setAttribute("aria-expanded", "false");
  }
  requestAnimationFrame(function () {
    syncComposerReserve();
    resizeOrb();
    if (state.followConversation) scrollConversationToLatest(true);
  });
}

function toggleSidebar() {
  setSidebarCollapsed(!el.appShell.classList.contains("sidebar-collapsed"), true);
}

function renderAttachments() {
  el.attachmentList.replaceChildren();
  state.attachments.forEach(function (attachment, index) {
    const chip = document.createElement("div");
    chip.className = "attachment-chip";
    const icon = document.createElement("b");
    icon.textContent = attachment.mimeType === "application/pdf" ? "PDF" : "IMG";
    const name = document.createElement("span");
    name.textContent = attachment.name;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.setAttribute("aria-label", "Remove " + attachment.name);
    remove.appendChild(svgIcon("i-x"));
    remove.addEventListener("click", function () {
      state.attachments.splice(index, 1);
      renderAttachments();
    });
    chip.append(icon, name, remove);
    el.attachmentList.appendChild(chip);
  });
}

function readFileAsBase64(file) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onload = function () {
      const result = String(reader.result || "");
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = function () { reject(new Error("Could not read " + file.name)); };
    reader.readAsDataURL(file);
  });
}

function selectFiles(files) {
  const selectedFiles = Array.from(files || []);
  const hasUsableFile = selectedFiles.some(function (file) {
    const extension = file.name.toLowerCase().split(".").pop();
    const mimeType = file.type || ({ pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" })[extension] || "";
    return mimeType === "application/pdf" || ["image/jpeg", "image/png", "image/webp"].includes(mimeType);
  });
  if (hasUsableFile && (state.liveReady || state.liveConnecting || state.liveMode)) {
    stopLiveSession();
    showToast("Live chat ended so I can review the file without overlapping audio.");
  }
  selectedFiles.forEach(async function (file) {
    const extension = file.name.toLowerCase().split(".").pop();
    const mimeType = file.type || ({ pdf: "application/pdf", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" })[extension] || "";
    const allowed = mimeType === "application/pdf" || ["image/jpeg", "image/png", "image/webp"].includes(mimeType);
    if (!allowed) { showToast("Choose a PDF, JPG, PNG, or WebP file."); return; }
    if (state.keyReady && !state.sharedApi && state.providerCapabilities) {
      if (mimeType === "application/pdf" && !state.providerCapabilities.pdf) { showToast("The selected model cannot read PDFs. Choose a PDF-capable model in Settings."); return; }
      if (mimeType !== "application/pdf" && !state.providerCapabilities.image) { showToast("The selected model cannot read images. Choose a vision-capable model in Settings."); return; }
    }
    const currentSize = state.attachments.reduce(function (total, item) { return total + item.size; }, 0);
    if (file.size > 12 * 1024 * 1024 || currentSize + file.size > 12 * 1024 * 1024) {
      showToast("Keep all attachments together under 12 MB for this portable app.");
      return;
    }
    try {
      const data = await readFileAsBase64(file);
      state.attachments.push({ name: file.name, mimeType: mimeType, size: file.size, data: data });
      renderAttachments();
    } catch (error) { showToast(error.message); }
  });
  el.fileInput.value = "";
}

function buildContents(currentAttachments) {
  const contents = state.history.slice(-CONTEXT_LIMIT).map(function (message) {
    let text = message.text || "";
    if (message.role === "user" && Array.isArray(message.attachments) && message.attachments.length && !state.recentReportAttachments.length && !(currentAttachments && currentAttachments.length)) {
      text += "\n[The previous file was not stored in chat history. Ask the user to attach it again before interpreting its contents.]";
    }
    if (!text && message.card) {
      const card = message.card;
      if (card.type === "weather") text = "Weather card shown: " + card.locationName + ", " + card.temperature + "°C, " + card.condition + ", feels like " + card.apparent + "°C, humidity " + card.humidity + "%, wind " + card.wind + " km/h, today's low/high " + card.low + "°/" + card.high + "°.";
      else if (card.type === "clock") text = "Clock card shown: " + (card.locationName || "local device time") + ", timezone " + (card.timezone || "local") + ".";
      else if (card.type === "map" || card.type === "location") text = "Location card shown: " + card.locationName + " at " + card.latitude + ", " + card.longitude + ".";
      else if (card.type === "weatherPrompt") text = "Asked the user whether to use current location for weather, or provide a city.";
      else if (card.type === "locationPrompt") text = "Asked the user to provide a place name or choose current location.";
    }
    return { role: message.role === "assistant" ? "model" : "user", parts: [{ text: text }] };
  });
  if (currentAttachments && currentAttachments.length && contents.length) {
    const latest = contents[contents.length - 1];
    currentAttachments.forEach(function (attachment) {
      latest.parts.push({ inlineData: { mimeType: attachment.mimeType, data: attachment.data } });
    });
  }
  return contents;
}

function shouldReuseReportContext(text) {
  if (!state.recentReportAttachments.length) return false;
  return /\b(?:it|this|that|these|those|them|above|report|results?|lab|marker|value|finding|solution|answer|recommend(?:ation)?|medicine|medication|treatment|dose|next steps?|what should i|what do i|how do i|and then|so what|based on|explain|elaborate|continue|more detail)\b/i.test(String(text || ""));
}

function apiErrorMessage(payload, status) {
  if (payload && typeof payload.error === "string") return payload.error;
  if (status === 400) return "The cloud service rejected the request settings. Check the app configuration and try again.";
  if (status === 403) return "The saved API key was rejected or does not have access. Update or verify it in app settings.";
  if (status === 401) return "Add your cloud API key in settings and try again.";
  if (status === 404) return "The cloud service is not available to this key. Check the key’s API access in settings.";
  if (status === 429) return "The cloud service is receiving too many requests right now. Please wait a moment and try again.";
  if (status === 413) return "Those files are too large to send together. Try fewer or smaller files.";
  if (status === 502) return "The app could not connect to the cloud service. Check your internet connection and try again.";
  if (status >= 500) return "The cloud service is temporarily unavailable. Please try again shortly.";
  return "I couldn’t reach the cloud service. Check your internet connection and try again.";
}

async function streamResponse(contents, onText, onSlow, memoryContext) {
  const url = "/api/chat";
  function visibleText(chunk) {
    const geminiParts = ((((chunk.candidates || [])[0] || {}).content || {}).parts || []);
    if (geminiParts.length) return geminiParts.filter(function (part) { return part.text && !part.thought; }).map(function (part) { return part.text; }).join("");
    const choice = (((chunk.choices || [])[0] || {}).delta || {});
    if (typeof choice.content === "string") return choice.content;
    if (Array.isArray(choice.content)) return choice.content.map(function (part) { return part && (part.text || (part.type === "text" && part.text)) || ""; }).join("");
    if (chunk.type === "content_block_delta" && chunk.delta && chunk.delta.type === "text_delta") return String(chunk.delta.text || "");
    if (chunk.type === "response.output_text.delta" || chunk.type === "output_text.delta") return String(chunk.delta || "");
    return "";
  }
  function chunkError(chunk) {
    if (!chunk) return "";
    if (chunk.error) return String(chunk.error.message || chunk.error.type || "The provider could not complete this request.");
    if (chunk.type === "error" && chunk.error) return String(chunk.error.message || "The provider could not complete this request.");
    if (chunk.type === "response.failed" && chunk.response && chunk.response.error) return String(chunk.response.error.message || "The provider could not complete this request.");
    return "";
  }
  async function requestAtLevel(thinkingLevel) {
    if (state.stopRequested) {
      const stopped = new Error("Response stopped.");
      stopped.name = "AbortError";
      throw stopped;
    }
    const controller = new AbortController();
    state.activeChatController = controller;
    syncComposerAction();
    let started = false;
    const timer = window.setTimeout(function () {
      if (started) return;
      onSlow();
    }, 3000);
    function markStarted() {
      if (!started) {
        started = true;
        window.clearTimeout(timer);
        setStatus("Reply in progress…", true);
      }
    }
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: withStyleNote(contents), profileContext: profileContext(), thinkingLevel: thinkingLevel, voiceGender: state.voiceGender, spokenReply: state.mode === "voice", feature: state.mode, memoryContext: memoryContext || "" }),
        signal: controller.signal
      });
      if (!response.ok) {
        let payload = {};
        try { payload = await response.json(); } catch (_) {}
        const failure = new Error(apiErrorMessage(payload, response.status));
        failure.status = response.status;
        throw failure;
      }
      if (!response.body) {
        const payload = await response.json();
        const text = visibleText(payload);
        markStarted();
        onText(text);
        return text;
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let output = "";
      let finished = false;
      while (!finished) {
        const read = await reader.read();
        finished = read.done;
        buffer += decoder.decode(read.value || new Uint8Array(), { stream: !finished });
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() || "";
        for (const event of events) {
          const dataLines = event.split(/\r?\n/).filter(function (line) { return line.startsWith("data:"); });
          if (!dataLines.length) continue;
          const raw = dataLines.map(function (line) { return line.slice(5).trim(); }).join("\n");
          if (!raw || raw === "[DONE]") continue;
          let chunk;
          try { chunk = JSON.parse(raw); } catch (_) { continue; }
          const errorMessage = chunkError(chunk);
          if (errorMessage) throw new Error(errorMessage);
          const delta = visibleText(chunk);
          if (delta) {
            markStarted();
            output += delta;
            onText(output);
          }
        }
      }
      if (buffer.trim()) {
        const dataLines = buffer.split(/\r?\n/).filter(function (line) { return line.startsWith("data:"); });
        if (dataLines.length) {
          try {
            const chunk = JSON.parse(dataLines.map(function (line) { return line.slice(5).trim(); }).join("\n"));
            const errorMessage = chunkError(chunk);
            if (errorMessage) throw new Error(errorMessage);
            const delta = visibleText(chunk);
            if (delta) { markStarted(); output += delta; onText(output); }
          } catch (_) {}
        }
      }
      if (!output) throw new Error("The cloud service returned an empty response. Please try again.");
      return output;
    } catch (error) {
      if (state.stopRequested) {
        const stopped = new Error("Response stopped.");
        stopped.name = "AbortError";
        throw stopped;
      }
      throw error;
    } finally {
      window.clearTimeout(timer);
      if (state.activeChatController === controller) state.activeChatController = null;
      syncComposerAction();
      controller.abort();
    }
  }
  if (!state.noThinking) state.noThinking = new Set();
  const thinkKey = String(state.provider) + "|" + String(el.modelSelect.value || "");
  const firstLevel = state.noThinking.has(thinkKey) ? "none" : state.thinkingLevel;
  try {
    return await requestAtLevel(firstLevel);
  } catch (error) {
    if (firstLevel !== "none" && error && error.status === 400 && /think|reasoning/i.test(String(error.message))) {
      state.noThinking.add(thinkKey);
      showToast("This model has no thinking setting, so it used its default.");
      return requestAtLevel("none");
    }
    throw error;
  }
}

function withStyleNote(contents) {
  try {
    const last = contents[contents.length - 1];
    if (!last || last.role !== "user") return contents;
    const said = (last.parts || []).map(function (part) { return part.text || ""; }).join(" ").trim();
    if (said.length < 14) return contents;
    if (/^(hi+|hey+|hello+|yo+|sup|thanks?|thank you|ok(ay)?|cool|bye)\b[\s\S]{0,24}$/i.test(said)) return contents;
    const note = "(Style note for the assistant: after answering, end with one to three specific follow-up questions about my situation, as plain sentences with no heading or list. Do not mention this note.)";
    const copy = contents.slice(0, -1);
    copy.push({ role: last.role, parts: (last.parts || []).concat([{ text: note }]) });
    return copy;
  } catch (_) { return contents; }
}

function dropUnavailableModel(error) {
  if (!error || (error.status !== 404 && error.status !== 429)) return;
  const id = String(el.modelSelect.value || "");
  if (!id || state.providerModels.length < 2) return;
  const gone = state.providerModels.find(function (model) { return String(model.id) === id; });
  state.providerModels = state.providerModels.filter(function (model) { return String(model.id) !== id; });
  Array.from(el.modelSelect.options).forEach(function (option) { if (option.value === id) option.remove(); });
  const next = state.providerModels[0];
  renderModelMenu();
  if (!next) return;
  selectProviderModel(String(next.id)).then(function () {
    el.modelSelect.value = String(next.id);
    renderModelMenu();
    showToast(String((gone && gone.name) || id) + " is not responding, so I switched to " + String(next.name || next.id) + ".");
  }).catch(function () {});
}

function syncComposerAction() {
  const canStop = Boolean(state.busy || state.speechRequestController || state.speechAudio || state.browserSpeechActive || (window.speechSynthesis && window.speechSynthesis.speaking));
  el.send.hidden = canStop;
  el.send.disabled = state.busy;
  el.stop.hidden = !canStop;
  el.stop.disabled = state.stopRequested;
}

function setBusy(busy, label) {
  state.busy = busy;
  syncComposerAction();
  el.composerArea.classList.toggle("is-busy", busy);
  if (busy) {
    setStatus(label || "Connecting to the cloud…", true);
    if (state.mode === "voice") updateVoiceCopy();
  } else if (state.speechRequestController || state.speechAudio || state.browserSpeechActive) {
    setStatus(state.speechRequestController && !state.speechAudio ? "Preparing spoken reply…" : "Speaking reply…", true);
    if (state.mode === "voice") updateVoiceCopy();
  } else {
    setStatus("Ready when you are", false);
    if (state.mode === "voice") updateVoiceCopy();
  }
}

function stopResponse() {
  if (state.speechRequestController || state.speechAudio || state.browserSpeechActive || (window.speechSynthesis && window.speechSynthesis.speaking)) {
    stopNarration();
    showToast("Response stopped.");
    return;
  }
  if (state.busy && !state.activeChatController && !state.stopRequested) {
    state.stopRequested = true;
    syncComposerAction();
    setStatus("Stopping response…", true);
    return;
  }
  if (!state.busy || !state.activeChatController || state.stopRequested) return;
  state.stopRequested = true;
  syncComposerAction();
  setStatus("Stopping response…", true);
  if (state.activeChatController) state.activeChatController.abort();
}

async function sendMessage(explicitText, frameAttachment) {
  if (state.busy) return;
  const text = typeof explicitText === "string" ? explicitText.trim() : el.input.value.trim();
  const attachments = frameAttachment ? [frameAttachment].concat(state.attachments) : state.attachments.slice();
  if (!text && !attachments.length) return;
  if (attachments.length) {
    if (state.liveReady || state.liveConnecting || state.liveMode) stopLiveSession();
    stopNarration();
  }
  const messageText = text || "Please look at this image and explain anything visible that may help me understand it.";
  const voiceRequest = attachments.length ? "" : requestedVoiceGender(messageText);
  if (voiceRequest) {
    setVoiceGender(voiceRequest, false);
    if (typeof explicitText !== "string" || text === el.input.value.trim()) { el.input.value = ""; resizeInput(); }
    const reply = "Got it. I’ll use a " + (voiceRequest === "male" ? "masculine" : "feminine") + " voice from now on.";
    showInstantExchange(messageText, reply, true);
    return;
  }
  const directUtilityIntent = !attachments.length && identifyUtilityRequest(messageText);
  const followUpUtilityIntent = !attachments.length && !directUtilityIntent ? resolveUtilityFollowUpIntent(messageText, false) : null;
  const utilityIntent = directUtilityIntent || followUpUtilityIntent;
  if (state.liveConnecting) { showToast("Wait for the live session to connect, then try again."); return; }
  if (utilityIntent && state.liveReady) stopLiveSession();
  if (directUtilityIntent || followUpUtilityIntent || (!followUpUtilityIntent && !attachments.length)) state.pendingUtilityFollowUp = null;
  const greeting = !attachments.length && !state.liveReady ? instantGreeting(messageText) : "";
  if (greeting) {
    if (typeof explicitText !== "string" || text === el.input.value.trim()) { el.input.value = ""; resizeInput(); }
    showInstantExchange(messageText, greeting);
    return;
  }
  const reportContextAttachments = !attachments.length && !utilityIntent && shouldReuseReportContext(messageText)
    ? state.recentReportAttachments
    : [];
  if (!state.keyReady && !utilityIntent && !(await serverHasKey())) {
    openSettings();
    el.dialogStatus.textContent = "Add your cloud API key to start chatting.";
    return;
  }
  if (state.liveReady && !attachments.length && text && !utilityIntent) {
    if (!sendLiveInput({ text: text })) { showToast("The live session is reconnecting. Try again in a moment."); return; }
    const liveUserMessage = { role: "user", text: text, attachments: [] };
    state.history.push(liveUserMessage);
    renderMessage(liveUserMessage, { forceScroll: true });
    updateWelcome();
    if (typeof explicitText !== "string" || text === el.input.value.trim()) { el.input.value = ""; resizeInput(); }
    return;
  }
  if (state.liveReady && attachments.length) stopLiveSession();
  if (typeof explicitText !== "string" || text === el.input.value.trim()) {
    el.input.value = "";
    resizeInput();
  }
  const attachmentLabels = attachments.map(function (item) { return { name: item.name }; });
  const userMessage = { role: "user", text: messageText, attachments: attachmentLabels };
  if (attachments.length) state.recentReportAttachments = attachments.slice();
  state.history.push(userMessage);
  state.attachments = [];
  renderAttachments();
  renderMessage(userMessage, { forceScroll: true });
  sfx("send");
  updateWelcome();
  if (utilityIntent && handleUtilityRequest(text || messageText, attachments, userMessage, null, utilityIntent)) return;
  const apiContents = buildContents(attachments.length ? attachments : reportContextAttachments);
  const pending = renderMessage({ role: "assistant", text: "" }, { loading: true });
  state.stopRequested = false;
  const thinkingLabel = state.thinkingLevel === "medium" ? "Mid" : state.thinkingLevel[0].toUpperCase() + state.thinkingLevel.slice(1);
  setBusy(true, "Replying with " + thinkingLabel + " thinking…");
  let slowTimerFired = false;
  let partialAnswer = "";
  try {
      const pendingMemory = Object.keys(state.memoryRefreshes).length > 0;
      if (pendingMemory) setStatus("Bringing forward details from your previous chat…", true);
      await waitForPreviousChatMemory();
      if (state.stopRequested) { const stopped = new Error("Response stopped."); stopped.name = "AbortError"; throw stopped; }
      const memoryContext = buildMemoryContext(messageText);
      const answer = await streamResponse(apiContents, function (partial) {
      partialAnswer = partial;
      pending.bubble.className = "message-bubble";
      pending.bubble.innerHTML = safeMarkdown(partial);
      scrollConversationToLatest();
    }, function () {
      slowTimerFired = true;
      setStatus("Still connecting…", true);
      if (state.mode === "voice") el.voiceState.textContent = "Still connecting to vyoiōn…";
    }, memoryContext);
    pending.item.remove();
    const assistantMessage = { role: "assistant", text: answer };
    state.history.push(assistantMessage);
    if (state.mode === "voice") {
      const rendered = renderMessage({ role: "assistant", text: "" });
      speakReply(answer, rendered.bubble);
    } else {
      renderMessage(assistantMessage);
      if (state.mode === "text") sfx("incoming");
    }
  } catch (error) {
    if (state.stopRequested) {
      pending.item.remove();
      if (partialAnswer.trim()) {
        const partialMessage = { role: "assistant", text: partialAnswer };
        state.history.push(partialMessage);
        renderMessage(partialMessage);
      }
      showToast("Response stopped.");
      return;
    }
    pending.item.remove();
    const message = error && error.message ? error.message : "Something went wrong. Please try again.";
    renderConnectionError(message);
    dropUnavailableModel(error);
    showToast(slowTimerFired ? "The connection took longer than usual." : "Couldn’t get a reply. See the connection notice.");
    if (state.mode === "voice") { el.voiceState.textContent = "I couldn’t connect"; el.voiceHint.textContent = message; }
  } finally {
    state.activeChatController = null;
    state.stopRequested = false;
    setBusy(false);
  }
}

function clearChat() {
  startNewChat();
}

function setCameraLive(live, note) {
  el.cameraFrame.classList.toggle("is-live", live);
  el.cameraStatus.classList.toggle("live", live);
  el.cameraTitle.textContent = live ? "Camera preview is on" : "Camera preview";
  el.cameraStart.hidden = live;
  el.cameraStop.hidden = !live;
  el.analyzeFrame.disabled = !live;
  el.cameraNote.textContent = note || (live ? "Preview only. Video is shared only while live chat is connected or when you send a frame." : "Your camera stays off until you turn it on.");
  el.cameraNote.classList.remove("error");
  if (el.videoLiveToggle) {
    el.videoLiveToggle.disabled = el.videoLiveToggle.dataset.providerDisabled === "true" || (!live && !state.liveConnecting && state.liveMode !== "video");
    el.videoLiveToggle.textContent = state.liveMode === "video" ? "End live video chat" : "Start live video chat";
  }
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    el.cameraNote.textContent = "Camera preview needs a modern browser with camera access.";
    el.cameraNote.classList.add("error");
    return;
  }
  try {
    stopCamera();
    sfx("connecting");
    const video = state.cameraDeviceId ? { deviceId: { exact: state.cameraDeviceId } } : { facingMode: "user" };
    const stream = await navigator.mediaDevices.getUserMedia({ video: video, audio: false });
    state.cameraStream = stream;
    el.cameraVideo.srcObject = stream;
    await el.cameraVideo.play();
    await refreshCameraDevices();
    setCameraLive(true, "Preview only. Video is shared only while live chat is connected or when you send a frame.");
    sfx("connected");
  } catch (error) {
    sfx("error");
    const message = error && error.name === "NotAllowedError" ? "Camera access was not allowed. You can still type or attach an image." : "Could not start the camera. Check that it is connected and not in use.";
    el.cameraNote.textContent = message;
    el.cameraNote.classList.add("error");
  }
}

function stopCamera() {
  if (state.liveMode === "video") stopLiveSession();
  if (state.cameraStream) {
    sfx("end");
    state.cameraStream.getTracks().forEach(function (track) { track.stop(); });
    state.cameraStream = null;
  }
  if (el.cameraVideo) el.cameraVideo.srcObject = null;
  if (el.cameraFrame) setCameraLive(false, "Your camera stays off until you turn it on.");
  if (el.videoPanel && el.videoPanel.classList.contains("fullscreen-fallback")) exitFallbackFullscreen();
  if (document.fullscreenElement === el.videoPanel && document.exitFullscreen) document.exitFullscreen().catch(function () {});
}

function toggleCameraFullscreen() {
  if (el.videoPanel.classList.contains("fullscreen-fallback")) exitFallbackFullscreen();
  else enterFallbackFullscreen();
}

function syncFullscreenButton() {
  const active = document.fullscreenElement === el.videoPanel || el.videoPanel.classList.contains("fullscreen-fallback");
  const label = el.cameraFullscreen.querySelector("span");
  if (label) label.textContent = active ? "Restore size" : "Full screen";
  el.cameraFullscreen.title = active ? "Restore camera size" : "Full screen camera";
  el.cameraFullscreen.setAttribute("aria-label", active ? "Restore camera size" : "Full screen camera");
}

function enterFallbackFullscreen() {
  if (!state.fullscreenPlaceholder) {
    state.fullscreenPlaceholder = document.createComment("video-panel-position");
    el.videoPanel.parentNode.insertBefore(state.fullscreenPlaceholder, el.videoPanel);
    document.body.appendChild(el.videoPanel);
  }
  el.videoPanel.classList.add("fullscreen-fallback");
  syncFullscreenButton();
}

function exitFallbackFullscreen() {
  el.videoPanel.classList.remove("fullscreen-fallback");
  if (state.fullscreenPlaceholder && state.fullscreenPlaceholder.parentNode) {
    state.fullscreenPlaceholder.parentNode.insertBefore(el.videoPanel, state.fullscreenPlaceholder);
    state.fullscreenPlaceholder.remove();
  }
  state.fullscreenPlaceholder = null;
  syncFullscreenButton();
}

function captureFrame() {
  if (!state.cameraStream || !el.cameraVideo.videoWidth) return null;
  const canvas = document.createElement("canvas");
  const maxWidth = 1400;
  const scale = Math.min(1, maxWidth / el.cameraVideo.videoWidth);
  canvas.width = Math.round(el.cameraVideo.videoWidth * scale);
  canvas.height = Math.round(el.cameraVideo.videoHeight * scale);
  const context = canvas.getContext("2d", { alpha: false });
  context.drawImage(el.cameraVideo, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.84);
  return { name: "Camera frame", mimeType: "image/jpeg", data: dataUrl.slice(dataUrl.indexOf(",") + 1) };
}

function sendLiveInput(input) {
  if (!state.liveSocket || !state.liveReady || state.liveSocket.readyState !== WebSocket.OPEN) return false;
  state.liveSocket.send(JSON.stringify({ realtimeInput: input }));
  return true;
}

function pcmBase64(input, sampleRate) {
  const ratio = sampleRate / 16000;
  const sampleCount = Math.floor(input.length / ratio);
  const pcm = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.max(start + 1, Math.min(input.length, Math.floor((i + 1) * ratio)));
    let total = 0;
    for (let j = start; j < end; j++) total += input[j];
    const sample = Math.max(-1, Math.min(1, total / (end - start)));
    pcm[i] = sample < 0 ? sample * 32768 : sample * 32767;
  }
  const bytes = new Uint8Array(pcm.buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x4000) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + 0x4000, bytes.length)));
  }
  return window.btoa(binary);
}

async function startLiveAudioCapture(stream) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) throw new Error("Live voice needs a browser with Web Audio support.");
  const context = state.audioContext || new AudioContextClass({ latencyHint: "interactive" });
  state.audioContext = context;
  await context.resume();
  if (!context.createScriptProcessor) throw new Error("This browser does not support live microphone audio.");
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = 0.7;
  state.analyser = analyser;
  state.analyserData = new Uint8Array(analyser.fftSize);
  source.connect(analyser);

  const processor = context.createScriptProcessor(2048, 1, 1);
  processor.onaudioprocess = function (event) {
    if (!state.liveReady || state.liveUtilityTurnPending || !state.liveSocket || state.liveSocket.readyState !== WebSocket.OPEN) return;
    const audio = event.inputBuffer.getChannelData(0);
    const encoded = pcmBase64(audio, context.sampleRate);
    sendLiveInput({ audio: { data: encoded, mimeType: "audio/pcm;rate=16000" } });
  };
  const silentGain = context.createGain();
  silentGain.gain.value = 0;
  source.connect(processor);
  processor.connect(silentGain);
  silentGain.connect(context.destination);
  state.audioProcessor = processor;
  state.silentGain = silentGain;
}

function ensureOutputAnalyser(context) {
  if (!context || !context.createAnalyser) return null;
  if (state.outputAnalyserContext === context && state.outputAnalyser) return state.outputAnalyser;
  const analyser = context.createAnalyser();
  analyser.fftSize = 256;
  analyser.smoothingTimeConstant = .78;
  analyser.connect(context.destination);
  state.outputAnalyser = analyser;
  state.outputAnalyserData = new Uint8Array(analyser.fftSize);
  state.outputAnalyserContext = context;
  return analyser;
}

function connectAnalyzedOutput(source, context) {
  const analyser = ensureOutputAnalyser(context);
  if (!analyser) { source.connect(context.destination); return false; }
  source.connect(analyser);
  return true;
}

async function attachSpeechAnalyser(audio) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass || !audio) return false;
  const context = new AudioContextClass();
  try {
    const source = context.createMediaElementSource(audio);
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = .78;
    source.connect(analyser);
    analyser.connect(context.destination);
    await context.resume();
    state.speechAudioContext = context;
    state.speechAnalyser = analyser;
    state.speechAnalyserData = new Uint8Array(analyser.fftSize);
    return true;
  } catch (error) {
    context.close().catch(function () {});
    throw error;
  }
}

function clearSpeechAnalyser() {
  const context = state.speechAudioContext;
  state.speechAudioContext = null;
  state.speechAnalyser = null;
  state.speechAnalyserData = null;
  if (context && context.state !== "closed") context.close().catch(function () {});
}

function readAudioLevel(analyser, data) {
  if (!analyser || !data) return 0;
  analyser.getByteTimeDomainData(data);
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    const sample = (data[i] - 128) / 128;
    sum += sample * sample;
  }
  return Math.min(.78, Math.sqrt(sum / data.length) * 4.1);
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
}

function ensureReactiveVisualLoop() {
  if (state.reactionFrame || prefersReducedMotion() || (state.mode !== "voice" && state.mode !== "video")) return;
  function frame(now) {
    state.reactionFrame = 0;
    if (state.mode !== "voice" && state.mode !== "video") {
      state.reactionLevel = 0;
      state.pointerX = 0;
      state.pointerY = 0;
      return;
    }
    const elapsed = state.reactionLastFrame ? Math.min(48, now - state.reactionLastFrame) : 16;
    state.reactionLastFrame = now;
    const micLevel = state.listening ? readAudioLevel(state.analyser, state.analyserData) : 0;
    const outputAnalyser = state.speechAnalyser || state.outputAnalyser;
    const outputData = state.speechAnalyser ? state.speechAnalyserData : state.outputAnalyserData;
    const outputLevel = state.speaking ? readAudioLevel(outputAnalyser, outputData) : 0;
    const pulseAge = Math.max(0, now - state.speechPulseAt);
    const boundaryLevel = state.browserSpeechActive ? state.speechPulse * Math.exp(-pulseAge / 360) : 0;
    const targetLevel = Math.max(micLevel, outputLevel, boundaryLevel);
    const smoothing = targetLevel > state.reactionLevel ? .23 : .075;
    state.reactionLevel += (targetLevel - state.reactionLevel) * (1 - Math.pow(1 - smoothing, elapsed / 16));
    state.pointerX += (state.pointerTargetX - state.pointerX) * .13;
    state.pointerY += (state.pointerTargetY - state.pointerY) * .13;
    if (fx()) fx().level(state.reactionLevel, state.pointerX, state.pointerY);

    document.querySelectorAll(".voice-orb-wrap").forEach(function (orb) {
      orb.style.transform = "perspective(700px) rotateX(" + (state.pointerY * -7).toFixed(2) + "deg) rotateY(" + (state.pointerX * 9).toFixed(2) + "deg)";
    });
    document.querySelectorAll(".assistant-pet").forEach(function (pet) {
      const body = pet.querySelector(".pet-body");
      if (!body) return;
      body.style.setProperty("--pet-x", (state.pointerX * 7).toFixed(2) + "px");
      body.style.setProperty("--pet-y", (state.pointerY * 5).toFixed(2) + "px");
      body.style.setProperty("--pet-tilt-x", (state.pointerY * -8).toFixed(2) + "deg");
      body.style.setProperty("--pet-tilt-y", (state.pointerX * 10).toFixed(2) + "deg");
      body.style.setProperty("--pet-lift", (state.reactionLevel * 8).toFixed(2) + "px");
      body.style.setProperty("--pet-scale", (1 + state.reactionLevel * .13).toFixed(3));
      pet.querySelectorAll(".pet-eye").forEach(function (eye) {
        eye.style.setProperty("--eye-x", (state.pointerX * 4).toFixed(2) + "px");
        eye.style.setProperty("--eye-y", (state.pointerY * 3).toFixed(2) + "px");
      });
    });
    state.reactionFrame = requestAnimationFrame(frame);
  }
  state.reactionFrame = requestAnimationFrame(frame);
}

function appendLiveUserText(text) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return;
  const directUtilityIntent = identifyUtilityRequest(cleanText);
  const followUpUtilityIntent = !directUtilityIntent ? resolveUtilityFollowUpIntent(cleanText) : null;
  const utilityIntent = directUtilityIntent || followUpUtilityIntent;
  if (directUtilityIntent || (!followUpUtilityIntent && !utilityIntent)) state.pendingUtilityFollowUp = null;
  if (utilityIntent) {
    finishLiveAssistantTurn();
    stopLivePlayback();
    state.liveUtilityTurnPending = true;
    state.liveUtilityWaitForTurn = true;
    state.liveUtilityWaitForCard = true;
  }
  const userMessage = { role: "user", text: cleanText, attachments: [] };
  state.history.push(userMessage);
  renderMessage(userMessage, { forceScroll: true });
  updateWelcome();
  if (utilityIntent) {
    handleUtilityRequest(cleanText, [], userMessage, function () {
      state.liveUtilityWaitForCard = false;
      releaseLiveUtilityGate();
    }, utilityIntent);
  } else if (state.liveUtilityTurnPending) {
    state.liveUtilityWaitForCard = false;
    releaseLiveUtilityGate();
  }
}

function releaseLiveUtilityGate() {
  if (!state.liveUtilityWaitForTurn && !state.liveUtilityWaitForCard) state.liveUtilityTurnPending = false;
}

function appendLiveAssistantText(text) {
  if (!text) return;
  if (!state.liveAssistantBubble) {
    const rendered = renderMessage({ role: "assistant", text: "" });
    state.liveAssistantBubble = rendered.bubble;
    state.liveAssistantText = "";
    state.liveAssistantVisible = 0;
    state.liveCaptionTarget = 0;
  }
  state.liveAssistantText += text;
  renderLiveAssistantCaption();
  scrollConversationToLatest();
}

function renderLiveAssistantCaption(forceComplete) {
  if (!state.liveAssistantBubble) return;
  if (forceComplete) state.liveAssistantVisible = state.liveAssistantText.length;
  if (state.liveAssistantVisible > state.liveAssistantText.length) state.liveAssistantVisible = state.liveAssistantText.length;
  if (!forceComplete && state.liveAssistantBubble.dataset.visibleLength === String(state.liveAssistantVisible)) return;
  state.liveAssistantBubble.dataset.visibleLength = String(state.liveAssistantVisible);
  state.liveAssistantBubble.innerHTML = safeMarkdown(state.liveAssistantText.slice(0, state.liveAssistantVisible));
  scrollConversationToLatest();
}

function finishLiveAssistantTurn() {
  renderLiveAssistantCaption(true);
  if (state.liveAssistantText.trim()) state.history.push({ role: "assistant", text: state.liveAssistantText.trim(), attachments: [] });
  if (state.liveCaptionFrame) { window.cancelAnimationFrame(state.liveCaptionFrame); state.liveCaptionFrame = 0; }
  state.liveAssistantBubble = null;
  state.liveAssistantText = "";
  state.liveAssistantVisible = 0;
  state.liveCaptionTarget = 0;
  state.liveCaptionSchedule = [];
  state.liveTurnComplete = false;
}

function stopLivePlayback() {
  state.liveAudioSources.forEach(function (source) { try { source.stop(); } catch (_) {} });
  state.liveAudioSources = [];
  state.livePlaybackTime = state.audioContext ? state.audioContext.currentTime : 0;
  state.speaking = false;
  if (state.liveCaptionFrame) { window.cancelAnimationFrame(state.liveCaptionFrame); state.liveCaptionFrame = 0; }
  state.liveCaptionSchedule = [];
}

function animateLiveCaption() {
  if (state.liveCaptionFrame || !state.audioContext) return;
  function frame() {
    state.liveCaptionFrame = 0;
    const visibleBefore = state.liveAssistantVisible;
    const now = state.audioContext ? state.audioContext.currentTime : 0;
    while (state.liveCaptionSchedule.length && now >= state.liveCaptionSchedule[0].endAt) {
      state.liveAssistantVisible = Math.max(state.liveAssistantVisible, state.liveCaptionSchedule.shift().endIndex);
    }
    const next = state.liveCaptionSchedule[0];
    if (next && now >= next.startAt) {
      const progress = Math.max(0, Math.min(1, (now - next.startAt) / Math.max(.01, next.endAt - next.startAt)));
      const revealTo = Math.round(next.startIndex + ((next.endIndex - next.startIndex) * progress));
      state.liveAssistantVisible = Math.max(state.liveAssistantVisible, revealTo);
    }
    if (state.liveAssistantVisible !== visibleBefore) renderLiveAssistantCaption();
    if (state.liveCaptionSchedule.length) state.liveCaptionFrame = window.requestAnimationFrame(frame);
  }
  state.liveCaptionFrame = window.requestAnimationFrame(frame);
}

function playLiveAudio(base64Audio) {
  if (!state.audioContext || !base64Audio) return;
  try {
    const binary = window.atob(base64Audio);
    const sampleCount = Math.floor(binary.length / 2);
    const samples = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i++) {
      const low = binary.charCodeAt(i * 2);
      const high = binary.charCodeAt(i * 2 + 1);
      let value = (high << 8) | low;
      if (value >= 32768) value -= 65536;
      samples[i] = value / 32768;
    }
    const audioBuffer = state.audioContext.createBuffer(1, sampleCount, 24000);
    audioBuffer.copyToChannel(samples, 0);
    const source = state.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    connectAnalyzedOutput(source, state.audioContext);
    const startAt = Math.max(state.audioContext.currentTime + 0.015, state.livePlaybackTime);
    state.livePlaybackTime = startAt + audioBuffer.duration;
    const startIndex = state.liveCaptionTarget;
    const charsToReveal = Math.max(0, Math.round(audioBuffer.duration * 17));
    const endIndex = Math.min(state.liveAssistantText.length, startIndex + charsToReveal);
    if (endIndex > startIndex) {
      state.liveCaptionSchedule.push({ startAt: startAt, endAt: startAt + audioBuffer.duration, startIndex: startIndex, endIndex: endIndex });
      state.liveCaptionTarget = endIndex;
      animateLiveCaption();
    }
    state.liveAudioSources.push(source);
    source.onended = function () {
      state.liveAudioSources = state.liveAudioSources.filter(function (item) { return item !== source; });
      if (!state.liveAudioSources.length && state.audioContext && state.audioContext.currentTime + 0.025 >= state.livePlaybackTime) {
        state.speaking = false;
        if (state.liveTurnComplete) {
          renderLiveAssistantCaption(true);
          finishLiveAssistantTurn();
        }
        if (state.mode === "voice") updateVoiceCopy();
      }
    };
    source.start(startAt);
    state.speaking = true;
    if (state.mode === "voice") updateVoiceCopy();
    ensureReactiveVisualLoop();
  } catch (_) {
    showToast("Could not play the live voice response in this browser.");
  }
}

function handleLiveServerMessage(message) {
  if (message && message.setupComplete) {
    state.liveReady = true;
    return true;
  }
  if (message && message.error) throw new Error("The cloud service could not start this live session. Check the key and try again.");
  const content = message && message.serverContent;
  if (!content) return false;
  if (content.interimInputTranscription) {
    const interim = String(content.interimInputTranscription.text || "").trim();
    if (interim) {
      if (state.mode === "voice") el.voiceHint.textContent = interim;
      if ((identifyUtilityRequest(interim) || resolveUtilityFollowUpIntent(interim, false)) && !state.liveUtilityTurnPending) {
        state.liveUtilityTurnPending = true;
        state.liveUtilityWaitForTurn = true;
        state.liveUtilityWaitForCard = true;
        finishLiveAssistantTurn();
        stopLivePlayback();
      }
    }
  }
  if (content.inputTranscription && content.inputTranscription.text) appendLiveUserText(content.inputTranscription.text);
  if (!state.liveUtilityTurnPending && content.outputTranscription && content.outputTranscription.text) appendLiveAssistantText(content.outputTranscription.text);
  if (!state.liveUtilityTurnPending && content.modelTurn && Array.isArray(content.modelTurn.parts)) {
    content.modelTurn.parts.forEach(function (part) {
      if (part.inlineData && part.inlineData.data) playLiveAudio(part.inlineData.data);
    });
  }
  if (content.interrupted) { finishLiveAssistantTurn(); stopLivePlayback(); }
  if (content.turnComplete) {
    if (state.liveUtilityTurnPending) {
      stopLivePlayback();
      state.liveUtilityWaitForTurn = false;
      releaseLiveUtilityGate();
    } else {
      state.liveTurnComplete = true;
      if (!state.liveAudioSources.length) {
        renderLiveAssistantCaption(true);
        finishLiveAssistantTurn();
        state.speaking = false;
      }
    }
    if (state.mode === "voice") updateVoiceCopy();
  }
  return false;
}

async function requestLiveToken() {
  const memoryContext = buildMemoryContext("");
  const recentContext = buildLiveRecentContext();
  const response = await fetch("/api/live-token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ voiceGender: state.voiceGender, feature: state.mode, profileContext: profileContext(), memoryContext: memoryContext, recentContext: recentContext })
  });
  let result = {};
  try { result = await response.json(); } catch (_) {}
  if (!response.ok) throw new Error(result.error || "Could not start a live session.");
  if (!result.token) throw new Error("The local app did not return a live session token.");
  return result.token;
}

function connectLiveSocket(token, attempt) {
  const endpoint = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=" + encodeURIComponent(token);
  const socket = new WebSocket(endpoint);
  socket.binaryType = "arraybuffer";
  state.liveSocket = socket;
  return new Promise(function (resolve, reject) {
    let settled = false;
    let receiveQueue = Promise.resolve();
    const timeout = window.setTimeout(function () {
      if (!settled) { settled = true; reject(new Error("The live session took too long to connect. Check your internet and try again.")); }
    }, 15000);
    socket.onopen = function () {
      if (attempt !== state.liveAttempt) { socket.close(); return; }
      const voiceName = state.voiceGender === "male" ? "Puck" : "Aoede";
      const setupMessage = {
        setup: {
          model: "models/gemini-3.8-live",
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } } }
          }
        }
      };
      socket.send(JSON.stringify(setupMessage));
    };
    socket.onmessage = function (event) {
      receiveQueue = receiveQueue.then(async function () {
        if (attempt !== state.liveAttempt) return;
        let payload = event.data;
        if (typeof payload !== "string") {
          if (payload instanceof Blob) payload = await payload.text();
          else if (payload instanceof ArrayBuffer) payload = new TextDecoder().decode(payload);
          else if (ArrayBuffer.isView(payload)) payload = new TextDecoder().decode(payload);
          else throw new Error("The live service returned an unsupported message format.");
        }
        if (attempt !== state.liveAttempt) return;
        const message = JSON.parse(payload);
        const ready = handleLiveServerMessage(message);
        if (ready && !settled) { settled = true; window.clearTimeout(timeout); resolve(); }
      }).catch(function (error) {
        if (attempt !== state.liveAttempt) return;
        if (!settled) { settled = true; window.clearTimeout(timeout); reject(error); }
        else { showToast(error && error.message ? error.message : "The live session encountered an error."); stopLiveSession(); }
      });
    };
    socket.onerror = function () {
      if (!settled) { settled = true; window.clearTimeout(timeout); reject(new Error("Could not connect to the live cloud session.")); }
    };
    socket.onclose = function () {
      if (!settled) { settled = true; window.clearTimeout(timeout); reject(new Error("The live cloud session closed before it was ready.")); }
      if (state.liveSocket === socket && state.liveReady) {
        showToast("The live session ended. Start another whenever you’re ready.");
        stopLiveSession();
      }
    };
  });
}

function captureLiveFrame() {
  if (!state.cameraStream || !el.cameraVideo.videoWidth || !state.liveReady || state.liveUtilityTurnPending) return;
  const scale = Math.min(1, 640 / el.cameraVideo.videoWidth, 360 / el.cameraVideo.videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(el.cameraVideo.videoWidth * scale));
  canvas.height = Math.max(1, Math.round(el.cameraVideo.videoHeight * scale));
  const context = canvas.getContext("2d", { alpha: false });
  context.drawImage(el.cameraVideo, 0, 0, canvas.width, canvas.height);
  const image = canvas.toDataURL("image/jpeg", 0.58).split(",")[1];
  sendLiveInput({ video: { data: image, mimeType: "image/jpeg" } });
}

function stopLiveSession() {
  state.liveAttempt++;
  const previousMode = state.liveMode;
  if (previousMode && state.liveReady) sfx("end");
  finishLiveAssistantTurn();
  if (state.liveVideoTimer) { window.clearInterval(state.liveVideoTimer); state.liveVideoTimer = 0; }
  const socket = state.liveSocket;
  state.liveSocket = null;
  state.liveReady = false;
  state.liveConnecting = false;
  state.liveMode = null;
  if (state.liveUtilityTurnPending && state.activeChatController) state.activeChatController.abort();
  state.liveUtilityTurnPending = false;
  state.liveUtilityWaitForTurn = false;
  state.liveUtilityWaitForCard = false;
  if (socket && socket.readyState === WebSocket.OPEN) {
    try { socket.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } })); } catch (_) {}
    try { socket.close(1000, "Session ended by user"); } catch (_) {}
  } else if (socket) { try { socket.close(); } catch (_) {} }
  if (state.audioProcessor) { state.audioProcessor.onaudioprocess = null; try { state.audioProcessor.disconnect(); } catch (_) {} state.audioProcessor = null; }
  if (state.silentGain) { try { state.silentGain.disconnect(); } catch (_) {} state.silentGain = null; }
  stopLivePlayback();
  if (state.voiceStream) {
    state.voiceStream.getTracks().forEach(function (track) { track.stop(); });
    state.voiceStream = null;
  }
  if (state.audioContext) { state.audioContext.close().catch(function () {}); state.audioContext = null; }
  state.analyser = null;
  state.analyserData = null;
  state.outputAnalyser = null;
  state.outputAnalyserData = null;
  state.outputAnalyserContext = null;
  state.listening = false;
  stopNarration();
  if (el.micToggle) {
    el.micToggle.classList.remove("listening");
    el.micToggle.setAttribute("aria-label", "Start voice chat");
  }
  if (el.videoLiveToggle) {
    el.videoLiveToggle.textContent = "Start live video chat";
    el.videoLiveToggle.disabled = el.videoLiveToggle.dataset.providerDisabled === "true" || !state.cameraStream;
  }
  if (previousMode === "video" && state.cameraStream) setCameraLive(true, "Live chat ended. Camera preview stays local; no more frames are being sent.");
  setStatus("Ready when you are", false);
  if (state.mode === "voice") updateVoiceCopy();
}

async function startLiveSession(mode) {
  if (state.liveMode === mode || (state.liveConnecting && state.liveMode === mode)) { stopLiveSession(); return; }
  if (!state.keyReady) { openSettings(); el.dialogStatus.textContent = "Add a replacement cloud API key to start a live session."; return; }
  if (mode === "video" && !state.cameraStream) {
    el.cameraNote.textContent = "Start camera preview before beginning live video chat.";
    el.cameraNote.classList.add("error");
    return;
  }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("This browser does not support live microphone access.");
    return;
  }
  const attempt = ++state.liveAttempt;
  state.liveMode = mode;
  state.liveConnecting = true;
  state.liveReady = false;
  if (mode === "voice") updateVoiceCopy();
  else { el.videoLiveToggle.disabled = true; el.videoLiveToggle.textContent = "Connecting…"; }
  setStatus("Connecting to live chat", true);
  sfx("connecting");
  try {
    if (Object.keys(state.memoryRefreshes).length) {
      setStatus("Bringing forward details from your previous chat…", true);
      await waitForPreviousChatMemory();
      if (attempt !== state.liveAttempt) return;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("Live voice needs a modern browser with Web Audio support.");
    state.audioContext = new AudioContextClass({ latencyHint: "interactive" });
    state.audioContext.resume().catch(function () {});
    const stream = await navigator.mediaDevices.getUserMedia(microphoneConstraints());
    if (attempt !== state.liveAttempt) { stream.getTracks().forEach(function (track) { track.stop(); }); return; }
    state.voiceStream = stream;
    const token = await requestLiveToken();
    if (attempt !== state.liveAttempt) return;
    await connectLiveSocket(token, attempt);
    if (attempt !== state.liveAttempt) return;
    await startLiveAudioCapture(stream);
    if (attempt !== state.liveAttempt) return;
    state.liveConnecting = false;
    state.listening = true;
    ensureReactiveVisualLoop();
    setStatus("Live conversation active", false);
    sfx("connected");
    if (mode === "voice") {
      el.micToggle.classList.add("listening");
      el.micToggle.setAttribute("aria-label", "End voice chat");
      updateVoiceCopy();
    } else {
      el.videoLiveToggle.disabled = el.videoLiveToggle.dataset.providerDisabled === "true";
      el.videoLiveToggle.textContent = "End live video chat";
      setCameraLive(true, "Live video is connected. Up to one camera frame per second is shared until you end the conversation.");
      state.liveVideoTimer = window.setInterval(captureLiveFrame, 1000);
      captureLiveFrame();
    }
  } catch (error) {
    if (attempt === state.liveAttempt) {
      stopLiveSession();
      sfx("error");
      showToast(microphoneStartError(error));
      setStatus("Ready when you are", false);
    }
  }
}

async function toggleVideoLive() {
  if (state.liveMode === "video" || (state.liveConnecting && state.liveMode === "video")) { stopLiveSession(); return; }
  await startLiveSession("video");
}

async function toggleVoice() {
  if (state.liveMode === "voice" || (state.liveConnecting && state.mode === "voice")) { stopLiveSession(); return; }
  await startLiveSession("voice");
}

function stopVoice() {
  stopLiveSession();
  state.voiceSpeechToken++;
  stopNarration();
  if (el.micToggle) {
    el.micToggle.classList.remove("listening");
    el.micToggle.setAttribute("aria-label", "Start voice chat");
  }
}

function updateVoiceCopy() {
  if (state.liveConnecting && state.liveMode === "voice") {
    el.voiceState.textContent = "Connecting";
    el.voiceHint.textContent = "Starting a private live voice session…";
  } else if (state.liveReady && state.liveMode === "voice" && state.speaking) {
    el.voiceState.textContent = "Speaking";
    el.voiceHint.textContent = "I’m listening as you speak; interrupt whenever you like.";
  } else if (state.liveReady && state.liveMode === "voice") {
    el.voiceState.textContent = "Listening";
    el.voiceHint.textContent = "Speak naturally. Tap the microphone to end this session.";
  } else if (state.speechRequestController) {
    el.voiceState.textContent = "Preparing reply";
    el.voiceHint.textContent = "Getting the spoken version ready.";
  } else if (state.busy) {
    el.voiceState.textContent = "Thinking it through";
    el.voiceHint.textContent = "I’m finding a clear way to explain it.";
  } else if (state.speaking) {
    el.voiceState.textContent = "Speaking";
    el.voiceHint.textContent = "Tap the microphone when you’re ready to reply.";
  } else {
    el.voiceState.textContent = "Ready to listen";
    el.voiceHint.textContent = "Tap the microphone, then speak naturally.";
  }
}

function speechLanguage(text) {
  return /[\u0900-\u097f]/.test(text) || /\b(?:hai|hain|hoon|aap|mujhe|mera|kaise|kya|nahi|nahin|karunga|karungi|bataunga|bataungi)\b/i.test(text) ? "hi-IN" : "en-IN";
}

function chooseSpeechVoice(text) {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const language = speechLanguage(text).toLowerCase().split("-")[0];
  const genderPattern = state.voiceGender === "male"
    ? /\b(?:male|david|guy|mark|ravi|mohan|arjun|rahul|jorge|daniel)\b/i
    : /\b(?:female|zira|aria|jenny|samantha|heera|kalpana|neerja|priya|swara|aditi|susan)\b/i;
  const inLanguage = voices.filter(function (voice) { return String(voice.lang || "").toLowerCase().startsWith(language); });
  return inLanguage.find(function (voice) { return genderPattern.test(voice.name); })
    || inLanguage[0]
    || voices.find(function (voice) { return genderPattern.test(voice.name); })
    || voices[0];
}

function speechTextFromReply(text) {
  return String(text || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s*/gm, "")
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, "")
    .replace(/[|*_`#]/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function stopNarration() {
  if (state.speechRequestController) {
    state.speechRequestController.abort();
    state.speechRequestController = null;
  }
  if (state.speechAudio) {
    state.speechAudio.onended = null;
    state.speechAudio.onerror = null;
    state.speechAudio.pause();
    state.speechAudio.removeAttribute("src");
    state.speechAudio.load();
    state.speechAudio = null;
  }
  if (state.speechAudioUrl) {
    URL.revokeObjectURL(state.speechAudioUrl);
    state.speechAudioUrl = "";
  }
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  state.browserSpeechActive = false;
  if (state.voiceCaptionTimer) { window.clearInterval(state.voiceCaptionTimer); state.voiceCaptionTimer = 0; }
  if (state.voiceCaptionBubble) {
    state.voiceCaptionBubble.innerHTML = safeMarkdown(state.voiceCaptionText);
    state.voiceCaptionBubble = null;
    state.voiceCaptionText = "";
  }
  state.speaking = false;
  state.speechPulse = 0;
  clearSpeechAnalyser();
  if (state.mode === "voice") updateVoiceCopy();
  if (!state.busy) setStatus("Ready when you are", false);
  syncComposerAction();
}

function speakWithBrowser(speechText, bubble, speechToken) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    if (bubble) bubble.innerHTML = safeMarkdown(speechText);
    state.speaking = false;
    updateVoiceCopy();
    syncComposerAction();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(speechText);
  utterance.lang = speechLanguage(speechText);
  utterance.voice = chooseSpeechVoice(speechText);
  utterance.rate = 0.98;
  utterance.pitch = state.voiceGender === "male" ? 0.9 : 1.08;
  const startedAt = Date.now();
  let visibleLength = 0;
  let boundarySeen = false;
  state.voiceCaptionBubble = bubble;
  state.voiceCaptionText = speechText;
  function reveal(endIndex) {
    if (!bubble || speechToken !== state.voiceSpeechToken) return;
    visibleLength = Math.max(visibleLength, Math.min(speechText.length, endIndex));
    bubble.innerHTML = safeMarkdown(speechText.slice(0, visibleLength));
    scrollConversationToLatest();
  }
  state.speaking = true;
  state.browserSpeechActive = true;
  setStatus("Speaking reply…", true);
  updateVoiceCopy();
  ensureReactiveVisualLoop();
  utterance.onstart = function () {
    state.speechPulse = .12;
    state.speechPulseAt = performance.now();
  };
  utterance.onboundary = function (event) {
    boundarySeen = true;
    const start = Math.max(0, Number(event.charIndex) || 0);
    const nextSpace = speechText.indexOf(" ", start);
    const wordEnd = nextSpace < 0 ? speechText.length : nextSpace;
    state.speechPulse = .13 + Math.min(.2, Math.max(0, wordEnd - start) * .018);
    state.speechPulseAt = performance.now();
    reveal(nextSpace < 0 ? speechText.length : nextSpace + 1);
  };
  state.voiceCaptionTimer = window.setInterval(function () {
    if (boundarySeen) return;
    const estimatedLength = Math.floor(Math.max(0, Date.now() - startedAt - 120) / 72);
    if (estimatedLength > visibleLength) {
      state.speechPulse = .14;
      state.speechPulseAt = performance.now();
      reveal(estimatedLength);
    }
  }, 60);
  function finishSpeech() {
    if (speechToken !== state.voiceSpeechToken) return;
    if (state.voiceCaptionTimer) { window.clearInterval(state.voiceCaptionTimer); state.voiceCaptionTimer = 0; }
    reveal(speechText.length);
    state.voiceCaptionBubble = null;
    state.voiceCaptionText = "";
    state.speaking = false;
    state.browserSpeechActive = false;
    state.speechPulse = 0;
    updateVoiceCopy();
    if (!state.busy) setStatus("Ready when you are", false);
    syncComposerAction();
  }
  utterance.onend = finishSpeech;
  utterance.onerror = finishSpeech;
  window.speechSynthesis.speak(utterance);
}

async function speakReply(text, bubble) {
  const speechText = speechTextFromReply(text);
  state.voiceSpeechToken++;
  stopNarration();
  const speechToken = state.voiceSpeechToken;
  if (bubble) bubble.innerHTML = safeMarkdown(speechText);
  if (!speechText) return;
  sfx("play");

  const controller = new AbortController();
  state.speechRequestController = controller;
  syncComposerAction();
  try {
    const response = await fetch("/api/speech", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: speechText, voiceGender: state.voiceGender, feature: "voice" }),
      signal: controller.signal
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Cloud speech generation failed.");
    if (speechToken !== state.voiceSpeechToken || controller.signal.aborted) return;
    if (!result.audio) throw new Error("Cloud speech did not return audio.");

    const bytes = Uint8Array.from(atob(result.audio), function (character) { return character.charCodeAt(0); });
    const audioUrl = URL.createObjectURL(new Blob([bytes], { type: result.mimeType || "audio/wav" }));
    const audio = new Audio(audioUrl);
    state.speechAudioUrl = audioUrl;
    state.speechAudio = audio;
    state.speechRequestController = null;
    state.voiceCaptionBubble = bubble;
    state.voiceCaptionText = speechText;
    if (bubble) bubble.textContent = "";
    try { await attachSpeechAnalyser(audio); }
    catch (_) {
      if (speechToken !== state.voiceSpeechToken) return;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      state.speechAudio = null;
      if (state.speechAudioUrl) URL.revokeObjectURL(state.speechAudioUrl);
      state.speechAudioUrl = "";
      speakWithBrowser(speechText, bubble, speechToken);
      return;
    }
    audio.ontimeupdate = function () {
      if (!bubble || speechToken !== state.voiceSpeechToken) return;
      const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 0;
      const progress = duration ? Math.min(1, audio.currentTime / duration) : 0;
      const end = Math.floor(progress * speechText.length);
      const nextSpace = speechText.indexOf(" ", end);
      bubble.textContent = speechText.slice(0, nextSpace < 0 ? speechText.length : nextSpace);
      scrollConversationToLatest();
    };
    audio.onplaying = function () { state.speaking = true; setStatus("Speaking reply…", true); updateVoiceCopy(); ensureReactiveVisualLoop(); };
    function finishAudio() {
      if (speechToken !== state.voiceSpeechToken) return;
      if (bubble) bubble.innerHTML = safeMarkdown(speechText);
      state.voiceCaptionBubble = null;
      state.voiceCaptionText = "";
      state.speaking = false;
      state.speechPulse = 0;
      state.speechAudio = null;
      clearSpeechAnalyser();
      if (state.speechAudioUrl) URL.revokeObjectURL(state.speechAudioUrl);
      state.speechAudioUrl = "";
      updateVoiceCopy();
      if (!state.busy) setStatus("Ready when you are", false);
      syncComposerAction();
    }
    audio.onended = finishAudio;
    audio.onerror = function () {
      if (speechToken !== state.voiceSpeechToken) return;
      audio.onerror = null;
      audio.onended = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      state.speechAudio = null;
      clearSpeechAnalyser();
      if (state.speechAudioUrl) URL.revokeObjectURL(state.speechAudioUrl);
      state.speechAudioUrl = "";
      speakWithBrowser(speechText, bubble, speechToken);
      syncComposerAction();
    };
    try { await audio.play(); }
    catch (_) {
      if (speechToken !== state.voiceSpeechToken) return;
      audio.onerror = null;
      audio.onended = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      state.speechAudio = null;
      clearSpeechAnalyser();
      if (state.speechAudioUrl) URL.revokeObjectURL(state.speechAudioUrl);
      state.speechAudioUrl = "";
      speakWithBrowser(speechText, bubble, speechToken);
    }
  } catch (error) {
    if (speechToken !== state.voiceSpeechToken || controller.signal.aborted) return;
    speakWithBrowser(speechText, bubble, speechToken);
  } finally {
    if (state.speechRequestController === controller) state.speechRequestController = null;
    syncComposerAction();
  }
}

function resizeOrb() {
  if (!el.voiceCanvas) return;
  const rect = el.voiceCanvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  el.voiceCanvas.width = Math.max(1, Math.round(rect.width * dpr));
  el.voiceCanvas.height = Math.max(1, Math.round(rect.height * dpr));
}

function initializeOrb() {
  const canvas = el.voiceCanvas;
  if (!canvas || !canvas.getContext) return;
  if (fx() && fx().orb && fx().orb(canvas)) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduceMotion = prefersReducedMotion();
  const golden = Math.PI * (3 - Math.sqrt(5));
  state.orbPoints = [];
  for (let i = 0; i < 740; i++) {
    const y = 1 - (i / 739) * 2;
    const radius = Math.sqrt(1 - y * y);
    const theta = golden * i;
    state.orbPoints.push({ x: Math.cos(theta) * radius, y: y, z: Math.sin(theta) * radius, size: .45 + Math.random() * .8, phase: Math.random() * Math.PI * 2, tone: i % 3 });
  }
  function draw(now) {
    if (state.mode !== "voice") {
      state.orbFrame = 0;
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;
    const seconds = now / 1000;
    const level = state.reactionLevel;
    const motion = level + (reduceMotion ? 0 : .025 + Math.sin(seconds * 1.15) * .012);
    const sphereRadius = Math.min(width, height) * (.36 + motion * .12);
    const angle = (reduceMotion ? 0 : seconds * .23) + state.pointerX * .2;
    const pitch = state.pointerY * .16;
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const depth = sphereRadius * 2.9;
    const sorted = state.orbPoints.map(function (point) {
      const x = point.x * ca - point.z * sa;
      const rotatedZ = point.x * sa + point.z * ca;
      const y = point.y * cp - rotatedZ * sp;
      const z = point.y * sp + rotatedZ * cp;
      const wave = Math.sin(seconds * 2.2 + point.phase + point.y * 5) * motion * 3;
      const perspective = depth / (depth - z * sphereRadius * .52);
      return {
        x: cx + x * (sphereRadius + wave) * perspective + state.pointerX * width * .035,
        y: cy + y * (sphereRadius + wave) * perspective + state.pointerY * height * .025,
        z: z,
        size: point.size * perspective,
        tone: point.tone
      };
    });
    sorted.sort(function (a, b) { return a.z - b.z; });
    const orbColors = document.body.dataset.theme === "light" ? ["#485157", "#6e777d", "#969da2"] : ["#edf0f2", "#b6bec3", "#7f888e"];
    sorted.forEach(function (point) {
      ctx.globalAlpha = .82;
      ctx.fillStyle = orbColors[point.tone];
      ctx.beginPath();
      ctx.arc(point.x, point.y, Math.max(.5, point.size * dpr * 1.05), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    state.orbFrame = reduceMotion ? 0 : requestAnimationFrame(draw);
  }
  state.orbDraw = draw;
  if (state.mode === "voice") state.orbFrame = reduceMotion ? (draw(performance.now()), 0) : requestAnimationFrame(draw);
}

function initializeScrollReveals() {
  const targets = Array.from(document.querySelectorAll(".scroll-reveal"));
  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (target) { target.classList.add("is-visible"); });
    return;
  }
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) { entry.target.classList.toggle("is-visible", entry.isIntersecting); });
  }, { threshold: .12, rootMargin: "0px 0px -7% 0px" });
  targets.forEach(function (target) { observer.observe(target); });
}

function initializeLaunchIntro(onComplete) {
  if (fx() && fx().intro) { fx().intro(onComplete); return; }
  if (el.launchIntro) el.launchIntro.remove();
  document.documentElement.classList.remove("is-intro");
  if (onComplete) onComplete();
}

function smoothstep(edge0, edge1, value) {
  const x = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)));
  return x * x * (3 - 2 * x);
}

let pointerGlowFrame = 0;
let pointerGlowEvent = null;
document.addEventListener("pointermove", function (event) {
  pointerGlowEvent = event;
  if (pointerGlowFrame) return;
  pointerGlowFrame = requestAnimationFrame(function () {
    pointerGlowFrame = 0;
    if (!pointerGlowEvent || pointerGlowEvent.pointerType === "touch") return;
    document.documentElement.style.setProperty("--pointer-x", pointerGlowEvent.clientX + "px");
    document.documentElement.style.setProperty("--pointer-y", pointerGlowEvent.clientY + "px");
  });
}, { passive: true });

el.modeButtons.forEach(function (button) { button.addEventListener("click", function () { setMode(button.dataset.mode); }); });
el.sidebarToggle.addEventListener("click", toggleSidebar);
el.chatPanelToggle.addEventListener("click", function () {
  const collapsed = !el.workspace.classList.contains("conversation-collapsed");
  setConversationCollapsed(collapsed);
  if (!collapsed) requestAnimationFrame(function () { scrollConversationToLatest(true); });
});
el.chatViewButtons.forEach(function (button) { button.addEventListener("click", function () { setChatView(button.dataset.chatView); }); });
el.chatDeleteCancel.addEventListener("click", function () { state.pendingDeleteChatId = ""; el.chatDeleteDialog.close(); });
el.chatDeleteConfirm.addEventListener("click", deletePendingChat);
el.chatDeleteDialog.addEventListener("close", function () { state.pendingDeleteChatId = ""; });
document.addEventListener("click", function (event) { if (!event.target.closest(".chat-list-row")) closeChatActionMenus(); });
document.addEventListener("keydown", function (event) { if (event.key === "Escape") closeChatActionMenus(); });
el.workspace.addEventListener("scroll", function () {
  if (activeConversationScroller() === el.workspace) updateConversationFollow(el.workspace);
}, { passive: true });
el.conversation.addEventListener("scroll", function () {
  if (activeConversationScroller() === el.conversation) updateConversationFollow(el.conversation);
}, { passive: true });
document.getElementById("new-chat").addEventListener("click", startNewChat);
el.mobileNewChat.addEventListener("click", startNewChat);
el.mobileHistoryToggle.addEventListener("click", function () {
  const isOpen = document.body.classList.toggle("mobile-history-open");
  el.mobileHistoryToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
});
el.themeToggle.addEventListener("click", function (event) { setTheme(document.body.dataset.theme === "light" ? "dark" : "light", true, event); });
el.saveHistoryToggle.addEventListener("change", function () { setChatPersistence(el.saveHistoryToggle.checked); });
el.memoryClearAll.addEventListener("click", clearMemorySummaries);
el.historySuggestionDismiss.addEventListener("click", function () {
  state.historySuggestionDismissed = true;
  try { sessionStorage.setItem(HISTORY_SUGGESTION_DISMISSED_KEY, "yes"); } catch (_) {}
  updateHistorySuggestion();
});
el.historySuggestionSettings.addEventListener("click", function () {
  openSettings();
  el.saveHistoryToggle.focus();
});
el.onboardingNext.addEventListener("click", function () {
  if (state.onboardingIndex >= TOUR_STEPS.length - 1) finishOnboarding();
  else showOnboardingStep(state.onboardingIndex + 1);
});
el.onboardingDismiss.addEventListener("click", finishOnboarding);
document.getElementById("settings-open").addEventListener("click", openSettings);
document.getElementById("notice-settings").addEventListener("click", openSettings);
document.getElementById("key-shortcut").addEventListener("click", openSettings);
document.getElementById("about-open").addEventListener("click", function () { openSettings(); scrollSettingsTo("about-section"); });
el.voiceGender.addEventListener("change", function () { setVoiceGender(el.voiceGender.value, true); });
el.microphoneSelect.addEventListener("change", function () {
  stopMicrophoneTest(false);
  state.microphoneDeviceId = el.microphoneSelect.value;
  try {
    if (state.microphoneDeviceId) localStorage.setItem("vyoion.microphoneDeviceId", state.microphoneDeviceId);
    else localStorage.removeItem("vyoion.microphoneDeviceId");
  } catch (_) {}
  showToast("Microphone saved for the next live session.");
});
el.cameraSelect.addEventListener("change", function () {
  state.cameraDeviceId = el.cameraSelect.value;
  try {
    if (state.cameraDeviceId) localStorage.setItem("vyoion.cameraDeviceId", state.cameraDeviceId);
    else localStorage.removeItem("vyoion.cameraDeviceId");
  } catch (_) {}
  if (state.cameraStream) {
    const wasLive = state.liveMode === "video";
    startCamera().then(function () {
      if (!state.cameraStream) return;
      if (wasLive) showToast("Camera changed. Start live video chat again to continue.");
      else showToast("Camera changed.");
    });
  } else {
    showToast("Camera saved for the next preview.");
  }
});
el.micTestButton.addEventListener("click", toggleMicrophoneTest);
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
  navigator.mediaDevices.addEventListener("devicechange", refreshMicrophoneDevices);
  navigator.mediaDevices.addEventListener("devicechange", refreshCameraDevices);
}
refreshMicrophoneDevices();
refreshCameraDevices();
el.form.addEventListener("submit", function (event) { event.preventDefault(); sendMessage(); });
el.stop.addEventListener("click", stopResponse);
el.input.addEventListener("input", resizeInput);
resizeInput();
syncComposerReserve();
if ("ResizeObserver" in window) {
  state.composerResizeObserver = new ResizeObserver(syncComposerReserve);
  state.composerResizeObserver.observe(el.composerArea);
} else {
  window.addEventListener("resize", syncComposerReserve, { passive: true });
}
window.addEventListener("resize", resizeInput, { passive: true });
el.input.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); el.form.requestSubmit(); }
});
el.attach.addEventListener("click", function () { el.fileInput.click(); });
el.fileInput.addEventListener("change", function () { selectFiles(el.fileInput.files); });
document.querySelectorAll(".suggestion-card").forEach(function (button) {
  button.addEventListener("click", function () { el.input.value = button.dataset.prompt || ""; resizeInput(); el.input.focus(); });
});
el.thinkingOptions.forEach(function (button) {
  button.addEventListener("click", function () { setThinkingLevel(button.dataset.thinking); });
});
document.addEventListener("click", function (event) {
  if (el.thinkingMenu.open && !el.thinkingMenu.contains(event.target)) el.thinkingMenu.open = false;
});
document.getElementById("key-form").addEventListener("submit", async function (event) {
  event.preventDefault();
  const key = el.keyInput.value.trim();
  if (!key && !(el.baseUrl && el.baseUrl.value.trim())) {
    el.dialogStatus.classList.add("error");
    el.dialogStatus.textContent = "Choose a saved key above, enter a key, or enter a Base URL (a key is optional with a Base URL).";
    return;
  }
  const before = { ids: Array.from(el.savedKeySelect.options).map(function (o) { return o.value; }).filter(Boolean), previousId: el.savedKeySelect.value || "" };
  const saveButton = document.getElementById("save-key-button");
  saveButton.disabled = true;
  saveButton.textContent = "Verifying…";
  el.dialogStatus.classList.remove("error");
  el.dialogStatus.textContent = "Checking access to the chat service…";
  try {
    const selectedProvider = el.providerSelect.value || "gemini";
    const configured = await saveKey(key, selectedProvider);
    if (!configured) throw new Error("Paste a fresh replacement key first.");
    state.keyReady = false;
    updateWelcome();
    const verification = await verifyKeyAccess(true);
    renderProviderModels(verification.models, verification.model);
    state.keyReady = true;
    updateProviderCapabilities(verification.capabilities);
    updateWelcome();
    el.dialogStatus.classList.remove("error");
    el.dialogStatus.textContent = verification.modelChanged
      ? "Key verified. Chat switched to an available model (" + verification.model + "); live access is checked when a live session starts."
      : "Key verified. Chat access is ready; live access is checked when a live session starts.";
    setStatus("Ready when you are", false);
    window.setTimeout(closeSettings, 300);
  } catch (error) {
    const discarded = await discardUnverifiedKey(before);
    state.keyReady = await serverHasKey();
    if (!state.keyReady) updateProviderCapabilities({});
    updateWelcome();
    const reason = error && error.message ? error.message : "The cloud check did not finish.";
    el.dialogStatus.textContent = discarded ? reason + " This key was not saved." : reason;
    el.dialogStatus.classList.add("error");
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Save and verify";
  }
});
el.savedKeySelect.addEventListener("change", async function () {
  const id = el.savedKeySelect.value;
  if (!id) return;
  el.savedKeySelect.disabled = true;
  document.getElementById("forget-key").disabled = true;
  el.dialogStatus.classList.remove("error");
  el.dialogStatus.textContent = "Switching to the saved key and checking access…";
  try {
    await selectSavedKey(id);
    const selectedProfile = await fetch("/api/status", { cache: "no-store" }).then(function (response) { return response.json(); });
    state.provider = String(selectedProfile.provider || state.provider);
    updateProviderCapabilities(selectedProfile.capabilities || {});
    state.keyReady = false;
    updateWelcome();
    const verification = await verifyKeyAccess(true);
    renderProviderModels(verification.models, verification.model);
    state.keyReady = true;
    updateProviderCapabilities(verification.capabilities);
    updateWelcome();
    el.dialogStatus.textContent = verification.modelChanged
      ? "Saved key verified. Chat switched to an available model (" + verification.model + ")."
      : "Saved key selected and verified.";
    el.dialogStatus.classList.remove("error");
    setStatus("Ready when you are", false);
  } catch (error) {
    state.keyReady = await serverHasKey();
    if (!state.keyReady) updateProviderCapabilities({});
    updateWelcome();
    el.dialogStatus.textContent = (error && error.message ? error.message : "Could not verify the selected key.") + (error && error.invalidKey ? " It is still saved; choose another key or add a new one." : state.keyReady ? " The key and its last verified model remain available; you can retry later." : " The key is saved, but verify it before starting chat.");
    el.dialogStatus.classList.add("error");
  } finally {
    el.savedKeySelect.disabled = false;
    try { await refreshSavedKeys(id); } catch (_) {}
  }
});
el.providerSelect.addEventListener("change", function () {
  renderProviderModels([], "", "Verify a key to load available models");
  el.modelSelect.disabled = true;
  const providerLabels = { gemini: "Google Gemini", groq: "Groq", openrouter: "OpenRouter", openai: "OpenAI", anthropic: "Anthropic", custom: "custom OpenAI-compatible" };
  const providerArticles = { openai: "an", openrouter: "an", anthropic: "an" };
  const providerLabel = providerLabels[el.providerSelect.value] || "provider";
  const providerArticle = providerArticles[el.providerSelect.value] || "a";
  el.dialogStatus.classList.remove("error");
  el.dialogStatus.textContent = "Add " + providerArticle + " " + providerLabel + " key, then verify it to load models.";
  el.providerNote.textContent = "Saved keys keep their own provider and model. Verify " + providerArticle + " " + providerLabel + " key to see the supported modes and file types.";
});
el.modelSelect.addEventListener("change", async function () {
  if (!el.modelSelect.value || !state.providerModels.length) return;
  el.modelSelect.disabled = true;
  el.dialogStatus.classList.remove("error");
  el.dialogStatus.textContent = "Switching chat model…";
  try {
    const result = await selectProviderModel(el.modelSelect.value);
    el.dialogStatus.textContent = "Using " + result.model + ". Unsupported modes are disabled for this model.";
    setStatus("Ready when you are", false);
  } catch (error) {
    el.dialogStatus.classList.add("error");
    el.dialogStatus.textContent = error && error.message ? error.message : "Could not select that model.";
  } finally {
    el.modelSelect.disabled = state.sharedApi || !state.providerModels.length;
  }
});
el.keyVisibility.addEventListener("click", function () {
  const visible = el.keyInput.type === "password";
  el.keyInput.type = visible ? "text" : "password";
  el.keyVisibility.textContent = visible ? "Hide" : "Show";
});
document.getElementById("forget-key").addEventListener("click", async function () {
  const id = el.savedKeySelect.value;
  if (!id) return;
  const label = el.savedKeySelect.options[el.savedKeySelect.selectedIndex]?.textContent || "this saved key";
  if (!window.confirm("Remove " + label + " from this PC?")) return;
  const forgetButton = document.getElementById("forget-key");
  forgetButton.disabled = true;
  try {
    const configured = await removeSavedKey(id);
    if (configured) {
      state.keyReady = false;
      const verification = await verifyKeyAccess(true);
      renderProviderModels(verification.models, verification.model);
      state.keyReady = true;
      updateProviderCapabilities(verification.capabilities);
      updateWelcome();
      el.dialogStatus.textContent = "Saved key removed. The remaining selected key is verified.";
    } else {
      el.dialogStatus.textContent = "Saved key removed from this PC.";
    }
    el.dialogStatus.classList.remove("error");
  } catch (error) {
    state.keyReady = await serverHasKey();
    updateWelcome();
    el.dialogStatus.textContent = (error && error.message ? error.message : "Could not check the remaining key.") + " The selected key was removed; choose another saved key or add a new one.";
    el.dialogStatus.classList.add("error");
  } finally {
    forgetButton.disabled = !el.savedKeySelect.value || state.sharedApi;
  }
});
el.killSwitchButton.addEventListener("click", async function () {
  const confirmed = window.confirm("KILL SWITCH\n\nThis permanently destroys all saved vyoiōn chats, locally saved API keys, and preferences on this device. The app will reset to its first-use state. This cannot be undone. Continue?");
  if (!confirmed) return;
  el.killSwitchButton.disabled = true;
  el.killSwitchButton.textContent = "Resetting…";
  el.dialogStatus.classList.remove("error");
  el.dialogStatus.textContent = "Clearing saved vyoiōn data…";
  try {
    const response = await fetch("/api/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}"
    });
    let result = {};
    try { result = await response.json(); } catch (_) {}
    if (!response.ok && (response.status === 404 || response.status === 405)) {
      const keysResponse = await fetch("/api/keys", { cache: "no-store" });
      let keysResult = {};
      try { keysResult = await keysResponse.json(); } catch (_) {}
      if (!keysResponse.ok) throw new Error(keysResult.error || "The local key vault could not be reset.");
      for (const profile of (Array.isArray(keysResult.keys) ? keysResult.keys : [])) {
        const removeResponse = await fetch("/api/key/remove", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: String(profile.id || "") })
        });
        let removeResult = {};
        try { removeResult = await removeResponse.json(); } catch (_) {}
        if (!removeResponse.ok) throw new Error(removeResult.error || "A saved API key could not be removed.");
      }
    } else if (!response.ok) {
      throw new Error(result.error || "The local key vault could not be reset.");
    } else if (result.reset !== true) {
      throw new Error("The local app did not confirm its reset. Restart it and try again.");
    }
    ["localStorage", "sessionStorage"].forEach(function (name) {
      try {
        const storage = window[name];
        for (let index = storage.length - 1; index >= 0; index--) {
          const key = storage.key(index);
          if (key && key.startsWith("vyoion.")) storage.removeItem(key);
        }
      } catch (_) {}
    });
    try { document.cookie = "vyoion_health_disclaimer=; Max-Age=0; Path=/; SameSite=Strict"; } catch (_) {}
    if (state.activeChatController) state.activeChatController.abort();
    stopCamera();
    stopVoice();
    stopMicrophoneTest(false);
    window.location.reload();
  } catch (error) {
    el.killSwitchButton.disabled = false;
    el.killSwitchButton.textContent = "Kill switch";
    el.dialogStatus.classList.add("error");
    el.dialogStatus.textContent = (error && error.message) || "Could not reset vyoiōn data. Try again while the local app is running.";
  }
});
el.micToggle.addEventListener("click", toggleVoice);
el.cameraStart.addEventListener("click", startCamera);
el.cameraStop.addEventListener("click", stopCamera);
el.cameraFullscreen.addEventListener("click", toggleCameraFullscreen);
el.videoLiveToggle.addEventListener("click", toggleVideoLive);
document.getElementById("dialog-close").addEventListener("click", closeSettings);
el.analyzeFrame.addEventListener("click", function () {
  const image = captureFrame();
  if (!image) { showToast("Wait for the camera preview to appear, then try again."); return; }
  const typedAsk = el.input.value.trim();
  if (!state.keyReady) {
    if (!typedAsk) el.input.value = "What can you see in this frame?";
    state.attachments.push(image);
    renderAttachments();
    openSettings();
    el.dialogStatus.textContent = "Add your cloud API key, then send the camera frame from the message box.";
    return;
  }
  if (state.busy) { showToast("Hold on, still answering the last message."); return; }
  setConversationCollapsed(false);
  const ask = typedAsk || "What can you see in this frame? Describe what is visible and point out anything that may matter for my health.";
  if (typedAsk) { el.input.value = ""; resizeInput(); }
  sendMessage(ask, image);
  const conv = document.getElementById("conversation");
  if (conv) setTimeout(function () { conv.scrollIntoView({ behavior: "smooth", block: "end" }); }, 250);
});
el.dialog.addEventListener("click", function (event) {
  const rect = el.dialog.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeSettings();
  });
el.dialog.addEventListener("cancel", function (event) { event.preventDefault(); closeSettings(); });
el.dialog.addEventListener("close", function () {
  el.keyInput.value = "";
  el.keyInput.type = "password";
  el.keyVisibility.textContent = "Show";
});
document.addEventListener("fullscreenchange", function () {
  syncFullscreenButton();
  if (!document.fullscreenElement && el.videoPanel.classList.contains("fullscreen-fallback")) exitFallbackFullscreen();
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && el.videoPanel.classList.contains("fullscreen-fallback")) exitFallbackFullscreen();
});
window.addEventListener("beforeunload", function () { persistChatsNow(); stopCamera(); stopVoice(); stopMicrophoneTest(false); });

try { if (localStorage.getItem("vyoion.voiceGender") === "male") state.voiceGender = "male"; } catch (_) {}
try { state.microphoneDeviceId = localStorage.getItem("vyoion.microphoneDeviceId") || ""; } catch (_) {}
try { state.cameraDeviceId = localStorage.getItem("vyoion.cameraDeviceId") || ""; } catch (_) {}
try { setTheme(localStorage.getItem("vyoion.theme") || "light", false); } catch (_) { setTheme("light", false); }
try { state.thinkingLevel = localStorage.getItem("vyoion.thinkingLevel") || "off"; } catch (_) { state.thinkingLevel = "off"; }
state.restoringHistory = true;
initializeChatStorage();
setThinkingLevel(state.thinkingLevel);
state.restoringHistory = false;
try { setSidebarCollapsed(localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "yes", false); }
catch (_) { setSidebarCollapsed(false, false); }
el.voiceGender.value = state.voiceGender;
refreshMicrophoneDevices();
refreshCameraDevices();
rerenderHistory();
updateWelcome();
refreshKeyStatus();
initializeOrb();
initializeScrollReveals();
/* ===== v4: logo avatar, health profile, key flows ===== */
function logoAvatar() {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 200 160");
  svg.setAttribute("class", "avatar-logo");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", "#vy-logo");
  svg.appendChild(use);
  return svg;
}

const PROFILE_KEY = "vyoion.healthProfile";
const PROFILE_STATE_KEY = "vyoion.profileState";
const profileUi = { index: 0, answers: null, then: null };
function pEl(id) { return document.getElementById(id); }

function emptyAnswers() {
  return { age: "", sex: "", weightValue: "", weightUnit: "kg", heightUnit: "cm", heightCm: "", heightFt: "", heightIn: "", blood: "", allergies: [], allergyOther: "", conditions: [], conditionOther: "", diabetes: "", medications: "", notes: "" };
}
function readProfile() {
  try {
    const raw = JSON.parse(localStorage.getItem(PROFILE_KEY) || "null");
    if (raw && raw.answers && typeof raw.answers === "object") return Object.assign(emptyAnswers(), raw.answers);
  } catch (_) {}
  return null;
}
function profileHandled() {
  try { const s = localStorage.getItem(PROFILE_STATE_KEY); return s === "done" || s === "skipped"; } catch (_) { return true; }
}
function cleanText(value, max) {
  return String(value == null ? "" : value).replace(/[\u0000-\u001f<>]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max || 240);
}
function heightInCm(a) {
  if (a.heightUnit === "ft") {
    const ft = parseFloat(a.heightFt), inch = parseFloat(a.heightIn || "0");
    if (ft > 0 && ft < 9) return Math.round((ft * 12 + (inch > 0 && inch < 12 ? inch : 0)) * 2.54);
    return 0;
  }
  const cm = parseFloat(a.heightCm);
  return cm >= 30 && cm <= 260 ? Math.round(cm) : 0;
}
function weightInKg(a) {
  const w = parseFloat(a.weightValue);
  if (!(w > 0 && w < 700)) return 0;
  return Math.round((a.weightUnit === "lb" ? w * 0.45359237 : w) * 10) / 10;
}
function listWithOther(list, other) {
  const items = (list || []).filter(function (item) { return item !== "None"; }).map(function (item) { return cleanText(item, 60); });
  const extra = cleanText(other, 160);
  if (extra) items.push(extra);
  if (!items.length && (list || []).indexOf("None") >= 0) return "None";
  return items.join(", ");
}
function profileLines(a) {
  const lines = [];
  const age = parseInt(a.age, 10);
  if (age >= 0 && age <= 120) lines.push(["Age", age + " years"]);
  if (a.sex) lines.push(["Sex", cleanText(a.sex, 30)]);
  const kg = weightInKg(a);
  if (kg) lines.push(["Weight", kg + " kg"]);
  const cm = heightInCm(a);
  if (cm) lines.push(["Height", cm + " cm"]);
  if (kg && cm) lines.push(["BMI", (kg / Math.pow(cm / 100, 2)).toFixed(1)]);
  if (a.blood) lines.push(["Blood group", cleanText(a.blood, 20)]);
  const allergies = listWithOther(a.allergies, a.allergyOther);
  if (allergies) lines.push(["Allergies", allergies === "None" ? "none reported" : allergies]);
  const conditions = listWithOther(a.conditions, a.conditionOther);
  if (conditions) lines.push(["Regular conditions", conditions === "None" ? "none reported" : conditions]);
  if (a.diabetes) lines.push(["Diabetes", cleanText(a.diabetes, 40)]);
  const meds = cleanText(a.medications, 400);
  if (meds) lines.push(["Regular medicines", meds]);
  const notes = cleanText(a.notes, 400);
  if (notes) lines.push(["Other notes", notes]);
  return lines;
}
function profileContext() {
  const a = readProfile();
  if (!a) return "";
  return profileLines(a).map(function (line) { return "- " + line[0] + ": " + line[1]; }).join("\n");
}

const PROFILE_QS = [
  { key: "age", type: "age", title: "How old are you?", hint: "Doses and health risks change with age." },
  { key: "sex", type: "chips", title: "What's your sex?", hint: "Some advice and medicines depend on it.", options: ["Female", "Male", "Other", "Prefer not to say"] },
  { key: "weight", type: "weight", title: "What's your weight?", hint: "Used to fit medicine and nutrition guidance to you." },
  { key: "height", type: "height", title: "And your height?", hint: "Together with weight it gives your BMI." },
  { key: "blood", type: "chips", title: "What's your blood group?", hint: "Helpful for reports and emergencies.", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Not sure"] },
  { key: "allergies", type: "multi", other: "allergyOther", title: "Do you have any allergies?", hint: "Medicines, foods, dust, latex. vyoiōn will steer clear of them.", options: ["None", "Penicillin", "Sulfa drugs", "Aspirin / NSAIDs", "Peanuts", "Dairy", "Eggs", "Dust", "Pollen", "Latex"], otherLabel: "Anything else you're allergic to" },
  { key: "conditions", type: "multi", other: "conditionOther", title: "Any condition you live with regularly?", hint: "Pick all that apply, or add your own.", options: ["None", "High blood pressure", "Asthma", "Thyroid", "Heart condition", "Kidney disease", "Liver disease", "PCOS / PCOD", "Epilepsy", "Migraine"], otherLabel: "Another condition" },
  { key: "diabetes", type: "chips", title: "Are you diabetic?", hint: "This changes food, medicine and lab advice.", options: ["No", "Type 1", "Type 2", "Pre-diabetic", "Gestational", "Not sure"] },
  { key: "medications", type: "text", title: "Which medicines do you take regularly?", hint: "Name and dose if you know it. Include supplements.", placeholder: "e.g. Metformin 500 mg twice daily", none: true },
  { key: "notes", type: "text", title: "Anything else vyoiōn should always keep in mind?", hint: "Pregnancy, past surgeries, smoking, alcohol, diet. Optional.", placeholder: "Anything that matters for your health" }
];

function qAnswered(q, a) {
  switch (q.type) {
    case "age": { const n = parseInt(a.age, 10); return n >= 0 && n <= 120; }
    case "weight": return weightInKg(a) > 0;
    case "height": return heightInCm(a) > 0;
    case "chips": return Boolean(a[q.key]);
    case "multi": return (a[q.key] || []).length > 0 || cleanText(a[q.other]).length > 0;
    case "text": return cleanText(a[q.key]).length > 0;
    default: return true;
  }
}

function chipRow(options, isOn, onPick) {
  const row = document.createElement("div");
  row.className = "p-chips";
  options.forEach(function (label) {
    const chip = document.createElement("button");
    chip.type = "button"; chip.className = "pchip"; chip.textContent = label;
    chip.setAttribute("aria-pressed", isOn(label) ? "true" : "false");
    chip.addEventListener("click", function () { onPick(label); row.querySelectorAll(".pchip").forEach(function (c) { c.setAttribute("aria-pressed", isOn(c.textContent) ? "true" : "false"); }); refreshProfileNav(); });
    row.appendChild(chip);
  });
  return row;
}
function inputEl(opts) {
  const input = document.createElement(opts.area ? "textarea" : "input");
  if (!opts.area) { input.type = opts.type || "text"; if (opts.inputmode) input.inputMode = opts.inputmode; }
  if (opts.min != null) input.min = opts.min;
  if (opts.max != null) input.max = opts.max;
  if (opts.step) input.step = opts.step;
  input.placeholder = opts.placeholder || "";
  input.autocomplete = "off"; input.spellcheck = false;
  input.setAttribute("aria-label", opts.label || "Answer");
  input.value = opts.value || "";
  input.addEventListener("input", function () { opts.onInput(input.value); refreshProfileNav(); });
  if (!opts.area) input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!pEl("profile-next").disabled) pEl("profile-next").click(); } });
  return input;
}
function unitChips(units, current, onPick) {
  return chipRow(units, function (u) { return current() === u; }, onPick);
}

function renderProfileCard(q, index) {
  const a = profileUi.answers;
  const card = document.createElement("section");
  card.className = "profile-card";
  card.setAttribute("aria-label", "Question " + (index + 1));
  const step = document.createElement("small");
  step.textContent = q.type === "review" ? "All set" : "Question " + (index + 1) + " of " + PROFILE_QS.length;
  const h = document.createElement("h3");
  h.textContent = q.title || "Here's what vyoiōn will remember";
  card.append(step, h);
  if (q.hint) { const p = document.createElement("p"); p.className = "p-hint"; p.textContent = q.hint; card.appendChild(p); }
  if (q.type === "age") {
    card.appendChild(inputEl({ type: "number", inputmode: "numeric", min: 0, max: 120, placeholder: "Your age in years", label: "Age", value: a.age, onInput: function (v) { a.age = v; } }));
  } else if (q.type === "weight") {
    const row = document.createElement("div"); row.className = "p-row";
    row.appendChild(inputEl({ type: "number", inputmode: "decimal", min: 1, max: 700, step: "any", placeholder: "Weight", label: "Weight", value: a.weightValue, onInput: function (v) { a.weightValue = v; } }));
    row.appendChild(unitChips(["kg", "lb"], function () { return a.weightUnit; }, function (u) { a.weightUnit = u; }));
    card.appendChild(row);
  } else if (q.type === "height") {
    const holder = document.createElement("div"); holder.className = "p-row";
    function drawHeight() {
      holder.replaceChildren();
      if (a.heightUnit === "ft") {
        holder.appendChild(inputEl({ type: "number", inputmode: "numeric", min: 1, max: 8, placeholder: "ft", label: "Feet", value: a.heightFt, onInput: function (v) { a.heightFt = v; } }));
        holder.appendChild(inputEl({ type: "number", inputmode: "numeric", min: 0, max: 11, placeholder: "in", label: "Inches", value: a.heightIn, onInput: function (v) { a.heightIn = v; } }));
      } else {
        holder.appendChild(inputEl({ type: "number", inputmode: "numeric", min: 30, max: 260, placeholder: "Height in cm", label: "Height in centimetres", value: a.heightCm, onInput: function (v) { a.heightCm = v; } }));
      }
      holder.appendChild(unitChips(["cm", "ft"], function () { return a.heightUnit; }, function (u) { a.heightUnit = u; drawHeight(); }));
    }
    drawHeight();
    card.appendChild(holder);
  } else if (q.type === "chips") {
    card.appendChild(chipRow(q.options, function (o) { return a[q.key] === o; }, function (o) { a[q.key] = a[q.key] === o ? "" : o; }));
  } else if (q.type === "multi") {
    card.appendChild(chipRow(q.options, function (o) { return (a[q.key] || []).indexOf(o) >= 0; }, function (o) {
      let list = (a[q.key] || []).slice();
      const at = list.indexOf(o);
      if (at >= 0) list.splice(at, 1);
      else { if (o === "None") { list = []; a[q.other] = ""; const field = card.querySelector("input.p-other"); if (field) field.value = ""; } else list = list.filter(function (x) { return x !== "None"; }); list.push(o); }
      a[q.key] = list;
    }));
    const other = inputEl({ type: "text", placeholder: q.otherLabel || "Something else", label: q.otherLabel || "Other", value: a[q.other], onInput: function (v) { a[q.other] = v; if (cleanText(v) && (a[q.key] || []).indexOf("None") >= 0) { a[q.key] = a[q.key].filter(function (x) { return x !== "None"; }); card.querySelectorAll(".pchip").forEach(function (c) { c.setAttribute("aria-pressed", a[q.key].indexOf(c.textContent) >= 0 ? "true" : "false"); }); } } });
    other.classList.add("p-other"); other.style.fontSize = "15px";
    card.appendChild(other);
  } else if (q.type === "text") {
    card.appendChild(inputEl({ area: true, placeholder: q.placeholder, label: q.title, value: a[q.key], onInput: function (v) { a[q.key] = v; } }));
    if (q.none) card.appendChild(chipRow(["I take none"], function () { return a[q.key] === "None"; }, function () { const area = card.querySelector("textarea"); a[q.key] = a[q.key] === "None" ? "" : "None"; area.value = a[q.key] === "None" ? "" : a[q.key]; }));
  } else if (q.type === "review") {
    const box = document.createElement("div"); box.className = "p-review"; box.id = "profile-review"; card.appendChild(box);
  }
  return card;
}
function fillReview() {
  const box = pEl("profile-review");
  if (!box) return;
  box.replaceChildren();
  const lines = profileLines(profileUi.answers);
  if (!lines.length) { const p = document.createElement("div"); p.textContent = "You didn't answer anything, so vyoiōn will answer in general terms. You can add details later in Settings."; box.appendChild(p); return; }
  lines.forEach(function (line) { const row = document.createElement("div"); const b = document.createElement("b"); b.textContent = line[0] + ": "; row.append(b, document.createTextNode(line[1])); box.appendChild(row); });
}
function buildProfileCards() {
  const track = pEl("profile-track"), prog = pEl("profile-progress");
  track.replaceChildren(); prog.replaceChildren();
  PROFILE_QS.concat([{ type: "review" }]).forEach(function (q, i) {
    track.appendChild(renderProfileCard(q, i));
    prog.appendChild(document.createElement("i"));
  });
}
function refreshProfileNav() {
  const i = profileUi.index, last = PROFILE_QS.length;
  const next = pEl("profile-next"), skip = pEl("profile-skip"), back = pEl("profile-back");
  const onReview = i === last;
  const answered = onReview || qAnswered(PROFILE_QS[i], profileUi.answers);
  next.textContent = onReview ? "Save and start" : "Continue";
  next.disabled = !answered;
  skip.hidden = onReview || answered;
  back.style.visibility = i === 0 ? "hidden" : "visible";
}
function goProfile(i) {
  const last = PROFILE_QS.length;
  profileUi.index = Math.max(0, Math.min(last, i));
  const track = pEl("profile-track");
  track.style.transition = "";
  track.style.transform = "translateX(" + (-profileUi.index * 100) + "%)";
  Array.from(track.children).forEach(function (card, idx) { card.inert = idx !== profileUi.index; });
  Array.from(pEl("profile-progress").children).forEach(function (dot, idx) { dot.className = idx < profileUi.index ? "done" : idx === profileUi.index ? "now" : ""; });
  if (profileUi.index === last) fillReview();
  refreshProfileNav();
  window.setTimeout(function () {
    const card = track.children[profileUi.index];
    const field = card && card.querySelector("input:not(.p-other), textarea");
    if (field && !(window.matchMedia && window.matchMedia("(pointer: coarse)").matches)) field.focus({ preventScroll: true });
  }, 380);
}
function closeProfileDialog() {
  const d = pEl("profile-dialog");
  if (!d.open) return;
  d.classList.add("closing");
  window.setTimeout(function () { d.close(); d.classList.remove("closing"); }, 260);
}
function runProfileThen() { const f = profileUi.then; profileUi.then = null; if (typeof f === "function") f(); }
function openProfile(then) {
  profileUi.answers = readProfile() || emptyAnswers();
  profileUi.then = then || null;
  buildProfileCards();
  const d = pEl("profile-dialog");
  if (!d.open) d.showModal();
  goProfile(0);
}
function finishProfile() {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ v: 1, answers: profileUi.answers, updated: Date.now() }));
    localStorage.setItem(PROFILE_STATE_KEY, "done");
  } catch (_) {}
  closeProfileDialog();
  showToast("Saved. vyoiōn will use this in every answer.");
  renderProfileSettings(); renderProfileChip();
  runProfileThen();
}
function laterProfile() {
  try { if (!readProfile()) localStorage.setItem(PROFILE_STATE_KEY, "skipped"); } catch (_) {}
  closeProfileDialog();
  renderProfileSettings(); renderProfileChip();
  runProfileThen();
}
function renderProfileSettings() {
  const box = pEl("profile-summary");
  if (!box) return;
  box.replaceChildren();
  const a = readProfile();
  const lines = a ? profileLines(a) : [];
  if (!lines.length) { const p = document.createElement("div"); p.textContent = "Not set up yet. vyoiōn answers in general terms until you add your details."; box.appendChild(p); }
  lines.forEach(function (line) { const row = document.createElement("div"); const b = document.createElement("b"); b.textContent = line[0] + ": "; row.append(b, document.createTextNode(line[1])); box.appendChild(row); });
  pEl("profile-edit").textContent = a ? "Edit" : "Set up";
  pEl("profile-delete").hidden = !a;
}
function renderProfileChip() {
  const chip = pEl("profile-chip");
  if (!chip) return;
  chip.hidden = false;
  chip.textContent = readProfile() ? "Personalized for you · Edit" : "Personalize vyoiōn";
}
function afterDisclaimer() {
  if (!profileHandled()) openProfile(showOnboarding);
  else showOnboarding();
}

pEl("profile-next").addEventListener("click", function () { if (profileUi.index >= PROFILE_QS.length) finishProfile(); else goProfile(profileUi.index + 1); });
pEl("profile-back").addEventListener("click", function () { goProfile(profileUi.index - 1); });
pEl("profile-skip").addEventListener("click", function () { goProfile(profileUi.index + 1); });
pEl("profile-later").addEventListener("click", laterProfile);
pEl("profile-dialog").addEventListener("cancel", function (event) { event.preventDefault(); laterProfile(); });
pEl("profile-edit").addEventListener("click", function () { openProfile(null); });
pEl("profile-chip").addEventListener("click", function () { openProfile(null); });
pEl("profile-delete").addEventListener("click", function () {
  if (!window.confirm("Delete your health profile from this device? vyoiōn will go back to general answers.")) return;
  try { localStorage.removeItem(PROFILE_KEY); localStorage.setItem(PROFILE_STATE_KEY, "skipped"); } catch (_) {}
  renderProfileSettings(); renderProfileChip();
  showToast("Health profile deleted.");
});
(function bindProfileSwipe() {
  const vp = pEl("profile-viewport");
  let startX = 0, dx = 0, active = false;
  vp.addEventListener("pointerdown", function (e) {
    if (e.target.closest("input, textarea, select, button")) return;
    active = true; startX = e.clientX; dx = 0;
    pEl("profile-track").style.transition = "none";
    try { vp.setPointerCapture(e.pointerId); } catch (_) {}
  });
  vp.addEventListener("pointermove", function (e) {
    if (!active) return;
    dx = e.clientX - startX;
    pEl("profile-track").style.transform = "translateX(calc(" + (-profileUi.index * 100) + "% + " + dx + "px))";
  });
  function end() {
    if (!active) return;
    active = false;
    if (dx < -70) goProfile(profileUi.index + 1);
    else if (dx > 70) goProfile(profileUi.index - 1);
    else goProfile(profileUi.index);
  }
  vp.addEventListener("pointerup", end);
  vp.addEventListener("pointercancel", end);
})();
document.addEventListener("keydown", function (event) {
  const d = pEl("profile-dialog");
  if (!d.open || event.target.closest("input, textarea")) return;
  if (event.key === "ArrowRight" && !pEl("profile-next").disabled) goProfile(profileUi.index + 1);
  if (event.key === "ArrowLeft") goProfile(profileUi.index - 1);
});
renderProfileSettings();
renderProfileChip();

/* ----- settings: jump to a section inside the dialog ----- */
function scrollSettingsTo(id) {
  window.setTimeout(function () {
    const target = pEl(id);
    if (!target) return;
    let box = target.parentElement;
    while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    if (!box || box === document.body) return;
    const t = target.getBoundingClientRect(), b = box.getBoundingClientRect();
    box.scrollTo({ top: box.scrollTop + (t.top - b.top) - 24, behavior: "smooth" });
  }, 420);
}

/* ----- keys: never keep an unverified key, and never loop back to Settings ----- */
async function serverHasKey() {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    if (!response.ok) return false;
    const status = await response.json();
    if (status && status.configured) {
      state.keyReady = true;
      state.provider = String(status.provider || state.provider);
      updateWelcome();
      return true;
    }
  } catch (_) {}
  return false;
}
async function discardUnverifiedKey(before) {
  try {
    const ids = Array.from(el.savedKeySelect.options).map(function (o) { return o.value; }).filter(Boolean);
    const added = ids.filter(function (id) { return before.ids.indexOf(id) < 0; });
    if (!added.length) return false;
    for (const id of added) await removeSavedKey(id);
    if (before.previousId) { try { await selectSavedKey(before.previousId); } catch (_) {} }
    try { await refreshSavedKeys(before.previousId || ""); } catch (_) {}
    return true;
  } catch (_) { return false; }
}

/* ---------- UI sounds: tiny synthesized cues, no audio files ---------- */
const vySound = (function () {
  let ctx = null, last = {};
  function enabled() { try { return localStorage.getItem("vyoion.sounds") !== "off"; } catch (_) { return true; } }
  function context() {
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C({ latencyHint: "interactive" }); } catch (_) { return null; } }
    if (ctx.state === "suspended") ctx.resume().catch(function () {});
    return ctx;
  }
  function tone(c, freq, at, dur, vol, type, slideTo) {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  const SOUNDS = {
    tick:       function (c) { tone(c, 1900, 0, 0.035, 0.03, "sine", 1300); },
    send:       function (c) { tone(c, 520, 0, 0.1, 0.055, "sine", 820); },
    incoming:   function (c) { tone(c, 660, 0, 0.11, 0.06, "triangle"); tone(c, 990, 0.085, 0.16, 0.055, "sine"); },
    notify:     function (c) { tone(c, 760, 0, 0.1, 0.045, "sine", 900); },
    error:      function (c) { tone(c, 340, 0, 0.16, 0.075, "triangle", 250); tone(c, 240, 0.14, 0.24, 0.075, "triangle", 170); },
    connecting: function (c) { tone(c, 440, 0, 0.09, 0.04, "sine"); tone(c, 554, 0.11, 0.09, 0.04, "sine"); tone(c, 659, 0.22, 0.11, 0.04, "sine"); },
    connected:  function (c) { tone(c, 523, 0, 0.16, 0.06, "sine"); tone(c, 784, 0.1, 0.3, 0.06, "sine"); tone(c, 1568, 0.1, 0.2, 0.012, "sine"); },
    end:        function (c) { tone(c, 659, 0, 0.12, 0.05, "sine"); tone(c, 440, 0.1, 0.22, 0.05, "sine"); },
    play:       function (c) { tone(c, 600, 0, 0.08, 0.045, "sine", 900); tone(c, 900, 0.07, 0.1, 0.035, "sine"); }
  };
  function play(name) {
    if (!enabled() || !SOUNDS[name]) return;
    const now = performance.now(), gap = name === "tick" ? 45 : 120;
    if (last[name] && now - last[name] < gap) return;
    last[name] = now;
    const c = context();
    if (c) { try { SOUNDS[name](c); } catch (_) {} }
  }
  const unlock = function () { context(); document.removeEventListener("pointerdown", unlock, true); document.removeEventListener("keydown", unlock, true); };
  document.addEventListener("pointerdown", unlock, true);
  document.addEventListener("keydown", unlock, true);
  const QUIET = "#send-button, #mic-toggle, #video-live-toggle, #mic-test, #camera-start, #camera-stop";
  document.addEventListener("pointerdown", function (event) {
    const target = event.target instanceof Element ? event.target.closest("button, summary, select, [role='button'], [role='tab'], .pchip, input[type='checkbox'], input[type='radio']") : null;
    if (!target || target.disabled || target.matches(QUIET) || target.closest(QUIET)) return;
    play("tick");
  }, true);
  return { play: play };
})();
function sfx(name) { vySound.play(name); }

initializeLaunchIntro(initializeHealthDisclaimer);

function hideChat(id) {
  const chat = state.chats.find(function (item) { return item.id === id; });
  if (!chat) return;
  if (state.busy && id === state.currentChatId) { closeChatActionMenus(); showToast("Stop the current reply before hiding this chat."); return; }
  chat.hidden = true;
  closeChatActionMenus();
  if (id === state.currentChatId) startNewChat();
  else { renderChatList(); persistChatsNow(); }
  showToast("Chat hidden. Find it in Settings under Hidden chats.");
}

const HIDDEN_PASS_KEY = "vyoion.hiddenPass";
const hiddenUi = { unlocked: false, fails: 0, lockedUntil: 0 };
function hEl(id) { return document.getElementById(id); }
function toB64(buffer) { let text = ""; new Uint8Array(buffer).forEach(function (byte) { text += String.fromCharCode(byte); }); return btoa(text); }
function fromB64(text) { return Uint8Array.from(atob(text), function (character) { return character.charCodeAt(0); }); }
async function derivePassHash(pass, saltBytes, iterations) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveBits"]);
  return toB64(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltBytes, iterations: iterations, hash: "SHA-256" }, material, 256));
}
function readHiddenPass() { try { return JSON.parse(localStorage.getItem(HIDDEN_PASS_KEY) || "null"); } catch (_) { return null; } }
function setHiddenStatus(text, isError) { const node = hEl("hidden-status"); if (node) { node.textContent = text; node.classList.toggle("error", Boolean(isError)); } }
function renderHiddenSection() {
  if (!hEl("hidden-chats-section")) return;
  const stored = readHiddenPass();
  const unlocked = hiddenUi.unlocked && stored;
  hEl("hidden-lock").hidden = Boolean(unlocked);
  hEl("hidden-list").hidden = !unlocked;
  hEl("hidden-unlocked-bar").hidden = !unlocked;
  hEl("hidden-pass2").hidden = Boolean(stored);
  hEl("hidden-unlock").textContent = stored ? "Unlock" : "Create passphrase";
  hEl("hidden-forgot").hidden = !stored;
  hEl("hidden-pass").placeholder = stored ? "Passphrase" : "New passphrase (any characters, 4+)";
  const list = hEl("hidden-list");
  list.replaceChildren();
  if (!unlocked) return;
  const hidden = state.chats.filter(function (chat) { return chat.hidden; });
  if (!hidden.length) {
    const empty = document.createElement("p");
    empty.className = "voice-preference-note";
    empty.textContent = "No hidden chats. Use the ··· menu on a chat in the sidebar and choose Hide chat.";
    list.appendChild(empty);
    return;
  }
  hidden.forEach(function (chat) {
    const row = document.createElement("div");
    row.className = "hidden-row";
    const title = document.createElement("span");
    title.className = "hidden-row-title"; title.textContent = chat.title;
    const open = document.createElement("button");
    open.type = "button"; open.className = "secondary-button small-action"; open.textContent = "Open";
    open.addEventListener("click", function () { closeSettings(); setTimeout(function () { openChat(chat.id); }, 320); });
    const unhide = document.createElement("button");
    unhide.type = "button"; unhide.className = "secondary-button small-action"; unhide.textContent = "Unhide";
    unhide.addEventListener("click", function () { chat.hidden = false; renderChatList(); persistChatsNow(); renderHiddenSection(); showToast("Chat is back in your sidebar."); });
    row.append(title, open, unhide);
    list.appendChild(row);
  });
}
async function submitHiddenPass() {
  if (!(window.crypto && crypto.subtle)) { setHiddenStatus("This browser cannot protect a passphrase here.", true); return; }
  const pass = hEl("hidden-pass").value.normalize("NFKC");
  const stored = readHiddenPass();
  if (pass.length < 4 || pass.length > 256) { setHiddenStatus("Use 4 or more characters. Any letters, numbers, symbols or spaces work.", true); return; }
  try {
    if (!stored) {
      if (pass !== hEl("hidden-pass2").value.normalize("NFKC")) { setHiddenStatus("The two passphrases do not match.", true); return; }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const hash = await derivePassHash(pass, salt, 150000);
      localStorage.setItem(HIDDEN_PASS_KEY, JSON.stringify({ salt: toB64(salt), hash: hash, iterations: 150000 }));
      hiddenUi.unlocked = true; setHiddenStatus("", false);
    } else {
      if (Date.now() < hiddenUi.lockedUntil) { setHiddenStatus("Too many tries. Wait a few seconds.", true); return; }
      const hash = await derivePassHash(pass, fromB64(stored.salt), Number(stored.iterations) || 150000);
      if (hash !== stored.hash) {
        hiddenUi.fails += 1;
        if (hiddenUi.fails >= 5) { hiddenUi.fails = 0; hiddenUi.lockedUntil = Date.now() + 30000; setHiddenStatus("Too many tries. Wait 30 seconds.", true); }
        else setHiddenStatus("Wrong passphrase.", true);
        return;
      }
      hiddenUi.fails = 0; hiddenUi.unlocked = true; setHiddenStatus("", false);
    }
  } catch (error) { setHiddenStatus("Could not check the passphrase.", true); return; }
  hEl("hidden-pass").value = ""; hEl("hidden-pass2").value = "";
  renderHiddenSection();
}
function lockHidden() { hiddenUi.unlocked = false; if (hEl("hidden-pass")) { hEl("hidden-pass").value = ""; hEl("hidden-pass2").value = ""; } setHiddenStatus("", false); renderHiddenSection(); }
if (hEl("hidden-unlock")) {
  hEl("hidden-unlock").addEventListener("click", submitHiddenPass);
  [hEl("hidden-pass"), hEl("hidden-pass2")].forEach(function (input) { input.addEventListener("keydown", function (event) { if (event.key === "Enter") { event.preventDefault(); submitHiddenPass(); } }); });
  hEl("hidden-lock-now").addEventListener("click", lockHidden);
  hEl("hidden-forgot").addEventListener("click", function () {
    if (!window.confirm("Reset the passphrase? This permanently deletes all hidden chats.")) return;
    try { localStorage.removeItem(HIDDEN_PASS_KEY); } catch (_) {}
    state.chats = state.chats.filter(function (chat) { return !chat.hidden; });
    renderChatList(); persistChatsNow(); lockHidden(); setHiddenStatus("Passphrase reset. Hidden chats were deleted.", false);
  });
  el.dialog.addEventListener("close", lockHidden);
  renderHiddenSection();
}

function renderModelMenu() {
  const menu = hEl("model-menu");
  if (!menu) return;
  const models = state.providerModels || [];
  menu.hidden = !models.length || Boolean(state.sharedApi);
  if (menu.hidden) { menu.open = false; return; }
  const current = el.modelSelect.value;
  const found = models.find(function (model) { return String(model.id) === current; });
  const name = String(found ? (found.name || found.id) : current || "Model");
  hEl("model-menu-label").textContent = name.length > 24 ? name.slice(0, 22) + "…" : name;
  const noteNode = hEl("model-note");
  if (noteNode) {
    const check = state.modelCheck;
    noteNode.textContent = !check ? "Only models that answered a test request are listed."
      : check.probed ? check.count + " working model" + (check.count === 1 ? "" : "s") + ". Out-of-quota and non-chat models are hidden. (App 2026-12-16b, server " + check.build + ")"
      : "Your serve.ps1 is the OLD version, so unverified models are listed. Replace serve.ps1 and restart. (App 2026-12-16b)";
  }
  const list = hEl("model-list");
  list.replaceChildren();
  models.forEach(function (model) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "model-item" + (String(model.id) === current ? " active" : "");
    const label = document.createElement("span");
    label.textContent = String(model.name || model.id);
    const features = document.createElement("small");
    features.textContent = (model.vision ? "image" : "text") + (model.pdf ? " + PDF" : "");
    button.append(label, features);
    button.addEventListener("click", async function () {
      menu.open = false;
      if (String(model.id) === el.modelSelect.value) return;
      if (state.busy) { showToast("Wait for the reply to finish before changing the model."); return; }
      try {
        await selectProviderModel(String(model.id));
        el.modelSelect.value = String(model.id);
        renderModelMenu();
        showToast("Now using " + String(model.name || model.id));
      } catch (error) { showToast(error && error.message ? error.message : "Could not change the model."); }
    });
    list.appendChild(button);
  });
}
document.addEventListener("click", function (event) { const menu = hEl("model-menu"); if (menu && menu.open && !menu.contains(event.target)) menu.open = false; });
el.modelSelect.addEventListener("change", function () { setTimeout(renderModelMenu, 600); });
renderModelMenu();
(function inlineSettingsErrors() {
  const status = el.dialogStatus;
  if (!status) return;
  const bubble = document.createElement("div");
  bubble.className = "field-error"; bubble.setAttribute("role", "alert"); bubble.hidden = true;
  let marked = null;
  function clear() {
    bubble.hidden = true; bubble.textContent = "";
    if (marked) { marked.classList.remove("has-error"); marked = null; }
  }
  function show() {
    const text = status.textContent.trim();
    if (!status.classList.contains("error") || !text) { clear(); return; }
    let field = el.keyInput;
    if (/base url|endpoint/i.test(text) && document.getElementById("api-base-url")) field = document.getElementById("api-base-url");
    else if (/\bmodel\b/i.test(text) && !/\bkey\b/i.test(text) && el.modelSelect) field = el.modelSelect;
    const anchor = field.closest(".key-input-wrap") || field;
    if (marked && marked !== field) marked.classList.remove("has-error");
    marked = field; field.classList.add("has-error");
    if (bubble.textContent !== text || bubble.hidden) sfx("error");
    bubble.textContent = text; bubble.hidden = false;
    anchor.insertAdjacentElement("afterend", bubble);
    try {
      let box = bubble.parentElement;
      while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      if (box && box !== document.body && box !== document.documentElement) {
        window.requestAnimationFrame(function () {
          const b = bubble.getBoundingClientRect(), c = box.getBoundingClientRect();
          if (b.bottom > c.bottom - 16) box.scrollTo({ top: box.scrollTop + (b.bottom - c.bottom) + 28, behavior: "smooth" });
          else if (b.top < c.top + 16) box.scrollTo({ top: Math.max(0, box.scrollTop - (c.top - b.top) - 28), behavior: "smooth" });
        });
      }
    } catch (_) {}
  }
  new MutationObserver(show).observe(status, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  [el.keyInput, document.getElementById("api-base-url"), el.providerSelect].forEach(function (node) { if (node) node.addEventListener("input", clear); });
})();
if (hEl("model-recheck")) hEl("model-recheck").addEventListener("click", async function () {
  const button = hEl("model-recheck");
  button.disabled = true; button.textContent = "Checking models…";
  try {
    const result = await verifyKeyAccess(true);
    renderProviderModels(result.models, result.model);
    updateProviderCapabilities(result.capabilities);
    showToast(result.models.length + " working model" + (result.models.length === 1 ? "" : "s") + " found.");
  } catch (error) { showToast(error && error.message ? error.message : "Could not re-check the models."); }
  finally { button.disabled = false; button.textContent = "Re-check models"; renderModelMenu(); }
});

function copyToClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  return new Promise(function (resolve, reject) {
    try {
      const area = document.createElement("textarea");
      area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      const ok = document.execCommand("copy"); area.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    } catch (error) { reject(error); }
  });
}

function resendFrom(index, text, keepAttachments) {
  if (state.busy) { showToast("Hold on, still answering the last message."); return; }
  const recent = state.recentReportAttachments.slice();
  state.history.length = index;
  rerenderHistory();
  state.attachments = keepAttachments ? recent : [];
  renderAttachments();
  sendMessage(text);
}

function startEditMessage(message, content, bubble, bar) {
  if (state.busy) { showToast("Wait for the reply to finish before editing."); return; }
  const wrap = document.createElement("div");
  wrap.className = "msg-edit";
  const area = document.createElement("textarea");
  area.value = message.text;
  area.setAttribute("aria-label", "Edit your message");
  const row = document.createElement("div");
  row.className = "msg-edit-row";
  const cancel = document.createElement("button");
  cancel.type = "button"; cancel.className = "secondary-button"; cancel.textContent = "Cancel";
  const save = document.createElement("button");
  save.type = "button"; save.className = "primary-button"; save.textContent = "Save and resend";
  row.appendChild(cancel); row.appendChild(save);
  wrap.appendChild(area); wrap.appendChild(row);
  bubble.replaceWith(wrap);
  bar.style.display = "none";
  area.focus(); area.setSelectionRange(area.value.length, area.value.length);
  cancel.addEventListener("click", function () { wrap.replaceWith(bubble); bar.style.display = ""; });
  save.addEventListener("click", function () {
    const text = area.value.trim();
    if (!text) { area.focus(); return; }
    const index = state.history.indexOf(message);
    if (index < 0) return;
    resendFrom(index, text, (message.attachments || []).length > 0);
  });
  area.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) { event.preventDefault(); save.click(); }
    if (event.key === "Escape") { event.preventDefault(); cancel.click(); }
  });
}

function attachMessageActions(message, content, bubble) {
  if (!message || (message.role !== "user" && message.role !== "assistant") || !String(message.text || "").trim()) return;
  const bar = document.createElement("div");
  bar.className = "message-actions";
  function add(label, icon, handler) {
    const button = document.createElement("button");
    button.type = "button"; button.className = "msg-action"; button.title = label;
    button.setAttribute("aria-label", label);
    button.appendChild(svgIcon(icon));
    button.addEventListener("click", function () { handler(button); });
    bar.appendChild(button);
    return button;
  }
  add("Copy", "i-copy", function (button) {
    copyToClipboard(String(message.text)).then(function () {
      showToast("Copied to clipboard");
      button.replaceChildren(svgIcon("i-check"));
      setTimeout(function () { button.replaceChildren(svgIcon("i-copy")); }, 1400);
    }).catch(function () { showToast("Could not copy. Select the text and copy it manually."); });
  });
  if (message.role === "user") {
    add("Edit prompt", "i-edit", function () { startEditMessage(message, content, bubble, bar); });
  } else {
    add("Regenerate response", "i-refresh", function () {
      const index = state.history.indexOf(message);
      let user = index - 1;
      while (user >= 0 && state.history[user].role !== "user") user--;
      if (user < 0) { showToast("There is no prompt to regenerate from."); return; }
      resendFrom(user, state.history[user].text, (state.history[user].attachments || []).length > 0);
    });
    add("Read aloud", "i-speaker", function () { speakReply(String(message.text), bubble); });
    const up = add("Good response", "i-thumb-up", function () { toggleFeedback("up"); });
    const down = add("Bad response", "i-thumb-down", function () { toggleFeedback("down"); });
    const paint = function () { up.classList.toggle("is-on", message.feedback === "up"); down.classList.toggle("is-on", message.feedback === "down"); };
    function toggleFeedback(value) {
      message.feedback = message.feedback === value ? "" : value;
      paint();
      if (message.feedback) showToast(message.feedback === "up" ? "Thanks, glad that helped." : "Thanks. Try Regenerate for another answer.");
      saveActiveChat();
    }
    paint();
  }
  const stamp = content.querySelector(".message-stamp");
  if (stamp) stamp.after(bar); else content.appendChild(bar);
}

el.input.addEventListener("paste", function (event) {
  const files = event.clipboardData && event.clipboardData.files;
  if (files && files.length) { event.preventDefault(); selectFiles(files); }
});
document.addEventListener("dragover", function (event) {
  if (event.dataTransfer && Array.from(event.dataTransfer.types || []).indexOf("Files") >= 0) event.preventDefault();
});
document.addEventListener("drop", function (event) {
  if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) { event.preventDefault(); selectFiles(event.dataTransfer.files); }
});

const ROUTE_FEATURES = ["text", "voice", "video"];
function routeFields(feature) {
  return { provider: document.getElementById("route-" + feature + "-provider"), base: document.getElementById("route-" + feature + "-base"), key: document.getElementById("route-" + feature + "-key"), model: document.getElementById("route-" + feature + "-model"), status: document.getElementById("route-" + feature + "-status") };
}
function setRouteStatus(feature, text, isError) {
  const fields = routeFields(feature);
  if (!fields.status) return;
  fields.status.textContent = text; fields.status.classList.toggle("error", Boolean(isError));
}
async function loadRoutes() {
  try {
    const response = await fetch("/api/routes");
    if (!response.ok) return;
    const data = await response.json();
    ROUTE_FEATURES.forEach(function (feature) {
      const route = (data.routes || {})[feature] || {};
      const fields = routeFields(feature);
      if (!fields.provider) return;
      fields.provider.value = route.provider || "";
      fields.base.value = route.baseUrl || "";
      fields.model.value = route.model || "";
      fields.key.value = "";
      fields.key.placeholder = route.hasKey ? "API key saved. Leave empty to keep it" : "API key (optional)";
    });
  } catch (error) { /* server may not support routes yet */ }
}
async function saveRoute(feature, clear) {
  const fields = routeFields(feature);
  setRouteStatus(feature, clear ? "Resetting…" : "Saving…", false);
  try {
    const response = await fetch("/api/routes", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feature: feature, clear: Boolean(clear), provider: fields.provider.value, baseUrl: fields.base.value.trim(), key: fields.key.value.trim(), model: fields.model.value.trim() })
    });
    const payload = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(payload.error || "Could not save these settings.");
    await loadRoutes();
    setRouteStatus(feature, clear ? "Using the main key again." : "Saved.", false);
  } catch (error) { setRouteStatus(feature, error.message || "Could not save.", true); }
}
document.querySelectorAll("[data-route-save]").forEach(function (button) { button.addEventListener("click", function () { saveRoute(button.dataset.routeSave, false); }); });
document.querySelectorAll("[data-route-clear]").forEach(function (button) { button.addEventListener("click", function () { saveRoute(button.dataset.routeClear, true); }); });
const advancedDetails = document.getElementById("advanced-settings");
if (advancedDetails) advancedDetails.addEventListener("toggle", function () { if (advancedDetails.open) loadRoutes(); });

