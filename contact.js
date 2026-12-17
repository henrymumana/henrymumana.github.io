const contactForm = document.querySelector(".contact-form");
const emailField = document.querySelector("#email");
const replyToField = document.querySelector("#replyto");

if (new URLSearchParams(location.search).get("request") === "resume") {
  document.title = "Request a resume | Henry Umana";
  document.querySelector(".contact-link").removeAttribute("aria-current");
  document.querySelector(".resume").setAttribute("aria-current", "page");
  document.querySelector("h1").innerHTML = "My <span>resume.</span>";
  document.querySelector(".intro").textContent = "Use this form to request a copy of my resume by email.";
  contactForm.elements._subject.value = "Resume request";
  contactForm.elements.message.defaultValue = "Hi Henry, could you send me a copy of your resume? Thanks!";
  contactForm.querySelector("button span").textContent = "Request resume";
}

const submitButton = contactForm.querySelector("button");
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
  const timeout = setTimeout(() => controller.abort(), 10000);
  statusLine.textContent = "";
  label.textContent = "Sending…";
  submitButton.disabled = true;
  const fields = contactForm.querySelectorAll("input:not([type=hidden]), textarea");
  fields.forEach(field => field.readOnly = true);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: data,
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || (result.success !== true && result.success !== "true")) {
      throw new Error("Submission was not confirmed");
    }
    let confirmation = "thanks.html";
    try {
      sessionStorage.setItem("contactFormSubmitted", "true");
    } catch {
      confirmation += "?from=form";
    }
    location.assign(confirmation);
  } catch {
    statusLine.textContent = controller.signal.aborted
      ? "No confirmation after 10 seconds. Your message is still here. Try again or email me below."
      : "I couldn’t confirm delivery. Your message is still here. Try again or email me below.";
  } finally {
    clearTimeout(timeout);
    fields.forEach(field => field.readOnly = false);
    submitButton.disabled = false;
    label.textContent = readyLabel;
  }
});
