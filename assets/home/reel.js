// Motion reel: plays the clips in order (trampoline -> snow walk -> rope walking -> skateboard -> sitting) and loops.
// The bar under the video has one segment per clip; click a segment to jump, click the video to pause/resume.
(() => {
  const reel = document.querySelector(".reel");
  if (!reel) return;
  const stage = reel.querySelector(".reel-stage");
  const clips = [...stage.querySelectorAll("video")];
  const segs = [...reel.querySelectorAll(".reel-index button")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0;
  let paused = reduced;          // reduced motion: start paused, the visitor can click to play
  let visible = true;
  let raf = 0;

  const warm = (i) => {           // fetch the next clip ahead of time so the switch has no blank frame
    const v = clips[i % clips.length];
    if (v.preload !== "auto") { v.preload = "auto"; v.load(); }
  };

  const tick = () => {
    const v = clips[cur];
    if (v.duration) segs[cur].style.setProperty("--p", Math.min(1, v.currentTime / v.duration));
    raf = requestAnimationFrame(tick);
  };

  const run = () => {
    const v = clips[cur];
    cancelAnimationFrame(raf);
    if (!paused && visible) {
      v.play().catch(() => {});
      raf = requestAnimationFrame(tick);
    } else {
      v.pause();
    }
  };

  const show = (i) => {
    clips[cur].pause();
    segs.forEach((s, k) => {
      s.setAttribute("aria-current", k === i ? "true" : "false");
      s.style.setProperty("--p", 0);
    });
    cur = i;
    clips.forEach((v, k) => v.classList.toggle("on", k === i));
    clips[i].currentTime = 0;
    warm(i + 1);
    run();
  };

  clips.forEach((v, k) => v.addEventListener("ended", () => { if (k === cur) show((k + 1) % clips.length); }));
  segs.forEach((s, k) => s.addEventListener("click", () => { paused = false; show(k); }));
  stage.addEventListener("click", () => { paused = !paused; run(); });

  // Stop decoding while the reel is scrolled out of view.
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }, { threshold: 0.15 }).observe(reel);

  warm(1);
  run();
})();
