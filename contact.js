const contactForm = document.querySelector(".contact-form");
const direct = contactForm.querySelector(".direct a");
const mailto = direct.href;

// The browser handles the POST, any verification, and FormSubmit's _next redirect.
contactForm.addEventListener("formdata", ({ formData }) => {
  const name = formData.get("name").trim().replace(/\s+/g, " ");
  if (name) formData.set("_subject", "Portfolio message from " + [...name].slice(0, 80).join(""));
  formData.set("_replyto", formData.get("email").trim());
  if (!formData.get("organization").trim()) formData.delete("organization");
});

// Direct email works independently of the form service, even for a partial draft.
direct.addEventListener("click", () => {
  const data = new FormData(contactForm);
  const sender = [data.get("name"), data.get("organization"), data.get("email")]
    .filter(Boolean).join("\r\n");
  const body = [data.get("message"), sender].filter(Boolean).join("\r\n\r\n");
  direct.href = mailto + "?subject=" + encodeURIComponent(data.get("_subject")) +
    "&body=" + encodeURIComponent(body);
});
