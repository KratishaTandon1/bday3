const loginBtn = document.getElementById('loginBtn');
const songBtn = document.getElementById('songBtn');
const spinBtn = document.getElementById('spinBtn');
const loginMessage = document.getElementById('loginMessage');
const loginPopup = document.getElementById('loginPopup');
const closeLoginPopup = document.getElementById('closeLoginPopup');
const cakeSection = document.getElementById('cakeSection');
const cutCakeBtn = document.getElementById('cutCakeBtn');
const cakeCutPopup = document.getElementById('cakeCutPopup');
const closeCakeCutPopup = document.getElementById('closeCakeCutPopup');
const celebrationSection = document.getElementById('celebrationSection');
const readMessagesBtn = document.getElementById('readMessagesBtn');
const nextMessageBtn = document.getElementById('nextMessageBtn');
const nowGiftBtn = document.getElementById('nowGiftBtn');
const openGiftBtn = document.getElementById('openGiftBtn');
const giftBox = document.getElementById('giftBox');
const giftMessageSection = document.getElementById('giftMessageSection');
const storyMessages = document.getElementById('storyMessages');
const imageGrid = document.querySelector('.image-grid');
const imageCards = Array.from(document.querySelectorAll('.image-card'));
const surpriseBtn = document.getElementById('surpriseBtn');
const surprise = document.getElementById('surprise');
const surpriseExtra = document.getElementById('surpriseExtra');
const giftPopup = document.getElementById('giftPopup');
const closeGiftPopup = document.getElementById('closeGiftPopup');
const audioSrc = './Abhi Toh Party Shuru Hui Hai Khoobsurat 128 Kbps (2).mp3';
const birthdayAudioElement = document.getElementById('birthdayAudio');
const birthdayAudio = birthdayAudioElement || new Audio(audioSrc);
if (!birthdayAudioElement) {
  birthdayAudio.loop = true;
  birthdayAudio.preload = 'auto';
}

birthdayAudio.volume = 0.85;

birthdayAudio.addEventListener('error', (event) => {
  console.error('Birthday audio failed to load or play', event);
});

birthdayAudio.addEventListener('play', () => {
  console.log('Birthday audio started');
});

const isLoginPage = document.body.classList.contains('login-page') || window.location.pathname.endsWith('login.html');
const isCakePage = document.body.classList.contains('cake-page') || window.location.pathname.endsWith('cake.html');
const isCelebratePage = document.body.classList.contains('celebrate-page') || window.location.pathname.endsWith('celebration.html');
const isMessagesPage = document.body.classList.contains('messages-page') || window.location.pathname.endsWith('messages.html');
const isImagesPage = document.body.classList.contains('images-page') || window.location.pathname.endsWith('images.html');
const isGiftPage = document.body.classList.contains('gift-page') || window.location.pathname.endsWith('gift.html');

const isAuthenticated = localStorage.getItem('birthday-auth') === 'true';
const isProtectedPage = isCakePage || isCelebratePage || isMessagesPage || isImagesPage || isGiftPage;
if (isProtectedPage && !isAuthenticated) {
  window.location.href = 'login.html';
}

if (isCelebratePage) {
  if (celebrationSection) {
    celebrationSection.classList.remove('hidden');
  }
  if (readMessagesBtn) {
    readMessagesBtn.classList.remove('hidden');
  }
}

let audioPositionTimer = null;

function saveAudioPosition() {
  if (!birthdayAudio || typeof birthdayAudio.currentTime !== 'number' || isNaN(birthdayAudio.currentTime)) return;
  localStorage.setItem('birthday-audio-position', birthdayAudio.currentTime.toString());
}

function startAudioPositionSaver() {
  if (audioPositionTimer) return;
  audioPositionTimer = setInterval(saveAudioPosition, 1000);
}

function stopAudioPositionSaver() {
  if (!audioPositionTimer) return;
  clearInterval(audioPositionTimer);
  audioPositionTimer = null;
}

function seekSavedAudioPosition() {
  if (!birthdayAudio) return;
  const savedTime = parseFloat(localStorage.getItem('birthday-audio-position'));
  if (!isNaN(savedTime) && savedTime > 0) {
    const setCurrent = () => {
      if (birthdayAudio.duration && savedTime <= birthdayAudio.duration) {
        birthdayAudio.currentTime = savedTime;
      }
    };
    if (birthdayAudio.readyState >= 1) {
      setCurrent();
    } else {
      birthdayAudio.addEventListener('loadedmetadata', setCurrent, { once: true });
    }
  }
}

function initBirthdayAudio() {
  if (!birthdayAudio) return;
  birthdayAudio.loop = true;

  const wasStarted = localStorage.getItem('birthday-audio-started') === 'true';
  if (wasStarted) {
    seekSavedAudioPosition();
    birthdayAudio.muted = false;
    const playPromise = birthdayAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          localStorage.setItem('birthday-audio-started', 'true');
          startAudioPositionSaver();
        })
        .catch(() => {
          // Autoplay blocked; a later user gesture can resume.
        });
    } else {
      localStorage.setItem('birthday-audio-started', 'true');
      startAudioPositionSaver();
    }
  }
}

