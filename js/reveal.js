// Headings and text that start below the fold rise into place as they scroll into view; the
// motion itself is in css/reveal.css. Anything on screen at load is left alone, so nothing
// flashes, and if this script never runs, everything just stays visible.
export function revealOnScroll(elements) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.dataset.reveal = 'shown';
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  for (const element of elements) {
    if (element.getBoundingClientRect().top < innerHeight) continue;
    element.dataset.reveal = 'waiting';
    observer.observe(element);
  }
}
