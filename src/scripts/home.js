const pageHeader = document.querySelector("body > header");

function updateHeaderHeight() {
  document.documentElement.style.setProperty(
    "--header-height",
    `${pageHeader.offsetHeight}px`,
  );
}

updateHeaderHeight();
if ("ResizeObserver" in window) {
  new ResizeObserver(updateHeaderHeight).observe(pageHeader);
} else {
  window.addEventListener("resize", updateHeaderHeight);
}

if (
  "IntersectionObserver" in window &&
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches
) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("scroll-reveal-pending");
      observer.unobserve(entry.target);
    }
  });

  const revealBlocks = document.querySelectorAll(
    ".hero .facts, main > section:not(.hero) > .container",
  );

  for (const block of revealBlocks) {
    if (block.getBoundingClientRect().top < window.innerHeight) continue;
    block.classList.add("scroll-reveal", "scroll-reveal-pending");
    revealObserver.observe(block);
  }
}