function startBirthdayAudio(onStarted) {
  if (!birthdayAudio) {
    if (typeof onStarted === 'function') onStarted(false);
    return;
  }

  birthdayAudio.loop = true;
  seekSavedAudioPosition();
  birthdayAudio.muted = false;

  const playPromise = birthdayAudio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        localStorage.setItem('birthday-audio-started', 'true');
        startAudioPositionSaver();
        if (typeof onStarted === 'function') onStarted(true);
      })
      .catch(() => {
        if (typeof onStarted === 'function') onStarted(false);
      });
  } else {
    localStorage.setItem('birthday-audio-started', 'true');
    startAudioPositionSaver();
    if (typeof onStarted === 'function') onStarted(true);
  }
}

const wishInput = document.getElementById('wishInput');
const makeWishBtn = document.getElementById('makeWishBtn');
const wishResult = document.getElementById('wishResult');
const wishSection = document.getElementById('wishSection');
const goNextBtn = document.getElementById('goNextBtn');

let audioContext = null;
let activeOscillators = [];
let isPlayingSong = false;
let imageSpinning = false;

const storyLines = [
  'happy birthday bubu',
  'u are special for me aap nhi hote to pta nhi kya hota',
  'bas bas ise jyada taarif nhi karungi',
  'chotuu party to mai lungi aapse',
  'aapka bday best bday ho ye',
  'i love u chotuuu'
];

if (loginBtn && loginMessage) {
  loginBtn.addEventListener('click', () => {
    if (loginBtn.disabled) return;
    loginBtn.disabled = true;

    if (isLoginPage && loginPopup) {
      loginPopup.classList.remove('hidden');
      if (closeLoginPopup) closeLoginPopup.focus();
      return;
    }

    loginMessage.textContent = 'Cake aa raha hai... Thoda wait karo.';
    loginMessage.classList.add('active');
  });
}

if (closeLoginPopup) {
  closeLoginPopup.addEventListener('click', () => {
    if (loginPopup) loginPopup.classList.add('hidden');
    localStorage.setItem('birthday-auth', 'true');
    startBirthdayAudio(() => {
      window.location.href = 'cake.html';
    });
  });
}

if (cutCakeBtn) {
  cutCakeBtn.addEventListener('click', () => {
    if (isCakePage) {
      if (cakeCutPopup) {
        cakeCutPopup.classList.remove('hidden');
        createHearts(20);
        createConfetti(45);
        createBalloons(12);
        if (closeCakeCutPopup) closeCakeCutPopup.focus();
      }
    }
  });
}

if (closeCakeCutPopup) {
  closeCakeCutPopup.addEventListener('click', () => {
    if (cakeCutPopup) cakeCutPopup.classList.add('hidden');
    setTimeout(() => {
      window.location.href = 'celebration.html';
    }, 300);
  });
}

if (readMessagesBtn && celebrationSection) {
  readMessagesBtn.addEventListener('click', () => {
    celebrationSection.classList.add('hidden');
    window.location.href = 'messages.html';
  });
}

if (nextMessageBtn) {
  nextMessageBtn.addEventListener('click', () => {
    window.location.href = 'images.html';
  });
}

if (nowGiftBtn) {
  nowGiftBtn.addEventListener('click', () => {
    window.location.href = 'gift.html';
  });
}

if (openGiftBtn && giftMessageSection) {
  openGiftBtn.addEventListener('click', () => {
    if (giftMessageSection) {
      giftMessageSection.classList.remove('hidden');
      openGiftBtn.disabled = true;
    }
    if (giftBox) giftBox.classList.add('open');
    createHearts(20);
    createConfetti(45);
    createBalloons(12);
  });
}

if (isMessagesPage && storyMessages) {
  startMessageSequence();
}

if (isImagesPage && imageCards.length) {
  revealAnimatedGallery();
}

if (makeWishBtn && wishInput && wishResult && goNextBtn) {
  makeWishBtn.addEventListener('click', () => {
    const wish = wishInput.value.trim() || 'Aaj ka din aur bhi khaas ho!';
    wishResult.classList.remove('hidden');
    wishResult.innerHTML = `<p>Wish accept hui:</p><strong>"${wish}"</strong>`;
    wishSection.classList.add('hidden');
    goNextBtn.parentElement.classList.remove('hidden');
    if (goNextBtn) goNextBtn.focus();
  });

  goNextBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
  });
}

if (surpriseBtn && surprise && surpriseExtra) {
  surpriseBtn.addEventListener('click', () => {
    if (surprise.classList.contains('hidden')) {
      surprise.classList.remove('hidden');
      surpriseBtn.textContent = 'Hide Birthday Gift';
      createHearts(20);
      createConfetti(45);
      openGiftPopup();
      surpriseExtra.classList.add('hidden');
      setTimeout(() => surpriseExtra.classList.remove('hidden'), 1200);
    } else {
      surprise.classList.add('hidden');
      surpriseExtra.classList.add('hidden');
      surpriseBtn.textContent = 'Open Birthday Gift';
    }
  });
}

