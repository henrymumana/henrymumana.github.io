const nav = document.querySelector("nav");
const skyline = document.querySelector(".skyline");
const sections = [...document.querySelectorAll(".chapter")];
const links = sections.map(section => nav.querySelector(`a[href="./#${section.id}"]`));

function followScroll() {
  // Keep the current section selected even if the final anchor can't reach the top.
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = Math.max(120, Math.min(260, innerHeight * 0.28));
  let active = sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold);
  if (bottom) {
    const requested = sections.findIndex(section =>
      location.hash === "#" + section.id && section.getBoundingClientRect().top >= 80
    );
    active = requested < 0 ? sections.length - 1 : requested;
  }
  nav.classList.toggle("expanded", window.scrollY > 86);
  skyline.style.setProperty("--sky-drift", Math.min(window.scrollY * 0.09, 60) + "px");
  links.forEach((link, i) => {
    if (i === active && !link.hasAttribute("aria-current")) link.setAttribute("aria-current", "location");
    if (i !== active) link.removeAttribute("aria-current");
  });
}

if (sections.length) {
  // Scroll within the current page while keeping the homepage URL clean.
  const home = document.querySelector('link[rel="canonical"]').href;
  document.querySelectorAll(`a[href="${home}"]`).forEach(link => {
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      if (location.search || location.hash) history.pushState(null, "", "/");
      nav.querySelector(".logo").focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  });
  followScroll();
  window.addEventListener("scroll", followScroll, { passive: true });
  window.addEventListener("resize", followScroll);
  window.addEventListener("hashchange", followScroll);
}

// Measure each character in place. Clipping keeps the final line breaks, links
// and screen reader text intact throughout the typewriter effect.
function typeIn(element, delay, speed, showCaret) {
  const bounds = element.getBoundingClientRect();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const frames = [{ clipPath: "inset(0 100% 0 0)", easing: "steps(1, end)" }];
  const caretFrames = [];
  while (walker.nextNode()) {
    const text = walker.currentNode;
    for (let i = 0; i < text.length; i++) {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const rect = range.getBoundingClientRect();
      const x = rect.right - bounds.left;
      const y = rect.top - bounds.top;
      const bottom = rect.bottom - bounds.top;
      frames.push({
        clipPath: `polygon(-2px -2px, 101% -2px, 101% ${y}px, ${x}px ${y}px, ${x}px ${bottom}px, -2px ${bottom}px)`,
        easing: "steps(1, end)",
      });
      if (showCaret) {
        caretFrames.push({
          visibility: "visible",
          transform: `translate(${x + 2}px, ${y + rect.height * 0.1}px)`,
          easing: "steps(1, end)",
        });
      }
    }
  }
  const duration = Math.min(speed * (frames.length - 1), showCaret ? 790 : 510);
  element.animate(frames, { id: "reveal", delay, duration, fill: "backwards" });
  if (showCaret) {
    const caret = document.createElement("span");
    caret.className = "caret";
    caret.setAttribute("aria-hidden", "true");
    const welcome = element.closest(".welcome");
    const origin = welcome.getBoundingClientRect();
    caret.style.left = bounds.left - origin.left + "px";
    caret.style.top = bounds.top - origin.top + "px";
    caret.style.fontSize = getComputedStyle(element).fontSize;
    welcome.append(caret);
    const animation = caret.animate([{ visibility: "hidden" }, ...caretFrames], { id: "reveal", duration, delay });
    animation.onfinish = animation.oncancel = () => caret.remove();
  }
  return duration;
}

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function reveal(group, delay) {
  if (reduced.matches || group.matches(":focus-within")) return;
  const welcome = group.classList.contains("welcome");
  const stagger = delay;
  const lines = group.matches("[data-type]") ? [group] : group.querySelectorAll("[data-type]");
  lines.forEach((line, i) => {
    const speed = welcome ? [53, 58, 15][i] : 24;
    const duration = typeIn(line, delay, speed, welcome);
    delay += welcome ? duration + 70 : 95;
  });
  if (!welcome) {
    // Keep the observed box stationary to prevent repeat triggers at the viewport edge.
    group.animate([{ opacity: 0 }, { opacity: 1 }], {
      id: "reveal", duration: 310, easing: "ease-out", fill: "backwards", delay: stagger,
    });
  }
}

if ("IntersectionObserver" in window && Element.prototype.animate) {
  function finishReveal(group) {
    for (const animation of group.getAnimations({ subtree: true })) {
      if (animation.id === "reveal") animation.finish();
    }
  }

  const observer = new IntersectionObserver(entries => {
    let stagger = 0;
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        target.classList.remove("waiting");
        reveal(target, stagger);
        stagger = Math.min(210, stagger + 70);
      } else {
        // Finish interrupted typing before a quick turn back up the page.
        finishReveal(target);
      }
    }
  });

  document.querySelectorAll("[data-reveal]").forEach(element => {
    element.classList.add("waiting");
    observer.observe(element);
  });
  document.addEventListener("focusin", event => {
    const group = event.target.closest("[data-reveal]");
    if (group) finishReveal(group);
  });
  // Letter positions change when a line reflows.
  let viewportWidth = innerWidth;
  window.addEventListener("resize", () => {
    if (viewportWidth === innerWidth) return;
    viewportWidth = innerWidth;
    finishReveal(document.body);
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) finishReveal(document.body);
  });
}
