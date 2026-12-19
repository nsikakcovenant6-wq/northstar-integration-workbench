(() => {
  const screen = document.getElementById('welcome-screen');
  const launch = document.getElementById('launch-demo');
  if (!screen || !launch) return;
  const enter = () => {
    screen.classList.add('welcome-leaving');
    document.body.classList.add('demo-entered');
    window.setTimeout(() => {
      screen.hidden = true;
      document.querySelector('.app-shell')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      document.querySelector('.app-shell')?.classList.add('app-ready');
    }, 720);
  };
  launch.addEventListener('click', enter);
  document.querySelectorAll('.welcome-secondary').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    document.getElementById('why-constructor')?.scrollIntoView({ behavior: 'smooth' });
  }));
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('reduce-motion');
  }
})();