if (closeGiftPopup) {
  closeGiftPopup.addEventListener('click', () => {
    giftPopup.classList.add('hidden');
  });
}

initBirthdayAudio();

window.addEventListener('click', () => {
  if (!birthdayAudio) return;
  if (birthdayAudio.paused && localStorage.getItem('birthday-audio-started') === 'true') {
    birthdayAudio.play().catch(() => {});
  }
});

if (songBtn) {
  songBtn.addEventListener('click', () => {
    if (isPlayingSong) {
      stopSong();
    } else {
      playSong();
    }
  });
}

if (spinBtn) {
  spinBtn.addEventListener('click', () => {
    imageSpinning = !imageSpinning;
    if (imageGrid) imageGrid.classList.toggle('spin-on', imageSpinning);
    spinBtn.textContent = imageSpinning ? 'Stop Spin' : 'Spin Images';
  });
}

function startStorySequence() {
  if (storyMessages) storyMessages.classList.remove('hidden');
  let index = 0;

  function revealLine() {
    if (index >= storyLines.length) {
      setTimeout(revealImageGallery, 700);
      return;
    }

    const line = document.createElement('p');
    line.className = 'story-line';
    line.textContent = storyLines[index];
    storyMessages.appendChild(line);

    requestAnimationFrame(() => {
      line.classList.add('visible');
    });

    index += 1;
    setTimeout(revealLine, 1700);
  }

  revealLine();
}

function revealAnimatedGallery() {
  if (!imageCards.length) return;
  imageCards.forEach((card, index) => {
    card.classList.remove('hidden');
    card.classList.add('gallery-animate');
    card.style.animationDelay = `${index * 0.18}s`;
  });
  if (nowGiftBtn) nowGiftBtn.classList.remove('hidden');
}

function startMessageSequence() {
  if (!storyMessages) return;
  storyMessages.innerHTML = '';
  storyMessages.classList.remove('hidden');

  let index = 0;

  function revealLine() {
    if (index >= storyLines.length) {
      if (nextMessageBtn) nextMessageBtn.classList.remove('hidden');
      return;
    }

    const line = document.createElement('p');
    line.className = 'story-line';
    line.textContent = storyLines[index];
    storyMessages.appendChild(line);

    requestAnimationFrame(() => {
      line.classList.add('visible');
    });

    index += 1;
    setTimeout(revealLine, 1700);
  }

  revealLine();
}

function createHearts(count) {
  for (let i = 0; i < count; i += 1) {
    const heart = document.createElement('div');
    heart.className = 'heart';
    heart.style.left = `${Math.random() * 90 + 5}%`;
    heart.style.bottom = `${Math.random() * 10 + 5}%`;
    heart.style.animation = `float ${Math.random() * 1.5 + 2.5}s ease-out forwards`;
    heart.style.opacity = `${Math.random() * 0.4 + 0.6}`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 4500);
  }
}

function createConfetti(count) {
  for (let i = 0; i < count; i += 1) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = `${Math.random() * 100}%`;
    confetti.style.background = `hsl(${Math.random() * 360}, 85%, 65%)`;
    confetti.style.animationDuration = `${Math.random() * 1.2 + 1.8}s`;
    confetti.style.animationDelay = `${Math.random() * 0.2}s`;
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 2800);
  }
}

function createBalloons(count) {
  const colors = ['#ff6b9d', '#c44569', '#f8b195', '#ff9a56', '#ffa07a'];
  for (let i = 0; i < count; i += 1) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    balloon.style.left = `${Math.random() * 100}%`;
    balloon.style.bottom = '-50px';
    balloon.style.background = colors[Math.floor(Math.random() * colors.length)];
    balloon.style.animationDelay = `${Math.random() * 0.3}s`;
    document.body.appendChild(balloon);
    setTimeout(() => balloon.remove(), 4000);
  }
}

function playSong() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }

  const notes = [392, 440, 494, 523, 587, 659, 587, 523];
  const lengths = [0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.32, 0.6];
  let startTime = audioContext.currentTime + 0.1;

  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch (error) {
      // ignore already stopped oscillators
    }
  });
  activeOscillators = [];

  let elapsed = 0;
  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.12;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    const noteStart = startTime + elapsed;
    oscillator.start(noteStart);
    oscillator.stop(noteStart + lengths[index]);
    activeOscillators.push(oscillator);
    elapsed += lengths[index];
  });

  isPlayingSong = true;
  songBtn.textContent = 'Playing...';
  setTimeout(stopSong, (elapsed + 0.2) * 1000);
}

function stopSong() {
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
    } catch (error) {
      // ignore already stopped oscillators
    }
  });
  activeOscillators = [];
  isPlayingSong = false;
  if (songBtn) songBtn.textContent = 'Play Song';
}
