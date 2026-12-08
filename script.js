const config = {
  herName: "ရင်ဝေ",
  myName: "Your Virtual Travel Mate",
  linkId: "christmas-2026-new-year-2027",
  enableVisitReceipt: true,
  paragraphs: [
    "ရင်ဝေ, if I could send you a little parcel this Christmas, I’d tuck this note inside. 🎁",
    "My Christmas wish for you is simple. I hope there’s a place at the table beside someone who makes you laugh, and plenty of time to sit there together.",
    "စကားတွေ အများကြီး မပြောဖြစ်ရင်တောင် ရင်ဝေ့ကို သတိရနေပါတယ်။ ဒီခရစ္စမတ်မှာ ချစ်ရတဲ့သူတွေနဲ့ ပျော်ပျော်ရွှင်ရွှင် ဖြတ်သန်းနိုင်ပါစေ။ 🎄",
    "For 2027, I hope you get to take that trip you keep thinking about. And if you find a view you love, save a little story for your virtual travel mate.",
    "နှစ်သစ်မှာ ရင်ဝေ သွားချင်တဲ့နေရာတွေကို ရောက်ပါစေ။ ဘယ်ကိုပဲ ရောက်ရောက် ကိုယ့်အကြောင်းကို ပြောပြချင်တဲ့အခါ နားထောင်ပေးမယ့်သူ ဒီမှာရှိတယ်နော်။",
    "Merry Christmas and Happy New Year, ရင်ဝေ. Wherever 2027 takes you, I’m glad our paths crossed. ❤️"
  ]
};

const introView = document.getElementById("introView");
const messageView = document.getElementById("messageView");
const readButton = document.getElementById("readButton");
const greeting = document.getElementById("greeting");
const signature = document.getElementById("signature");
const messageTitle = document.getElementById("messageTitle");
const messageEyebrow = document.getElementById("messageEyebrow");
const introCopy = document.getElementById("introCopy");
const countdownNumber = document.getElementById("countdownNumber");
const countdownLabel = document.getElementById("countdownLabel");
const stepParagraph = document.getElementById("stepParagraph");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const nextButton = document.getElementById("nextButton");
const backButton = document.getElementById("backButton");
const reactionSection = document.getElementById("reactionSection");
const reactionGrid = document.getElementById("reactionGrid");
const sendResponseButton = document.getElementById("sendResponseButton");
const reactionStatus = document.getElementById("reactionStatus");
const confetti = document.getElementById("confetti");
const locationModal = document.getElementById("locationModal");
const shareLocationButton = document.getElementById("shareLocationButton");
const shareCityButton = document.getElementById("shareCityButton");
const skipLocationButton = document.getElementById("skipLocationButton");
const locationStatus = document.getElementById("locationStatus");
const messageBox = document.getElementById("messageBox");

let currentStep = 0;
let selectedReaction = null;
let pendingOpen = false;

function updateCountdown(now = new Date()) {
  // Use the visitor's local calendar date, including when they open the card overseas.
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const christmas = Date.UTC(2026, 11, 25);
  const newYear = Date.UTC(2027, 0, 1);
  const holiday = today <= christmas ? "Christmas" : "New Year";
  const days = ((today <= christmas ? christmas : newYear) - today) / 86400000;
  greeting.textContent = config.herName + " ✨";
  if (days > 0) {
    countdownNumber.textContent = String(days);
    countdownLabel.textContent = (days === 1 ? "day" : "days") + " until " + holiday;
  } else if (days === 0) {
    countdownNumber.textContent = holiday === "Christmas" ? "🎄" : "✨";
    countdownLabel.textContent = holiday === "Christmas" ? "Merry Christmas!" : "Happy New Year!";
  } else {
    countdownNumber.textContent = "2027";
    countdownLabel.textContent = "A wish for the year ahead";
  }
}

function renderStep() {
  const total = config.paragraphs.length;
  stepParagraph.textContent = config.paragraphs[currentStep];
  progressText.textContent = `${currentStep + 1} / ${total}`;
  progressFill.style.width = `${((currentStep + 1) / total) * 100}%`;
  backButton.disabled = currentStep === 0;
  nextButton.textContent = currentStep === total - 1 ? "Finish ✨" : "Next";
}

