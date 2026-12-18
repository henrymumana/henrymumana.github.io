const contactForm = document.querySelector(".contact-form");
const emailField = document.querySelector("#email");
const replyToField = document.querySelector("#replyto");

const submitButton = contactForm.querySelector('button[type="submit"]');
const stopWaiting = contactForm.querySelector(".stop-waiting");
const label = submitButton.querySelector("span");
const readyLabel = label.textContent;
const statusLine = contactForm.querySelector(".submission");
const direct = contactForm.querySelector(".direct a");
const mailto = direct.href;
const endpoint = new URL(contactForm.action);
endpoint.pathname = "/ajax" + endpoint.pathname;

// Make the visitor's draft available in their email app, even during an outage.
direct.addEventListener("click", () => {
  const fields = contactForm.elements;
  const sender = [fields.namedItem("name").value, fields.email.value, fields.school_or_company.value];
  const body = [fields.message.value, ...sender].filter(Boolean).join("\r\n");
  direct.href = mailto + "?subject=" + encodeURIComponent(fields._subject.value) +
    "&body=" + encodeURIComponent(body);
});

contactForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton.disabled) return;
  replyToField.value = emailField.value.trim();
  const data = new FormData(contactForm);
  // The standard form action uses _next. With AJAX we navigate only on success.
  data.delete("_next");
  const controller = new AbortController();
  const stop = () => controller.abort();
  stopWaiting.addEventListener("click", stop);

  // FormSubmit may still deliver a message after the browser stops waiting.
  // Give the visitor a choice and keep listening for a late confirmation.
  const delayNotice = setTimeout(() => {
    statusLine.textContent = "Still waiting for confirmation. Keep this tab open. No need to send again.";
    stopWaiting.hidden = false;
  }, 5000);
  statusLine.textContent = "";
  label.textContent = "Sending…";
  submitButton.disabled = true;
  const fields = contactForm.querySelectorAll("input:not([type=hidden]), textarea");
  fields.forEach(field => field.readOnly = true);

  let confirmed = false;
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
      signal: controller.signal,
    });
    const result = await response.json();
    confirmed = response.ok && (result.success === true || result.success === "true");
    if (confirmed) {
      location.replace("thanks.html");
    } else {
      statusLine.textContent = "The form service didn’t accept your message. Your draft is still here. Try again or email me below.";
    }
  } catch {
    statusLine.textContent = controller.signal.aborted
      ? "You stopped waiting. Your message may still arrive. Your draft is still here."
      : "I couldn’t confirm delivery. Your message may still arrive. Your draft is still here.";
  } finally {
    clearTimeout(delayNotice);
    stopWaiting.removeEventListener("click", stop);
    stopWaiting.hidden = true;
    if (!confirmed) {
      fields.forEach(field => field.readOnly = false);
      submitButton.disabled = false;
      label.textContent = readyLabel;
      if (controller.signal.aborted) submitButton.focus();
    }
  }
});
