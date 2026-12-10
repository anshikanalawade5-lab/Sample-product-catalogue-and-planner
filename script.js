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

// 3. Demonstration Contact Form Submission
const contactForm = document.getElementById("contactForm");
const formFeedback = document.getElementById("formFeedback");

contactForm.addEventListener("submit", (event) => {
  event.preventDefault(); // Prevent page reload

  const visitorName = document.getElementById("name").value.trim();

  formFeedback.textContent =
    `Thank you, ${visitorName}! (Demo mode: This message was not stored because database connectivity has not been added yet.)`;

  contactForm.reset();
});
