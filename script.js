"use strict";

// Browser-only prototype. Never store the password in localStorage.
// Replace this demo storage with an authenticated API in a real website.
const STORAGE_KEY = "student-onboarding-demo-v1";
const $ = id => document.getElementById(id);
let account = null;

function setError(id, message) {
  $(id).textContent = message;
  $(id).hidden = !message;
}

function showStep(step) {
  const isAccount = step === 1;
  $("accountForm").hidden = !isAccount;
  $("profileForm").hidden = isAccount;
  $("pageTitle").textContent = isAccount ? "Create your account" : "Complete your student profile";
  $("pageDescription").textContent = isAccount
    ? "Enter your details to get started."
    : "Tell us about your contact details and educational background.";
  $("accountStep").classList.toggle("completed", !isAccount);
  if (isAccount) {
    $("accountStep").setAttribute("aria-current", "step");
    $("profileStep").removeAttribute("aria-current");
    $("fullName").focus();
  } else {
    $("profileStep").setAttribute("aria-current", "step");
    $("accountStep").removeAttribute("aria-current");
    $("phone").focus();
    window.scrollTo(0, 0);
  }
}

function showSuccess() {
  $("setupContent").hidden = true;
  $("success").hidden = false;
  document.title = "Student Profile Setup Complete";
}

// Show/hide the password without changing the input value.
$("togglePassword").addEventListener("click", () => {
  const isHidden = $("password").type === "password";
  $("password").type = isHidden ? "text" : "password";
  $("togglePassword").textContent = isHidden ? "Hide" : "Show";
  $("togglePassword").setAttribute("aria-pressed", String(isHidden));
});

// Step 1: Validate account fields, then continue.
$("accountForm").addEventListener("submit", event => {
  event.preventDefault();
  setError("accountError", "");
  const fullName = $("fullName").value.trim();
  const email = $("email").value.trim();

  if (!fullName || !email) {
    setError("accountError", "Please enter your full name and email.");
    return;
  }
  if ($("password").value.length < 8) {
    setError("accountError", "Password must contain at least 8 characters.");
    return;
  }

  // Only name and email are kept temporarily in memory.
  // A real signup endpoint should securely hash the password on the server.
  account = { fullName, email };
  $("password").value = "";
  $("password").type = "password";
  $("togglePassword").textContent = "Show";
  $("togglePassword").setAttribute("aria-pressed", "false");
  showStep(2);
});

$("backButton").addEventListener("click", () => {
  setError("profileError", "");
  showStep(1);
});

// Step 2: Collect the freely entered academic and contact information.
$("profileForm").addEventListener("submit", event => {
  event.preventDefault();
  setError("profileError", "");
  if (!account) {
    showStep(1);
    return;
  }

  const profile = {
    ...account,
    phone: $("phone").value.trim(),
    city: $("city").value.trim(),
    state: $("state").value.trim(),
    address: $("address").value.trim(),
    qualification: $("qualification").value.trim(),
    course: $("course").value.trim(), // Free text, not a predefined course list.
    institution: $("institution").value.trim(),
    passingYear: $("passingYear").value.trim(),
    completed: true
  };

  if (!profile.phone || !profile.city || !profile.qualification || !profile.course || !profile.institution) {
    setError("profileError", "Please complete all required fields.");
    return;
  }
  const digits = profile.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s().-]+$/.test(profile.phone) || digits.length < 7 || digits.length > 15) {
    setError("profileError", "Please enter a valid mobile number.");
    $("phone").focus();
    return;
  }
  if (profile.passingYear && (!Number.isInteger(Number(profile.passingYear)) || Number(profile.passingYear) < 1900 || Number(profile.passingYear) > new Date().getFullYear())) {
    setError("profileError", "Enter a completed year of passing, or leave the field blank.");
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    account = null;
    $("accountForm").reset();
    $("profileForm").reset();
    showSuccess();
  } catch (error) {
    setError("profileError", "Your profile could not be saved. Please enable browser storage and try again.");
  }
});

// Once the setup has been completed, show confirmation instead of repeating
// the onboarding form when the same browser and site origin are reopened.
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
  if (saved && saved.completed === true) showSuccess();
} catch {
  // If no valid saved profile exists, keep the form available.
}
