const flashElement = document.getElementById("flash");
const settingsPanel = document.getElementById("settings");
const infiniteCheckbox = document.getElementById("infiniteMode");
const numFlashesInput = document.getElementById("numFlashes");
const tapToAdvance = document.getElementById("tapToAdvance");
const modeSelect = document.getElementById("modeSelect");
const timerDisplay = document.getElementById("timerDisplay");
const timerLabel = document.getElementById("timerLabel");
const timerCountdown = document.getElementById("timerCountdown");
const timerRound = document.getElementById("timerRound");

const wordLists = {
  "word-skills": ["Dribble", "Pass", "Shoot", "Cross"],
  "word-commands": ["Go", "Stop", "Left", "Right"],
  "word-fitness": [
    "Hesitation", "V Cut", "Sole Role", "Double Cut", "Croqueta",
    "Fake Shot", "Inside Outside", "Double Croqueta", "Fake Shot Croqueta"
  ]
};

let flashInterval = null;
let flashCount = 0;
let colors = [];
let isInfinite = false;
let maxFlashes = 10;
let isTapMode = false;
let interval = 2000;
let tabataInterval = null;

const LOCAL_STORAGE_KEY = "customWordLists";

// ========== UTILITY ==========
function getSelectedColors() {
  const checkboxes = document.querySelectorAll('#settings input[type="checkbox"]:checked');
  return Array.from(checkboxes).map(cb => cb.value);
}

function speak(text) {
  if (!text) return;

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-GB';
  utterance.pitch = 1;
  utterance.rate = 1;
  utterance.volume = 1;

  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

function playBeep(type = "short") {
  const beepToggle = document.getElementById("beepToggle");
  if (!beepToggle || !beepToggle.checked) return;

  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = "sine";

  osc.frequency.value = type === "long" ? 800 : 1000;
  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  osc.start();
  osc.stop(ctx.currentTime + (type === "long" ? 0.5 : 0.1));
}

function autoFitFont() {
  const el = flashElement;
  let size = 300;
  el.style.fontSize = size + "px";

  while ((el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight) && size > 40) {
    size -= 4;
    el.style.fontSize = size + "px";
  }
}

// ========== FLASH FUNCTION ==========
function showFlash() {
  const mode = modeSelect.value;
  colors = getSelectedColors();

  if (!colors.length) {
    flashElement.innerText = "⚠️ Select at least one color!";
    document.body.style.backgroundColor = "black";
    stop();
    return;
  }

  const color = colors[Math.floor(Math.random() * colors.length)];
  const number = Math.floor(Math.random() * 10);

  let wordList =
    mode === "word-custom"
      ? document.getElementById("customWordsInput").value
          .split(/[\n,]+/)
          .map(w => w.trim())
          .filter(w => w)
      : wordLists[mode];

  const word = wordList ? wordList[Math.floor(Math.random() * wordList.length)] : "";

  if (mode === "color") {
    document.body.style.backgroundColor = color;
    flashElement.innerText = "";
  } else if (mode === "number") {
    document.body.style.backgroundColor = "black";
    flashElement.innerText = number;
  } else if (mode === "both") {
    document.body.style.backgroundColor = color;
    flashElement.innerText = number;
  } else if (mode.startsWith("word-")) {
    document.body.style.backgroundColor = color;
    flashElement.innerText = word;
    autoFitFont();

    const voiceToggle = document.getElementById("voiceToggle");
    if (voiceToggle?.checked) speak(word);
  } else {
    document.body.style.backgroundColor = color;
    flashElement.innerText = number;
  }

  playBeep();
  flashCount++;

  if (!isInfinite && flashCount >= maxFlashes) {
    stop();
    flashElement.innerText = "Done!";
    document.body.style.backgroundColor = "black";
  }
}

// ========== MODE & SETTINGS ==========
function toggleSettings() {
  settingsPanel.classList.toggle("visible");
}

function toggleFlashCountInput() {
  numFlashesInput.disabled = infiniteCheckbox.checked;
}

function checkMode() {
  const mode = modeSelect.value;
  document.getElementById("tabataSettings").style.display = mode === "tabata" ? "block" : "none";
  document.getElementById("flashSettings").style.display = mode !== "tabata" ? "block" : "none";
  document.getElementById("customWordsSettings").style.display = mode === "word-custom" ? "block" : "none";
}

// ========== CUSTOM LISTS ==========
function populateSavedLists() {
  const dropdown = document.getElementById("savedLists");
  const lists = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "{}");
  dropdown.innerHTML = '<option value="">-- Select a List --</option>';
  Object.keys(lists).forEach(name => {
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    dropdown.appendChild(option);
  });
}

