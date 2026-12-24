// 404 page: "Do another lap" redraws the route and adds 4.04 miles. Pages found stays at 0.
// The button is hidden in the HTML and shown here, so it never appears without JavaScript.
(function () {
  var button = document.querySelector('[data-lap]');
  var map = document.querySelector('.off-course__map');
  if (!button || !map) return;

  var laps = 1;
  button.hidden = false;
  button.addEventListener('click', function () {
    laps += 1;
    document.querySelector('[data-miles]').textContent = (laps * 4.04).toFixed(2);
    document.querySelector('[data-laps]').textContent = laps;
    document.querySelector('[data-laps-label]').textContent = 'Laps';
    // Removing the class and reading a size restarts the animation from the beginning.
    map.classList.remove('is-riding');
    map.getBoundingClientRect();
    map.classList.add('is-riding');
  });
})();
