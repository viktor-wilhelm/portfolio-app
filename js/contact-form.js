const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const privacyInput = document.getElementById("privacy");
const submitBtn = document.querySelector(".form__submit");
const submitWrap = document.getElementById("submitWrap");
const messageSizer = document.getElementById("messageSizer");
const feedback = document.getElementById("form-feedback");

/* Figma copy: shown verbatim regardless of the active site language. */
const REQUIRED_ERROR_MESSAGES = {
  name: "Oops! it seems your name is missing",
  email: "Hoppla! your email is required",
  message: "What do you need to develop?",
};

const MIN_TEXT_LENGTH = 2;

/* Turnstile token, kept by the widget callbacks (data-callback attributes in index.html). */
let turnstileToken = "";
window.onTurnstileSuccess = (token) => { turnstileToken = token; };
window.onTurnstileExpired = () => { turnstileToken = ""; };
window.onTurnstileError = () => { turnstileToken = ""; };

const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js";

/* Turnstile only accepts the production hostname; locally the form is sent without a token. */
const IS_LOCAL_DEV = ["localhost", "127.0.0.1"].includes(location.hostname);

/**
 * Loads the Turnstile script on the first interaction with the form, so
 * Cloudflare's code only runs for visitors who actually use it. Once loaded,
 * the script renders the .cf-turnstile widget from its data attributes.
 */
function handleLoadTurnstile() {
  if (IS_LOCAL_DEV) return;
  if (document.querySelector(`script[src="${TURNSTILE_SRC}"]`)) return;
  const script = document.createElement("script");
  script.src = TURNSTILE_SRC;
  script.async = true;
  document.head.appendChild(script);
}

/**
 * Returns the current language from localStorage.
 * @returns {string} Language code ('de' or 'en').
 */
function getCurrentLang() {
  return localStorage.getItem("lang") ?? "de";
}

/**
 * Shows the error message inside the field itself (as its placeholder), per
 * the Figma design; the same text is also pushed into the field's error
 * element for aria-live, but that element stays visually hidden.
 * @param {HTMLElement} input
 * @param {string} message
 */
function setInputError(input, message) {
  input.classList.add("input--error");
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) errorEl.textContent = message;
}

/**
 * Clears a field's error overlay, revealing its typed value/placeholder again.
 * @param {HTMLElement} input
 */
function clearInputError(input) {
  input.classList.remove("input--error");
  const errorEl = document.getElementById(`${input.id}-error`);
  if (errorEl) errorEl.textContent = "";
}

/**
 * Mirrors the message textarea's current text (value, or placeholder when
 * empty) into its invisible sizing element, so the shared grid row always
 * grows to fit real single-/multi-line content, in every state.
 */
function syncMessageSizer() {
  messageSizer.textContent = messageInput.value || messageInput.placeholder;
}

/**
 * Checks whether a trimmed value meets the minimum text length.
 * @param {string} value
 * @returns {boolean}
 */
function isLongEnough(value) {
  return value.trim().length >= MIN_TEXT_LENGTH;
}

/**
 * Checks whether a string is a plausible email address. Rejects multiple
 * "@", consecutive/leading/trailing dots in either part, and whitespace,
 * while still allowing "+", hyphens, and subdomains.
 * @param {string} value
 * @returns {boolean}
 */
