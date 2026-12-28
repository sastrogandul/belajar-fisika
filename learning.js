function updateLearningOutline() {
  const headings = [...document.querySelectorAll('#pengantar, main section h2')];
  let active = headings[0]?.id;
  for (const heading of headings) if (heading.getBoundingClientRect().top <= 180) active = heading.id;
  document.querySelectorAll('.outline a').forEach(link => {
    const selected = link.hash === '#' + active;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', updateLearningOutline, {passive:true});
updateLearningOutline();