function saveWordList() {
  const name = document.getElementById("listName").value.trim();
  const words = document.getElementById("customWordsInput").value
    .split(/[\n,]+/)
    .map(w => w.trim())
    .filter(w => w);

  if (!name) return alert("Please enter a name for the list.");
  if (!words.length) return alert("Word list is empty.");

  const lists = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "{}");
  lists[name] = words;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(lists));

  populateSavedLists();
  alert(`Saved "${name}" ✅`);
}

function loadSavedList() {
  const name = document.getElementById("savedLists").value;
  const lists = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "{}");
  if (!name || !lists[name]) return;

  document.getElementById("customWordsInput").value = lists[name].join("\n");
  document.getElementById("listName").value = name;
}

function deleteSavedList() {
  const name = document.getElementById("listName").value;
  if (!name) return alert("Enter the list name to delete.");
  const lists = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || "{}");

  if (!lists[name]) return alert("List not found.");
  if (!confirm(`Delete list "${name}"?`)) return;

  delete lists[name];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(lists));
  populateSavedLists();
  document.getElementById("customWordsInput").value = "";
  document.getElementById("listName").value = "";
}

// ========== FLASH & TABATA CONTROL ==========
function start() {
  stop();
  const mode = modeSelect.value;

  if (mode === "tabata") startTabata();
  else startFlashing();
}

function stop() {
  clearInterval(flashInterval);
  clearInterval(tabataInterval);

  flashInterval = null;
  tabataInterval = null;
  flashCount = 0;

  flashElement.innerText = "Ready";
  document.body.style.backgroundColor = "black";
  settingsPanel.classList.add("visible");
}

function startFlashing() {
  flashCount = 0;
  colors = getSelectedColors();
  isInfinite = infiniteCheckbox.checked;
  maxFlashes = parseInt(numFlashesInput.value);
  interval = parseFloat(document.getElementById("interval").value) * 1000;
  isTapMode = tapToAdvance.checked;

  if (colors.length === 0) {
    alert("Please select at least one color.");
    return;
  }

  settingsPanel.classList.remove("visible");
  flashElement.style.display = "flex";
  timerDisplay.style.display = "none";

  if (isTapMode) {
    flashElement.innerText = "Tap to Start";
    document.body.style.backgroundColor = "black";
    flashElement.onclick = () => setTimeout(showFlash, 300);
  } else {
    showFlash();
    flashInterval = setInterval(showFlash, interval);
  }
}

function startTabata() {
  const workTime = parseInt(document.getElementById("workTime").value);
  const restTime = parseInt(document.getElementById("restTime").value);
  const rounds = parseInt(document.getElementById("rounds").value);
  let currentRound = 1;
  let isWorkPhase = true;
  let timeLeft = workTime;

  settingsPanel.classList.remove("visible");
  flashElement.style.display = "none";
  timerDisplay.style.display = "flex";

  function updateTimer() {
    timerLabel.innerText = isWorkPhase ? "Work" : "Rest";
    timerCountdown.innerText = timeLeft;
    timerRound.innerText = `Round ${currentRound}/${rounds}`;
    document.body.className = isWorkPhase ? "work-phase" : "rest-phase";

    if (timeLeft <= 3 && timeLeft > 0) playBeep();
    if (timeLeft === 0) {
      playBeep("long");
      if (isWorkPhase) {
        isWorkPhase = false;
        timeLeft = restTime;
      } else {
        currentRound++;
        if (currentRound > rounds) {
          stop();
          timerLabel.innerText = "Done!";
          timerCountdown.innerText = "";
          timerRound.innerText = "";
          document.body.className = "";
          return;
        }
        isWorkPhase = true;
        timeLeft = workTime;
      }
      setTimeout(() => {
        timeLeft--;
        updateTimer();
      }, 1000);
    } else {
      timeLeft--;
    }
  }

  updateTimer();
  tabataInterval = setInterval(updateTimer, 1000);
}

// ========== INIT ==========
flashElement.addEventListener("click", () => {
  if (isTapMode && (flashCount < maxFlashes || isInfinite)) {
    setTimeout(showFlash, 300);
  }
});

window.addEventListener("DOMContentLoaded", () => {
  populateSavedLists();
  checkMode();
});
