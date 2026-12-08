const config = {
  herName: "ရင်ဝေ",
  myName: "အဝေးက ရင်ဝေ့ရဲ့ ခရီးဖော်",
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
const greeting = document.getElementById("greeting");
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
  greeting.textContent = config.herName + " ✨";
  if (days > 0) {
    countdownNumber.textContent = days.toLocaleString("my-MM");
    countdownLabel.textContent = (holiday === "Christmas" ? "ခရစ္စမတ်" : "နှစ်သစ်") + " ရောက်ဖို့ ကျန်တဲ့ရက်";
  } else if (days === 0) {
    countdownNumber.textContent = holiday === "Christmas" ? "🎄" : "✨";
    countdownLabel.textContent = holiday === "Christmas" ? "ပျော်ရွှင်စရာ ခရစ္စမတ်ပါ။" : "ပျော်ရွှင်စရာ နှစ်သစ်ပါ။";
  } else {
    countdownNumber.textContent = "၂၀၂၇";
    countdownLabel.textContent = "နှစ်သစ်အတွက် ဆုတောင်းစကား";
  }
}

function renderStep() {
  const total = config.paragraphs.length;
  stepParagraph.textContent = config.paragraphs[currentStep];
  progressText.textContent = `${currentStep + 1} / ${total}`;
  progressFill.style.width = `${((currentStep + 1) / total) * 100}%`;
  backButton.disabled = currentStep === 0;
  nextButton.textContent = currentStep === total - 1 ? "အဆုံးသတ် ✨" : "ရှေ့ဆက်ဖတ်မယ်";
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
  locationFeedback.textContent = "ပို့နေပါတယ်…";
  const saved = await recordEvent(eventType, details);
  if (saved) return continueToCard();
  skipChoice.disabled = false;
  setLocationBusy(false);
  locationFeedback.textContent = "ပို့လို့မရသေးပါ။ ပြန်စမ်းနိုင်ပါတယ်၊ ဒါမှမဟုတ် မမျှဝေဘဲ ဖတ်နိုင်ပါတယ်။";
}

cityChoice.addEventListener("click", () => shareLocation("location_city_shared"));
exactChoice.addEventListener("click", () => {
  if (!navigator.geolocation) return continueToCard();
  setLocationBusy(true);
  locationFeedback.textContent = "တည်နေရာ မျှဝေဖို့ သင့်စက်ရဲ့ ခွင့်ပြုချက်ကို စောင့်နေပါတယ်…";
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
  nextButton.textContent = "ဖတ်ပြီးပါပြီ ❤️";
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
    reactionStatus.textContent = "အသင့်ဖြစ်ရင် ပို့လို့ရပါပြီ။";
  });
});

sendResponseButton.addEventListener("click", async () => {
  if (!selectedReaction) return;
  sendResponseButton.disabled = true;
  reactionStatus.textContent = "ပို့နေပါတယ်…";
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
    reactionStatus.textContent = "ပို့ပြီးပါပြီ ❤️";
    reactionGrid.querySelectorAll(".reaction-button").forEach((item) => { item.disabled = true; });
  } catch (_) {
    reactionStatus.textContent = "ပို့လို့မရသေးပါ။ ပြန်ပို့ကြည့်ပါနော်။";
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
