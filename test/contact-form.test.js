import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createContext, runInContext } from "node:vm";

const SCRIPTS = ["js/translations.js", "js/contact-form.js"];
const INPUT = { name: "Test", email: "test@example.com", message: "Hello there" };

/** Just enough of a DOM element for the form script. */
function fakeElement(id) {
  const listeners = {};
  return {
    id, value: INPUT[id] ?? "", checked: true, textContent: "", className: "", placeholder: "", listeners,
    classList: { add() {}, remove() {} },
    addEventListener: (type, handler) => (listeners[type] = handler),
    setAttribute() {},
    reset() {},
  };
}

/** Runs the real scripts on a public hostname, with a server that answers with the given status. */
function loadForm(lang, status) {
  const elements = {};
  const get = (id) => (elements[id] ??= fakeElement(id));
  const context = createContext({
    document: { getElementById: get, querySelector: get, createElement: get, head: { appendChild() {} } },
    localStorage: { getItem: () => lang },
    location: { hostname: "portfolio.test" },
    window: {},
    MutationObserver: class { observe() {} },
    FormData: class { *[Symbol.iterator]() {} },
    fetch: async () => ({ status, ok: false, json: async () => ({ success: false }) }),
    setTimeout,
    clearTimeout,
  });
  for (const file of SCRIPTS) runInContext(readFileSync(file, "utf8"), context);
  context.window.onTurnstileSuccess("token");
  return { form: get("contact-form"), feedback: get("form-feedback") };
}

describe("rate limit message", () => {
  for (const [lang, expected] of [
    ["de", "Zu viele Anfragen. Bitte versuche es später erneut."],
    ["en", "Too many requests. Please try again later."],
  ]) {
    it(`is shown in ${lang} when the server answers 429`, async () => {
      const { form, feedback } = loadForm(lang, 429);
      await form.listeners.submit({ preventDefault() {}, target: form });
      assert.equal(feedback.textContent, expected);
      assert.equal(feedback.className, "form__feedback form__feedback--error");
    });
  }
});
