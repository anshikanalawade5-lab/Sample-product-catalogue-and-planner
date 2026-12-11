// 1. Toggle Mobile Navigation Menu
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("active");
});

// Close mobile menu when a navigation link is clicked
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
  });
});

// 2. Automatically set current year in the footer
document.getElementById("year").textContent = new Date().getFullYear();

// 3. Contact Form: validate, then let the browser POST it to Google Apps Script
const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");
const submitBtn = document.getElementById("submitBtn");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const messageInput = document.getElementById("message");
const consentInput = document.getElementById("consent");

const WAIT_LIMIT_MS = 20000; // how long we wait for the backend to answer
let waitingForBackend = false; // true only after a real submit
let timeoutId = null;

function setError(id, text) {
  document.getElementById(id).textContent = text;
}

function clearErrors() {
  ["nameError", "emailError", "messageError", "consentError"].forEach((id) =>
    setError(id, "")
  );
}

function showFeedback(text, type) {
  formFeedback.textContent = text;
  formFeedback.classList.remove("is-success", "is-error");
  if (type) formFeedback.classList.add("is-" + type);
}

function validateForm() {
  clearErrors();
  let ok = true;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const message = messageInput.value.trim();

  if (name.length < 2 || name.length > 80) {
    setError("nameError", "Please enter your name (2 to 80 characters).");
    ok = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailPattern.test(email) || email.length > 120) {
    setError("emailError", "Please enter a valid email address.");
    ok = false;
  }

  if (message.length < 10 || message.length > 1000) {
    setError("messageError", "Message must be 10 to 1000 characters long.");
    ok = false;
  }

  if (!consentInput.checked) {
    setError("consentError", "Please tick the box to agree to the privacy notice.");
    ok = false;
  }

  return ok;
}

function finishWaiting() {
  waitingForBackend = false;
  clearTimeout(timeoutId);
  submitBtn.disabled = false;
  submitBtn.textContent = "Send Message";
}

contactForm.addEventListener("submit", (event) => {
  if (waitingForBackend) {
    event.preventDefault(); // already sending, ignore double clicks
    return;
  }

  if (!validateForm()) {
    event.preventDefault(); // stop sending: fix the errors first
    showFeedback("Please correct the highlighted fields.", "error");
    return;
  }

  // Valid: do NOT call preventDefault, so the browser sends a normal HTML POST
  // (into the hidden iframe). We now wait for the backend to confirm.
  waitingForBackend = true;
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending...";
  showFeedback("Sending your message...", "");

  timeoutId = setTimeout(() => {
    if (!waitingForBackend) return;
    finishWaiting();
    showFeedback(
      "Sorry, I could not confirm that your message was received. Please try again later or contact me on LinkedIn.",
      "error"
    );
  }, WAIT_LIMIT_MS);
});

// The backend page sends a small message back to this page.
// We show success ONLY if it says {status: "success"}.
window.addEventListener("message", (event) => {
  if (!waitingForBackend) return; // ignore anything we did not ask for

  const fromGoogle =
    event.origin === "https://script.google.com" ||
    event.origin === "https://script.googleusercontent.com" ||
    /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(event.origin);
  if (!fromGoogle) return;

  const data = event.data;
  if (!data || typeof data !== "object") return;

  if (data.status === "success") {
    finishWaiting();
    contactForm.reset();
    clearErrors();
    showFeedback("Thank you! Your message has been received.", "success");
  } else if (data.status === "error") {
    finishWaiting();
    showFeedback(
      "Sorry, your message could not be saved. Please check your details and try again.",
      "error"
    );
  }
});
