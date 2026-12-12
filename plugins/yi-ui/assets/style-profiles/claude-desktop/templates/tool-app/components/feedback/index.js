export function createFeedback(region) {
  let timer;
  return (message) => {
    clearTimeout(timer);
    region.textContent = message;
    region.classList.add('is-visible');
    timer = setTimeout(() => region.classList.remove('is-visible'), 3000);
  };
}
