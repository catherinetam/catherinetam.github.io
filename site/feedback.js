const feedbackForm = document.getElementById("feedback-form");
const feedbackFields = feedbackForm.querySelector("fieldset");
const feedbackMessage = document.getElementById("feedback-message");
const feedbackStatus = document.getElementById("feedback-status");
const feedbackButton = feedbackForm.querySelector("button[type='submit']");
const feedbackEndpoint = feedbackForm.dataset.endpoint;

if (/^https:\/\/formspree\.io\/f\/[a-z0-9]+$/i.test(feedbackEndpoint)) {
  feedbackFields.disabled = false;
  feedbackStatus.textContent = "";

  feedbackForm.addEventListener("pointerdown", event => {
    if (event.target === feedbackMessage || event.target.closest("label")?.control === feedbackMessage) {
      feedbackMessage.classList.add("pointer-focused");
    }
  });
  feedbackMessage.addEventListener("blur", () => feedbackMessage.classList.remove("pointer-focused"));
  document.addEventListener("keydown", event => {
    if (event.key === "Tab") feedbackMessage.classList.remove("pointer-focused");
  });

  feedbackMessage.addEventListener("input", () => feedbackMessage.setCustomValidity(""));
  feedbackForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (feedbackButton.disabled) return;

    const message = feedbackMessage.value.trim();
    if (!message) {
      feedbackMessage.setCustomValidity("Write a little note before sending.");
      feedbackMessage.reportValidity();
      return;
    }

    const body = new FormData(feedbackForm);
    body.set("message", message);
    const controller = new AbortController();
    const deadline = window.setTimeout(() => controller.abort(), 12000);
    feedbackButton.disabled = true;
    feedbackMessage.readOnly = true;
    feedbackStatus.textContent = "Sending your note…";

    try {
      const response = await fetch(feedbackEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
        credentials: "omit",
        redirect: "error",
        signal: controller.signal,
      });

      if (response.ok && response.headers.get("content-type")?.includes("application/json")) {
        feedbackForm.reset();
        feedbackStatus.textContent = "Thanks for leaving a note!";
      } else if (response.status === 429) {
        feedbackStatus.textContent = "Too many notes were sent. Give it a minute before trying again.";
      } else {
        feedbackStatus.textContent = "Your note couldn’t be sent. Please try again later.";
      }
    } catch {
      feedbackStatus.textContent = "Delivery couldn’t be confirmed. Your note is still here if you want to try again.";
    } finally {
      window.clearTimeout(deadline);
      feedbackMessage.readOnly = false;
      feedbackButton.disabled = false;
    }
  });
}
