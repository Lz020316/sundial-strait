(function () {
  'use strict';
  var key = document.getElementById('key');
  var pad = document.getElementById('pad');
  var clip = document.getElementById('clip');
  var play = document.getElementById('play');
  var result = document.getElementById('result');
  function show(node, text, active) {
    if (node.textContent === text) return;
    node.textContent = text;
    node.className = active ? 'active' : '';
  }

  document.getElementById('apis').textContent =
    'WebRTC API ' + (window.RTCPeerConnection ? 'detected' : 'unavailable') +
    ' · VideoDecoder API ' + (window.VideoDecoder ? 'detected' : 'unavailable');
  window.addEventListener('keydown', function (event) {
    var direction = {37:'Left', 38:'Up', 39:'Right', 40:'Down'}[event.keyCode];
    if (/^Arrow(Left|Up|Right|Down)$/.test(event.key)) direction = event.key.slice(5);
    if (direction) show(key, direction + ' arrow received', true);
  });

  function signal(controller) {
    for (var i = 0; i < controller.buttons.length; i++) {
      if (controller.buttons[i].pressed || controller.buttons[i] === 1) return 'Button ' + i;
    }
    var x = controller.axes[0], y = controller.axes[1];
    if (Math.abs(x) > 0.5) return x > 0 ? 'Axis 0 positive' : 'Axis 0 negative';
    if (Math.abs(y) > 0.5) return y > 0 ? 'Axis 1 positive' : 'Axis 1 negative';
    return '';
  }

  var last = '';
  function poll() {
    var controllers;
    try {
      controllers = navigator.getGamepads() || [];
    } catch (error) {
      show(pad, 'Gamepad access blocked here');
      return;
    }
    var seen = false;
    for (var i = 0; i < controllers.length; i++) {
      var controller = controllers[i];
      if (!controller || controller.connected === false) continue;
      seen = true;
      var input = signal(controller);
      if (input) {
        last = input;
        break;
      }
    }
    if (!seen) last = '';
    if (last) show(pad, last + ' received', true);
    else show(pad, seen ? 'Connected · press again' : 'No gamepad visible yet');
    window.requestAnimationFrame(poll);
  }
  if (navigator.getGamepads && window.requestAnimationFrame) poll();
  else show(pad, 'Gamepad API unavailable here');

  var timer;
  play.disabled = false;
  play.focus();
  function finish(text, passed) {
    if (!timer) return;
    clearTimeout(timer);
    timer = null;
    clip.pause();
    show(result, text, passed);
    play.removeAttribute('aria-disabled');
    play.textContent = passed ? 'Play again' : 'Try again';
  }
  clip.onplaying = function () { if (timer) show(result, 'Playing…'); };
  clip.onended = function () {
    if (clip.videoWidth && clip.currentTime >= 3.9) finish('Clip reached the end', true);
    else finish('Clip ended early');
  };
  clip.onerror = function () { finish('Could not load or decode the clip'); };
  play.onclick = function () {
    if (timer) return;
    play.setAttribute('aria-disabled', 'true');
    play.textContent = 'Testing…';
    show(result, 'Waiting for playback');
    timer = setTimeout(function () { finish('Timed out · check the connection'); }, 16000);
    clip.src = 'ferry.mp4';
    clip.muted = true;
    try {
      var started = clip.play();
      if (started && started.catch) started.catch(function () { finish('Playback could not start'); });
    } catch (error) {
      finish('Playback could not start');
    }
  };
}());
