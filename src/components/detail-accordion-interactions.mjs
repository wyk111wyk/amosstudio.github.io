for (const list of document.querySelectorAll('.faq-standard')) {
  const summaries = Array.from(list.querySelectorAll('summary'));
  list.addEventListener('keydown', event => {
    const index = summaries.indexOf(event.target);
    if (index < 0) return;
    const next = {
      ArrowDown: (index + 1) % summaries.length,
      ArrowUp: (index + summaries.length - 1) % summaries.length,
      Home: 0,
      End: summaries.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    summaries[next].focus();
  });
}
