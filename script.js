const config = {
  myName: "Your Virtual Travel Mate",
  linkId: "christmas-2026-new-year-2027",
  enableVisitReceipt: true,
  paragraphs: [
    "ရင်ဝေရေ၊ မွေးနေ့တုန်းက ပို့လိုက်တဲ့ ကတ်လေးကို ဖတ်ပြီး အပြုံးလေးနဲ့ ပြန်ဖြေပေးခဲ့တာ မှတ်မိလား။ အဲဒီအပြုံးလေးကို မြင်ရတော့ တကယ်ဝမ်းသာခဲ့တယ်။ 😊",
    "ဒီခရစ္စမတ်ရောက်တော့ ရင်ဝေ့ကို သတိရမိလို့ ကတ်လေးတစ်စောင် ထပ်ရေးလိုက်တယ်။ ဒီစာလေးလည်း ရင်ဝေ့ဆီ ရောက်သွားရင် ဝမ်းသာမှာပါ။ 🎄",
    "ရင်ဝေရေ၊ နေကောင်းလား။ ဒီခရစ္စမတ်မှာ စိတ်အေးလက်အေး အနားယူရပြီး ရင်ဝေချစ်ရတဲ့သူတွေနဲ့ ရယ်ရယ်မောမော စကားပြောဖြစ်ပါစေလို့ ဆုတောင်းပေးတယ်။",
    "လာမယ့် ၂၀၂၇ ခုနှစ်မှာ ရင်ဝေ မျှော်လင့်ထားတဲ့အရာလေးတွေ တစ်ခုပြီးတစ်ခု ပြည့်လာပါစေ။ သွားချင်တဲ့နေရာတွေကိုလည်း ရောက်ဖြစ်ပါစေ။ ✨",
    "တစ်နေ့နေ့မှာ အေးအေးဆေးဆေး စကားပြန်ပြောဖြစ်ရင် ရင်ဝေ ပြောပြချင်တဲ့အကြောင်းလေးတွေ နားထောင်ချင်တယ်။ ဒီနေ့တော့ ဒီကတ်လေးဖတ်ရင်း ခဏလောက် ပြုံးမိရင်ပဲ ဝမ်းသာပါပြီ။",
    "ပျော်ရွှင်စရာ ခရစ္စမတ်နဲ့ မင်္ဂလာရှိတဲ့ နှစ်သစ်လေး ဖြစ်ပါစေ၊ ရင်ဝေရေ။ ဘယ်အရပ်မှာပဲ ရှိနေပါစေ၊ ကျန်းမာပြီး စိတ်ချမ်းသာပါစေ။ ❤️"
  ]
};

const introView = document.getElementById("introView");
const messageView = document.getElementById("messageView");
const readButton = document.getElementById("readButton");
const signature = document.getElementById("signature");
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
const messageBox = document.getElementById("messageBox");

let currentStep = 0;
let selectedReaction = null;

function updateCountdown(now = new Date()) {
  // Use the visitor's local calendar date, including when they open the card overseas.
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const christmas = Date.UTC(2026, 11, 25);
  const newYear = Date.UTC(2027, 0, 1);
  const holiday = today <= christmas ? "Christmas" : "New Year";
  const days = ((today <= christmas ? christmas : newYear) - today) / 86400000;
  if (days > 0) {
    countdownNumber.textContent = String(days);
    countdownLabel.textContent = `${days === 1 ? "day" : "days"} until ${holiday}`;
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
  introView.hidden = true;
  messageView.hidden = false;
  currentStep = 0;
  renderStep();
  launchConfetti();
  if (config.enableVisitReceipt) recordEvent("message_revealed");
}

const locationDialog = document.getElementById("locationDialog");
const exactChoice = document.getElementById("exactChoice");
const cityChoice = document.getElementById("cityChoice");
const skipChoice = document.getElementById("skipChoice");
const locationFeedback = document.getElementById("locationFeedback");

readButton.addEventListener("click", () => locationDialog.showModal());

function setLocationBusy(busy) {
  exactChoice.disabled = busy;
  cityChoice.disabled = busy;
}

function continueToCard() {
  if (!locationDialog.open) return;
  locationDialog.close();
  openHolidayMessage();
}

function skipLocation() {
  recordEvent("location_skipped");
  continueToCard();
}

skipChoice.addEventListener("click", skipLocation);
locationDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  if (!skipChoice.disabled) skipLocation();
});

async function shareLocation(eventType, details = {}) {
  if (!locationDialog.open) return;
  setLocationBusy(true);
  skipChoice.disabled = true;
  locationFeedback.textContent = "Sending…";
  const saved = await recordEvent(eventType, details);
  if (saved) return continueToCard();
  skipChoice.disabled = false;
  setLocationBusy(false);
  locationFeedback.textContent = "Couldn’t send your location. Try again or skip to read the card.";
}

cityChoice.addEventListener("click", () => shareLocation("location_city_shared"));
exactChoice.addEventListener("click", () => {
  if (!navigator.geolocation) return continueToCard();
  setLocationBusy(true);
  locationFeedback.textContent = "Waiting for location permission from your device…";
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => shareLocation("location_shared", {
      gpsLatitude: coords.latitude,
      gpsLongitude: coords.longitude,
      gpsAccuracy: coords.accuracy
    }),
    () => continueToCard(),
    { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 }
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
    reactionStatus.textContent = "Send your reply whenever you’re ready.";
  });
});

sendResponseButton.addEventListener("click", async () => {
  if (!selectedReaction) return;
  sendResponseButton.disabled = true;
  reactionStatus.textContent = "Sending…";
  try {
    const message = messageBox.value.trim().slice(0, 500);
    const response = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId: config.linkId, eventType: "response_sent", reaction: selectedReaction, message }),
      keepalive: true
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok || !data.stored) throw new Error(data.error || "Could not send");
    reactionStatus.textContent = "Reply sent ❤️";
    reactionGrid.querySelectorAll(".reaction-button").forEach((item) => { item.disabled = true; });
  } catch (_) {
    reactionStatus.textContent = "Couldn’t send your reply. Please try again.";
    sendResponseButton.disabled = false;
  }
});

async function recordEvent(eventType, details = {}) {
  try {
    const response = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ linkId: config.linkId, eventType, ...details }),
      keepalive: true
    });
    return response.ok && (await response.json()).stored === true;
  } catch (_) { return false; }
}

if (config.myName) signature.textContent = `— ${config.myName}`;
updateCountdown();
if (config.enableVisitReceipt) recordEvent("page_opened");
