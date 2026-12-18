const contactForm = document.querySelector(".contact-form");
const fields = contactForm.elements;
const submitButton = contactForm.querySelector('button[type="submit"]');
const label = submitButton.querySelector("span");
const statusLine = contactForm.querySelector(".submission");
const direct = contactForm.querySelector(".direct a");
const draft = contactForm.querySelector(".email-draft");
const mailto = direct.href;
const endpoint = new URL(contactForm.action);
endpoint.pathname = "/ajax" + endpoint.pathname;
let pending;

function subject() {
  const name = fields.namedItem("name").value.trim().replace(/\s+/g, " ");
  return name ? "Portfolio message from " + [...name].slice(0, 80).join("") : fields._subject.value;
}

function emailDraft() {
  const sender = [fields.namedItem("name"), fields.organization, fields.email]
    .map(field => field.value.trim()).filter(Boolean).join("\r\n");
  const body = [fields.message.value, sender].filter(Boolean).join("\r\n\r\n");
  return mailto + "?subject=" + encodeURIComponent(subject()) + "&body=" + encodeURIComponent(body);
}

function showEmail(message) {
  statusLine.textContent = message;
  draft.href = emailDraft();
  draft.hidden = false;
  // A pending request may still deliver. Do not offer a duplicate submission.
  submitButton.hidden = Boolean(pending);
  submitButton.disabled = Boolean(pending);
  submitButton.classList.remove("primary");
  label.textContent = "Try form again";
}

// A late confirmation must never navigate away from an edited draft.
contactForm.addEventListener("input", () => {
  if (!pending && draft.hidden) return;
  statusLine.textContent = pending ? "Your earlier message may still arrive." : "";
  pending?.abort();
  pending = null;
  draft.hidden = true;
  submitButton.hidden = false;
  submitButton.disabled = false;
  submitButton.classList.add("primary");
  label.textContent = "Send message";
});

// Both email links carry the current draft, even if the form service is down.
for (const link of [direct, draft]) {
  link.addEventListener("click", () => {
    link.href = emailDraft();
    if (pending) {
      pending.abort();
      pending = null;
      showEmail("Your original message may still arrive. Check your email app before sending again.");
    }
  });
}

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (pending || submitButton.disabled) return;

  const data = new URLSearchParams(new FormData(contactForm));
  data.set("_subject", subject());
  data.set("_replyto", fields.email.value.trim());
  if (!fields.organization.value.trim()) data.delete("organization");
  // The standard HTML form uses _next. AJAX navigates only on confirmed success.
  data.delete("_next");

  const request = new AbortController();
  pending = request;
  statusLine.textContent = "";
  draft.hidden = true;
  submitButton.classList.add("primary");
  submitButton.disabled = true;
  label.textContent = "Sending…";

  // Give visitors a usable alternative early, while accepting slow confirmations.
  const slow = setTimeout(() => {
    if (pending === request) showEmail("No confirmation yet. Your message may still arrive.");
  }, 8000);
  const limit = setTimeout(() => request.abort(), 60000);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
      signal: request.signal,
    });
    const result = await response.json().catch(() => null);
    if (pending !== request) return;
    pending = null;
    if (response.ok && (result?.success === true || result?.success === "true")) {
      location.replace("thanks.html");
    } else if (response.status === 429) {
      showEmail("The form is busy. Please email me directly or try again later.");
    } else if (result?.success === false || result?.success === "false") {
      showEmail("FormSubmit didn’t accept your message. Your draft is ready to email.");
    } else {
      showEmail("I couldn’t confirm delivery. Your message may still arrive.");
    }
  } catch {
    if (pending !== request) return;
    pending = null;
    showEmail("I couldn’t confirm delivery. Your message may still arrive. Your draft is still here.");
  } finally {
    clearTimeout(slow);
    clearTimeout(limit);
  }
});