function isEmailFormatValid(value) {
  return /^[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+(\.[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+)*@[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+(\.[^\s\u0000-\u001f\u007f@.,;:<>()[\]\\"]+)+$/.test(value.trim());
}

/**
 * Validates a required text input with a minimum length: empty and
 * too-short values get distinct messages.
 * @param {HTMLInputElement} input
 * @returns {boolean}
 */
function validateMinLengthField(input) {
  const value = input.value.trim();
  if (value === "") {
    setInputError(input, REQUIRED_ERROR_MESSAGES[input.id]);
    return false;
  }
  if (!isLongEnough(value)) {
    setInputError(input, translations[getCurrentLang()].errorTooShort);
    return false;
  }
  clearInputError(input);
  return true;
}

/**
 * Validates the email input field: empty and invalid-format get distinct messages.
 * @returns {boolean}
 */
function validateEmailField() {
  const value = emailInput.value.trim();
  if (value === "") {
    setInputError(emailInput, REQUIRED_ERROR_MESSAGES.email);
    return false;
  }
  const valid = isEmailFormatValid(value);
  valid
    ? clearInputError(emailInput)
    : setInputError(emailInput, translations[getCurrentLang()].errorEmail);
  return valid;
}

/**
 * Validates the privacy checkbox.
 * @returns {boolean}
 */
function validatePrivacy() {
  const errorEl = document.getElementById("privacy-error");
  const valid = privacyInput.checked;
  errorEl.textContent = valid ? "" : translations[getCurrentLang()].errorPrivacy;
  return valid;
}

/**
 * Checks whether every required field currently holds a valid value.
 * @returns {boolean}
 */
function isFormValid() {
  return (
    isLongEnough(nameInput.value) &&
    isEmailFormatValid(emailInput.value) &&
    isLongEnough(messageInput.value) &&
    privacyInput.checked
  );
}

/**
 * Enables or disables the submit button based on the validity of all fields.
 * The wrapper's tabindex mirrors the disabled state: while disabled it takes
 * over keyboard focus (the native button can't be focused/activated), and
 * once enabled it steps aside so the real button behaves normally.
 */
function updateSubmitButton() {
  const valid = isFormValid();
  submitBtn.disabled = !valid;
  submitWrap.tabIndex = valid ? -1 : 0;
  submitWrap.setAttribute("aria-disabled", String(!valid));
}

let successFeedbackTimeoutId = null;

/**
 * Resets the form to its success state.
 * @param {HTMLFormElement} form
 * @param {object} t
 */
function showFormSuccess(form, t) {
  feedback.textContent = t.successMessage;
  feedback.className = "form__feedback form__feedback--success";
  form.reset();
  [nameInput, emailInput, messageInput].forEach(clearInputError);
  syncMessageSizer();
  updateSubmitButton();
  clearTimeout(successFeedbackTimeoutId);
  successFeedbackTimeoutId = setTimeout(() => {
    feedback.classList.add("form__feedback--hidden");
  }, 4000);
}

let isSending = false;

/**
 * Ignores further submits while one is still running, so one click sends one mail.
 * @param {SubmitEvent} event
 */
async function handleSubmitOnce(event) {
  event.preventDefault();
  if (isSending) return;
  isSending = true;
  try {
    await handleFormSubmit(event);
  } finally {
    isSending = false;
  }
}

/**
 * Handles the contact form submission.
 * @param {SubmitEvent} event
 */
async function handleFormSubmit(event) {
  event.preventDefault();
  const nameValid = validateMinLengthField(nameInput);
  const emailValid = validateEmailField();
  const msgValid = validateMinLengthField(messageInput);
  const privacyValid = validatePrivacy();
  updateSubmitButton();
  if (!nameValid || !emailValid || !msgValid || !privacyValid) return;
  const t = translations[getCurrentLang()];
  if (!turnstileToken && !IS_LOCAL_DEV) {
    feedback.textContent = t.errorBotPending;
    feedback.className = "form__feedback form__feedback--error";
    return;
  }
  let errorText = t.errorMessage;
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...Object.fromEntries(new FormData(event.target)),
        "cf-turnstile-response": turnstileToken,
        lang: getCurrentLang(),
      }),
    });
    const data = await response.json();
    if (response.status === 429) errorText = t.errorRateLimit;
    if (response.status === 403) errorText = t.errorBotCheck;
    if (!response.ok || data?.success !== true) throw new Error();
    showFormSuccess(event.target, t);
  } catch {
    feedback.textContent = errorText;
    feedback.className = "form__feedback form__feedback--error";
  } finally {
    turnstileToken = "";
    window.turnstile?.reset();
  }
}

nameInput.addEventListener("blur", () => { validateMinLengthField(nameInput); updateSubmitButton(); });
emailInput.addEventListener("blur", () => { validateEmailField(); updateSubmitButton(); });
messageInput.addEventListener("blur", () => { validateMinLengthField(messageInput); updateSubmitButton(); });
privacyInput.addEventListener("change", () => { validatePrivacy(); updateSubmitButton(); });

submitWrap.addEventListener("click", () => {
  if (!privacyInput.checked) validatePrivacy();
});

submitWrap.addEventListener("keydown", (event) => {
  if (privacyInput.checked) return;
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  validatePrivacy();
});

[nameInput, emailInput, messageInput].forEach((input) => {
  input.addEventListener("focus", () => clearInputError(input));
  input.addEventListener("input", () => { clearInputError(input); updateSubmitButton(); });
});

messageInput.addEventListener("input", syncMessageSizer);
new MutationObserver(syncMessageSizer).observe(messageInput, { attributeFilter: ["placeholder"] });

const contactForm = document.getElementById("contact-form");
contactForm.addEventListener("submit", handleSubmitOnce);
/* pointerdown too: Safari does not focus checkboxes/buttons on click */
["focusin", "pointerdown"].forEach((type) => contactForm.addEventListener(type, handleLoadTurnstile, { once: true }));

syncMessageSizer();
updateSubmitButton();