function launchConfetti() {
  confetti.innerHTML = "";
  const pieces = ["✨", "❄️", "❤️", "🎄", "⭐", "🎊"];
  for (let i = 0; i < 34; i += 1) {
    const piece = document.createElement("span");
    piece.textContent = pieces[Math.floor(Math.random() * pieces.length)];
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.6}s`;
    piece.style.animationDuration = `${2.6 + Math.random() * 2}s`;
    confetti.appendChild(piece);
  }
  setTimeout(() => { confetti.innerHTML = ""; }, 5200);
}

function openHolidayMessage() {
  locationModal.hidden = true;
  locationModal.setAttribute("aria-hidden", "true");
  introView.hidden = true;
  messageView.hidden = false;
  currentStep = 0;
  renderStep();
  launchConfetti();
  if (config.enableVisitReceipt) recordEvent("message_revealed");
}

function showLocationChoice() {
  pendingOpen = true;
  locationStatus.textContent = "";
  locationModal.hidden = false;
  locationModal.setAttribute("aria-hidden", "false");
}

readButton.addEventListener("click", showLocationChoice);

skipLocationButton.addEventListener("click", async () => {
  if (!pendingOpen) return;
  pendingOpen = false;
  if (config.enableVisitReceipt) await recordEvent("location_skipped");
  openHolidayMessage();
});

shareCityButton.addEventListener("click", async () => {
  if (!pendingOpen) return;
  shareLocationButton.disabled = true;
  shareCityButton.disabled = true;
  skipLocationButton.disabled = true;
  locationStatus.textContent = "Sharing your approximate city…";
  if (config.enableVisitReceipt) await recordEvent("location_city_shared");
  locationStatus.textContent = "City shared. Thank you ❤️";
  pendingOpen = false;
  setTimeout(openHolidayMessage, 450);
});

shareLocationButton.addEventListener("click", () => {
  if (!navigator.geolocation) {
    locationStatus.textContent = "Location sharing is not supported by this browser.";
    if (config.enableVisitReceipt) recordEvent("location_unavailable");
    setTimeout(() => { pendingOpen = false; openHolidayMessage(); }, 700);
    return;
  }

  shareLocationButton.disabled = true;
  shareCityButton.disabled = true;
  skipLocationButton.disabled = true;
  locationStatus.textContent = "Waiting for your browser permission…";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      locationStatus.textContent = "Location shared. Thank you ❤️";
      if (config.enableVisitReceipt) {
        await recordEvent("location_shared", {
          gpsLatitude: position.coords.latitude,
          gpsLongitude: position.coords.longitude,
          gpsAccuracy: position.coords.accuracy
        });
      }
      pendingOpen = false;
      setTimeout(openHolidayMessage, 450);
    },
    async (error) => {
      let eventType = "location_denied";
      if (error && error.code === 2) eventType = "location_unavailable";
      if (error && error.code === 3) eventType = "location_timeout";
      locationStatus.textContent = "Location was not shared. You can still enjoy the holiday card.";
      if (config.enableVisitReceipt) await recordEvent(eventType);
      pendingOpen = false;
      setTimeout(openHolidayMessage, 650);
    },
    { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
  );
});

nextButton.addEventListener("click", () => {
  if (currentStep < config.paragraphs.length - 1) {
    currentStep += 1;
    renderStep();
    return;
  }
  backButton.disabled = true;
  nextButton.disabled = true;
  nextButton.textContent = "Done ❤️";
  reactionSection.hidden = false;
  launchConfetti();
  setTimeout(() => reactionSection.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
});

backButton.addEventListener("click", () => {
  if (currentStep > 0) {
    currentStep -= 1;
    renderStep();
  }
});

reactionGrid.querySelectorAll(".reaction-button").forEach((button) => {
  button.addEventListener("click", () => {
    reactionGrid.querySelectorAll(".reaction-button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    selectedReaction = button.dataset.reaction;
    sendResponseButton.disabled = false;
    reactionStatus.textContent = "Your answer has not been sent yet.";
  });
});

sendResponseButton.addEventListener("click", async () => {
  if (!selectedReaction) return;
  sendResponseButton.disabled = true;
  reactionStatus.textContent = "Sending...";
  try {
    const message = messageBox.value.trim().slice(0, 500);
    const response = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId: config.linkId, eventType: "response_sent", reaction: selectedReaction, message, ...clientContext() }),
      keepalive: true
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok || !data.stored) throw new Error(data.error || "Could not send");
    reactionStatus.textContent = "Sent ❤️";
    reactionGrid.querySelectorAll(".reaction-button").forEach((item) => { item.disabled = true; });
  } catch (_) {
    reactionStatus.textContent = "Could not send. Please try again.";
    sendResponseButton.disabled = false;
  }
});

function clientContext() {
  let browserTimezone = "";
  try { browserTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {}
  return { browserTimezone, browserLanguage: navigator.language || "" };
}

async function recordEvent(eventType, extra = {}) {
  try {
    const response = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId: config.linkId, eventType, ...clientContext(), ...extra }),
      keepalive: true
    });
    return response.ok;
  } catch (_) { return false; }
}

if (config.myName) signature.textContent = `— ${config.myName}`;
updateCountdown();
if (config.enableVisitReceipt) recordEvent("page_opened");
