(function () {
  var titleEl = document.getElementById('title');
  var artistEl = document.getElementById('artist');
  var thumbEl = document.getElementById('thumbnail');
  var playBtn = document.getElementById('btn-play');
  var shuffleBtn = document.getElementById('btn-shuffle');
  var repeatBtn = document.getElementById('btn-repeat');
  var volumeBtn = document.getElementById('btn-volume');
  var volumeSlider = document.getElementById('volume-slider');
  var progressFill = document.getElementById('progress-fill');
  var pinBtn = document.getElementById('btn-pin');
  var opacitySlider = document.getElementById('opacity-slider');
  var blurCheckbox = document.getElementById('blur-checkbox');

  document.getElementById('btn-play').addEventListener('click', function () {
    window.ytWidget.playPause();
  });
  document.getElementById('btn-next').addEventListener('click', function () {
    window.ytWidget.next();
  });
  document.getElementById('btn-prev').addEventListener('click', function () {
    window.ytWidget.previous();
  });
  shuffleBtn.addEventListener('click', function () {
    window.ytWidget.shuffle();
  });
  repeatBtn.addEventListener('click', function () {
    window.ytWidget.repeat();
  });
  volumeBtn.addEventListener('click', function () {
    window.ytWidget.muteToggle();
  });
  volumeSlider.addEventListener('input', function () {
    window.ytWidget.setVolume(Number(volumeSlider.value));
  });
  document.getElementById('btn-expand').addEventListener('click', function () {
    window.ytWidget.toggleMode();
  });
  document.getElementById('btn-hide').addEventListener('click', function () {
    window.ytWidget.hide();
  });
  pinBtn.addEventListener('click', function () {
    window.ytWidget.togglePin();
    pinBtn.classList.toggle('active');
  });
  opacitySlider.addEventListener('input', function () {
    window.ytWidget.setOpacity(Number(opacitySlider.value) / 100);
  });
  blurCheckbox.addEventListener('change', function () {
    window.ytWidget.toggleBlur();
  });

  window.ytWidget.onSettings(function (settings) {
    if (!settings) return;
    opacitySlider.value = Math.round((settings.opacity || 1) * 100);
    blurCheckbox.checked = !!settings.blur;
    document.body.classList.toggle('blur', !!settings.blur);
  });

  var lastThumb = '';
  var draggingVolume = false;
  volumeSlider.addEventListener('pointerdown', function () {
    draggingVolume = true;
  });
  volumeSlider.addEventListener('pointerup', function () {
    draggingVolume = false;
  });

  window.ytWidget.onUpdate(function (state) {
    if (!state || !state.hasTrack) {
      titleEl.textContent = 'Sin reproduccion';
      artistEl.textContent = 'Abre YouTube Music y reproduce algo';
      playBtn.classList.remove('playing');
      progressFill.style.width = '0%';
      return;
    }

    titleEl.textContent = state.title || '';
    artistEl.textContent = state.artist || '';

    if (state.thumbnail && state.thumbnail !== lastThumb) {
      thumbEl.src = state.thumbnail;
      lastThumb = state.thumbnail;
    }

    playBtn.classList.toggle('playing', !state.paused);
    shuffleBtn.classList.toggle('active', !!state.shuffleOn);
    repeatBtn.classList.toggle('active', !!state.repeatOn);
    volumeBtn.classList.toggle('muted', !!state.muted || state.volume === 0);
    if (!draggingVolume) volumeSlider.value = state.muted ? 0 : state.volume;

    if (state.duration > 0) {
      var pct = Math.min(100, (state.currentTime / state.duration) * 100);
      progressFill.style.width = pct + '%';
    }
  });
})();
