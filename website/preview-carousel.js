(() => {
  "use strict";
  const root = document.querySelector("[data-app-carousel]");
  if (!root) return;
  const slides = [...root.querySelectorAll("[data-preview-slide]")];
  const steps = [...root.querySelectorAll("[data-preview-index]")];
  const toggle = root.querySelector("[data-preview-toggle]");
  const description = root.querySelector("[data-preview-description]");
  const descriptions = ["Video, audio, GIF and subtitle shortcuts, with recent results ready to reopen.","Pick a video and select an output format. Available encoders are shown in the app.","See completed conversions and open their results. This preview shows a finished queue.","Find audio, video and subtitles on your device, then save, share or read them."];
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let paused = motion.matches;
  let hovering = false;
  let visible = false;
  let timer = null;
  const stop = () => { if (timer !== null) window.clearInterval(timer); timer = null; };
  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    steps.forEach((step, i) => step.setAttribute("aria-pressed", String(i === current)));
    description.textContent = descriptions[current];
  };
  const sync = () => {
    stop();
    toggle.textContent = paused ? "Play slideshow" : "Pause slideshow";
    toggle.setAttribute("aria-pressed", String(paused));
    if (!paused && !hovering && visible && !document.hidden) {
      timer = window.setInterval(() => show(current + 1), 5000);
    }
  };
  const manual = (index) => { paused = true; show(index); sync(); };
  root.querySelectorAll("[data-preview-controls]").forEach(el => { el.hidden = false; });
  steps.forEach((step, i) => step.addEventListener("click", () => manual(i)));
  root.querySelector("[data-preview-prev]").addEventListener("click", () => manual(current - 1));
  root.querySelector("[data-preview-next]").addEventListener("click", () => manual(current + 1));
  toggle.addEventListener("click", () => { paused = !paused; sync(); });
  root.addEventListener("mouseenter", () => { hovering = true; sync(); });
  root.addEventListener("mouseleave", () => { hovering = false; sync(); });
  root.addEventListener("focusin", () => { paused = true; sync(); });
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", () => { if (motion.matches) paused = true; sync(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      sync();
    }, { threshold: 0.2 }).observe(root);
  } else {
    visible = true;
  }
  show(0);
  sync();
})();
