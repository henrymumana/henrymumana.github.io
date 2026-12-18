const contactForm = document.querySelector(".contact-form");
const submit = contactForm.querySelector('button[type="submit"]');
const label = submit.querySelector("span");
const statusLine = contactForm.querySelector(".form-status");
const direct = document.querySelector(".direct a");
const mailto = direct.href;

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
  for (const field of contactForm.querySelectorAll("input, textarea")) {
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
  const data = messageData();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  statusLine.textContent = "";
  setSending(true);

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" },
      redirect: "error",
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    // Formspree's AJAX success response supplies a next URL. Always use our
    // own page. A redirect, verification screen, or HTML response isn't success.
    const accepted = result?.ok === true || typeof result?.next === "string";
    if (response.ok && accepted && result.ok !== false && !result.error && !result.errors?.length) {
      showConfirmation();
      return;
    }

    if (response.status === 429) {
      statusLine.textContent = "Too many messages right now. Please email me directly below.";
    } else {
      const problem = result?.errors?.[0]?.message || result?.error;
      statusLine.textContent = problem || "Your message couldn’t be confirmed. Your draft is here, and you can email me directly below.";
    }
  } catch {
    statusLine.textContent = "I couldn’t confirm your submission. It may still arrive. Your draft is ready to email below.";
  } finally {
    clearTimeout(timeout);
    setSending(false);
  }
});

// Keep direct email available if JavaScript cannot load. Only show the form
// once its submission handler is attached so visitors stay on the portfolio.
contactForm.hidden = false;
