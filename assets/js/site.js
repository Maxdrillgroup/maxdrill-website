
const supportedLocales = ["en-US", "de-DE", "fr-FR"];
let currentLocale = localStorage.getItem("maxdrill_locale") || "en-US";
if (!supportedLocales.includes(currentLocale)) currentLocale = "en-US";
let currentDictionary = {};

async function applyLocale(nextLocale) {
  const response = await fetch(`locales/${nextLocale}.json`, { cache: "no-store" });
  if (!response.ok) throw new Error(`Locale ${nextLocale} not found`);
  const dict = await response.json();
  currentDictionary = dict;
  currentLocale = nextLocale;
  document.documentElement.lang = nextLocale;
  localStorage.setItem("maxdrill_locale", nextLocale);

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const key = element.dataset.i18n;
    if (dict[key] !== undefined) element.textContent = dict[key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const key = element.dataset.i18nPlaceholder;
    if (dict[key] !== undefined) element.placeholder = dict[key];
  });
  document.querySelectorAll("[data-locale]").forEach((button) => {
    button.classList.toggle("active", button.dataset.locale === nextLocale);
  });

  const titleKey = document.body.dataset.titleKey;
  if (titleKey && dict[titleKey]) document.title = `${dict[titleKey]} | MAXDRILL`;

  window.dispatchEvent(new CustomEvent("maxdrill:localechange", {
    detail: { locale: nextLocale, dictionary: dict }
  }));
}

document.querySelectorAll("[data-locale]").forEach((button) => {
  button.addEventListener("click", () => applyLocale(button.dataset.locale));
});

const currentFile = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".links a").forEach((link) => {
  link.classList.toggle("active", link.getAttribute("href") === currentFile);
});

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});

const cookieBanner = document.querySelector("[data-cookie-banner]");
const cookieKey = "maxdrill_cookie_notice_v2";
if (cookieBanner && !localStorage.getItem(cookieKey)) cookieBanner.style.display = "grid";
document.querySelectorAll("[data-cookie-accept]").forEach((button) => {
  button.addEventListener("click", () => {
    localStorage.setItem(cookieKey, "accepted");
    if (cookieBanner) cookieBanner.style.display = "none";
  });
});
document.querySelectorAll("[data-cookie-close]").forEach((button) => {
  button.addEventListener("click", () => {
    localStorage.setItem(cookieKey, "closed");
    if (cookieBanner) cookieBanner.style.display = "none";
  });
});

document.querySelectorAll("[data-early-access-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const interest = String(data.get("interest") || "Platform 1.0").trim();
    const subject = currentDictionary.early_mail_subject || "MAXDRILL Early Access";
    const intro = currentDictionary.early_mail_body || "I would like to receive MAXDRILL pre-launch information.";
    const body = `${intro}\n\nEmail: ${email}\nInterest: ${interest}\nLanguage: ${currentLocale}`;
    const mailto = `mailto:contact@maxdrilltech.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const message = form.parentElement.querySelector("[data-form-success]");
    if (message) {
      message.hidden = false;
      message.textContent = currentDictionary.form_email_opened || "";
    }
    window.location.href = mailto;
  });
});

applyLocale(currentLocale).catch((error) => {
  console.error(error);
  document.body.dataset.localeError = "true";
});
