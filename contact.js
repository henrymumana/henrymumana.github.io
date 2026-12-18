const contactForm = document.querySelector(".contact-form");
const submit = contactForm.querySelector('button[type="submit"]');
const label = submit.querySelector("span");
const statusLine = contactForm.querySelector(".form-status");
const fields = [...contactForm.querySelectorAll("input, textarea")];
const emailHint = document.getElementById("email-help").textContent;
const direct = document.querySelector(".direct a");
const mailto = direct.href;

function fieldError(field) {
  if (field.required && !field.value.trim()) {
    return {
      name: "Enter your full name.",
      email: "Enter your email address.",
      message: "Write a message first.",
    }[field.name];
  }
  if (field.type === "email" && !field.validity.valid) {
    return field.value.includes("@")
      ? "Try an address like name@example.com."
      : "Your email needs an @ sign.";
  }
  return "";
}

function setFieldError(field, error) {
  const help = document.getElementById(field.getAttribute("aria-describedby"));
  const text = error || (field.type === "email" ? emailHint : "");
  if (error) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  if (help.textContent !== text) help.textContent = text;
}

// Show all problems together, then keep the first one clear of the floating nav.
function showFieldErrors(errors = []) {
  for (const field of fields) {
    const problem = errors.find(error => error?.field === field.name);
    setFieldError(field, problem?.message || fieldError(field));
  }
  const first = contactForm.querySelector('[aria-invalid="true"]');
  if (!first) return false;
  first.focus({ preventScroll: true });
  first.scrollIntoView({ block: "nearest" });
  return true;
}

// Let visitors finish typing before validating a field for the first time.
for (const field of fields) {
  field.addEventListener("input", () => {
    if (field.hasAttribute("aria-invalid")) setFieldError(field, fieldError(field));
  });
}

function showSendError(message) {
  statusLine.textContent = message;
  statusLine.scrollIntoView({ block: "nearest" });
}

// Use Formspree's email field for replies and the sender's name for the subject.
function messageData() {
  const data = new FormData(contactForm);
  const name = data.get("name").trim().replace(/\s+/g, " ");
  data.set("subject", name ? "Portfolio message from " + [...name].slice(0, 80).join("") : "Portfolio message");
  if (!data.get("organization").trim()) data.delete("organization");
  return data;
}

// This link also works with partial drafts and when the form service is offline.
direct.addEventListener("click", () => {
  const data = messageData();
  const sender = [data.get("name"), data.get("organization"), data.get("email")]
    .filter(Boolean).join("\r\n");
  const body = [data.get("message"), sender].filter(Boolean).join("\r\n\r\n");
  direct.href = mailto + "?subject=" + encodeURIComponent(data.get("subject")) +
    "&body=" + encodeURIComponent(body);
});

function setSending(sending) {
  submit.disabled = sending;
  label.textContent = sending ? "Sending…" : "Send message";
  for (const field of fields) {
    field.readOnly = sending;
  }
}

// Only a successful submission can reveal the confirmation. The static
// thanks.html route sends fresh visits and reloads back to Contact.
function showConfirmation() {
  const thanks = document.querySelector(".thanks");
  contactForm.reset();
  document.querySelector(".contact").remove();
  document.querySelector("footer").remove();
  document.querySelector(".contact-link").removeAttribute("aria-current");
  document.title = "Thank You | Henry Umana";
  thanks.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
  thanks.focus({ preventScroll: true });

  // Back/forward cache restores the old DOM without requesting thanks.html.
  window.addEventListener("pagehide", () => { thanks.hidden = true; }, { once: true });
  window.addEventListener("pageshow", event => {
    if (event.persisted) window.location.replace("contact.html");
  });

  try {
    history.replaceState(null, "", "thanks.html");
  } catch {
    // Still show the receipt if the browser disallows history changes.
  }
}

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (submit.disabled) return;
  statusLine.textContent = "";
  if (showFieldErrors()) return;

  const data = messageData();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  setSending(true);

  let response, result;
  try {
    response = await fetch(contactForm.action, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: controller.signal,
    });
    result = await response.json().catch(() => null);
  } catch {
    showSendError("No confirmation yet. Your message may still arrive. You can email your draft below.");
    return;
  } finally {
    clearTimeout(timeout);
    setSending(false);
  }

  // Formspree's AJAX success response supplies a next URL. Always use our
  // own page. A redirect, verification screen, or HTML response isn't success.
  const accepted = result?.ok === true || typeof result?.next === "string";
  if (response.ok && accepted && result.ok !== false && !result.error && !result.errors?.length) {
    showConfirmation();
  } else if (response.status === 429) {
    showSendError("Too many messages right now. Please email me directly below.");
  } else {
    if (Array.isArray(result?.errors) && showFieldErrors(result.errors)) return;
    const problem = result?.errors?.[0]?.message || result?.error;
    showSendError(problem || "Your message couldn’t be confirmed. You can still email your draft below.");
  }
});

// Keep direct email available if JavaScript cannot load. Only show the form
// once its submission handler is attached so visitors stay on the portfolio.
contactForm.hidden = false;
