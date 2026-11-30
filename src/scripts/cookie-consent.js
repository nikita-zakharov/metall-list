// v1 covered only the rating widget, not analytics: request consent again.
const consentKey = "metall-list-cookie-consent-v2";
const ratingTemplate = document.getElementById("company-rating-template");
const ratingLink = document.getElementById("company-rating-link");
const ratingFrame = ratingTemplate?.content.firstElementChild.cloneNode(true);
const metrikaTemplate = document.getElementById("yandex-metrika-template");
let choiceInPage = null;
let metrikaStarted = false;

const banner = document.querySelector(".cookie-banner");

function getChoice() {
  try {
    const choice = choiceInPage ?? localStorage.getItem(consentKey);
    return choice === "accepted" || choice === "rejected" ? choice : null;
  } catch {
    return choiceInPage;
  }
}

function startMetrika() {
  if (
    !metrikaTemplate ||
    metrikaStarted ||
    location.hostname !== metrikaTemplate.dataset.hostname
  ) return;

  metrikaStarted = true;
  const script = document.createElement("script");
  script.textContent = metrikaTemplate.content.querySelector("script").textContent;
  metrikaTemplate.after(script);
}

function renderConsent() {
  const choice = getChoice();
  const accepted = choice === "accepted";
  banner.hidden = choice !== null;
  if (accepted) startMetrika();
  // Reload after withdrawal to stop the already running counter as well.
  if (!accepted && metrikaStarted) {
    location.reload();
    return;
  }
  if (!ratingFrame) return;

  ratingLink.hidden = accepted;
  if (accepted && !ratingFrame.isConnected) ratingTemplate.before(ratingFrame);
  if (!accepted) ratingFrame.remove();
}

banner.querySelectorAll("[data-cookie-choice]").forEach((button) => {
  button.addEventListener("click", () => {
    choiceInPage = button.dataset.cookieChoice;
    try {
      localStorage.setItem(consentKey, choiceInPage);
    } catch {
      // Keep the choice for this page if browser storage is unavailable.
    }
    renderConsent();
  });
});

document.querySelectorAll("[data-cookie-reset]").forEach((button) => {
  button.addEventListener("click", () => {
    try {
      localStorage.removeItem(consentKey);
    } catch {
      // Reload also clears the choice held only in memory.
    }
    location.reload();
  });
});

window.addEventListener("storage", ({ key }) => {
  if (key === consentKey || key === null) {
    choiceInPage = null;
    renderConsent();
  }
});

window.addEventListener("pageshow", ({ persisted }) => {
  if (persisted) {
    choiceInPage = null;
    renderConsent();
  }
});

renderConsent();
