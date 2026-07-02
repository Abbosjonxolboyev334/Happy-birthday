/* -------------------------------------------------------------
 * PREMIUM INTERACTIVE BIRTHDAY WEBSITE JAVASCRIPT
 * Apple-style presentation flow, 3D interactive controls, and canvas animations
 * ------------------------------------------------------------- */

// --- 1. GLOBAL CONFIGURATION ---
// Add your photo files here. They will load dynamically.
const photos = [
  "images/photo1.jpg",
  "images/photo2.jpg",
  "images/photo3.jpg",
  "images/photo4.jpg",
  "images/photo5.jpg"
];

// Recipient Name
const birthdayName = "Marjona"; // Replace with your special someone's name

// Birthday Letter Text - Scrollable and typed dynamically
const letterText = `Hayotimdagi eng qadrli inson, tug'ilgan kuning bilan! 🌟

Bugun shunchaki oddiy kun emas; bugun sen yorug' olamga kelib, uni yanada yorqinroq va go'zalroq qilgan kun. 

Hayotimda borliging, birga o'tkazilgan quvonchli onlar, tabassumlar va go'zal xotiralar uchun sendan minnatdorman.Litseydan yaxshi xotiralar qolganmi deyshsa birinchi navbatda sen kelasan hayolimga  

Bugun shamlarni puflab, tilaklar bildirayotganingda, ularning barchasi ro'yobga chiqishiga ishonaman. Senga cheksiz baxt, mustahkam sog'lik va barcha ezgu niyatlaringga yetishingni tilayman. Hayotingning ushbu yangi sahifasi mehr-muhabbat, quvonch va sehrli lahzalarga to'la bo'lsin.

Ushbu maxsus kuningni maroqli o'tkaz. Sen bugun va har doim dunyodagi eng go'zal narsalarga va quvonchga munosibsan.

Chin qalbimdan,
❤️`;


// --- 2. AUDIO HANDLER ---
const bgMusic = document.getElementById('bg-music');
const musicToggle = document.getElementById('music-toggle');
let isMuted = true;

// Slowly fade in audio to avoid sudden loudness
function fadeInAudio() {
  if (bgMusic.paused) {
    bgMusic.volume = 0;
    bgMusic.play().then(() => {
      let vol = 0;
      const fadeInterval = setInterval(() => {
        if (vol < 0.8) {
          vol += 0.05;
          bgMusic.volume = vol;
        } else {
          clearInterval(fadeInterval);
        }
      }, 100);
    }).catch(err => {
      console.log("Audio autoplay blocked, waiting for user click.", err);
    });
  }
}

function updateMusicUI() {
  if (bgMusic.paused) {
    musicToggle.classList.add('muted');
    musicToggle.querySelector('.music-icon').textContent = '🔇';
  } else {
    musicToggle.classList.remove('muted');
    musicToggle.querySelector('.music-icon').textContent = '🔊';
  }
}

function toggleMusic() {
  if (bgMusic.paused) {
    bgMusic.play();
    isMuted = false;
  } else {
    bgMusic.pause();
    isMuted = true;
  }
  updateMusicUI();
}

musicToggle.addEventListener('click', toggleMusic);


// --- 3. CANVAS PARTICLE SYSTEM (60FPS) ---
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
let stars = [];
let fireworks = [];
let activeEffects = {
  stars: true,
  dust: true,
  confetti: false,
  balloons: false,
  hearts: false,
  fireworks: false
};

// Set canvas to full screen
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initStars();
}
window.addEventListener('resize', resizeCanvas);

// Star Particle definition
class Star {
  constructor() {
    this.reset();
    this.y = Math.random() * canvas.height;
  }
  reset() {
    this.x = Math.random() * canvas.width;
    this.y = 0;
    this.size = Math.random() * 1.5;
    this.alpha = Math.random();
    this.speed = 0.05 + Math.random() * 0.05;
    this.twinkleSpeed = 0.01 + Math.random() * 0.02;
  }
  update() {
    this.alpha += this.twinkleSpeed;
    if (this.alpha > 1 || this.alpha < 0.1) {
      this.twinkleSpeed = -this.twinkleSpeed;
    }
    this.y += this.speed;
    if (this.y > canvas.height) {
      this.reset();
    }
  }
  draw() {
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(this.alpha)})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Sparkle/Dust Particle definition
class Particle {
  constructor(type, x, y) {
    this.type = type; // 'confetti', 'heart', 'balloon', 'dust'
    this.x = x || Math.random() * canvas.width;
    this.y = y || (type === 'balloon' || type === 'heart' ? canvas.height + 20 : Math.random() * canvas.height);
    this.size = type === 'balloon' ? 15 + Math.random() * 15 : 3 + Math.random() * 5;
    this.color = this.getRandomColor();
    this.speedX = type === 'confetti' ? Math.random() * 4 - 2 : Math.random() * 1 - 0.5;
    this.speedY = type === 'balloon' ? -(1 + Math.random() * 1.5) : type === 'heart' ? -(0.8 + Math.random() * 1.2) : type === 'confetti' ? 1 + Math.random() * 3 : -(0.2 + Math.random() * 0.4);
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = Math.random() * 0.05 - 0.025;
    this.alpha = 1;
    this.wobble = Math.random() * 100;
    this.wobbleSpeed = 0.02 + Math.random() * 0.03;
  }

  getRandomColor() {
    const colors = [
      '#ffd700', '#ff758c', '#ff7eb3', '#8e2de2', '#4a00e0', '#00f2fe', '#4facfe', '#00ff87'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.x += this.speedX + Math.sin(this.wobble) * 0.5;
    this.y += this.speedY;
    this.wobble += this.wobbleSpeed;
    this.rotation += this.rotationSpeed;

    if (this.type === 'confetti') {
      this.speedY += 0.05; // gravity
      if (this.y > canvas.height) this.alpha -= 0.02;
    }

    if (this.type === 'heart' || this.type === 'balloon') {
      if (this.y < -50) this.alpha = 0;
    }

    if (this.alpha <= 0) return false;
    return true;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;

    if (this.type === 'confetti') {
      // Draw rectangular confetti
      ctx.fillRect(-this.size, -this.size / 2, this.size * 2, this.size);
    } else if (this.type === 'heart') {
      // Draw Heart shape
      ctx.beginPath();
      ctx.moveTo(0, -this.size / 4);
      ctx.bezierCurveTo(this.size / 2, -this.size, this.size, -this.size / 2, 0, this.size);
      ctx.bezierCurveTo(-this.size, -this.size / 2, -this.size / 2, -this.size, 0, -this.size / 4);
      ctx.fill();
    } else if (this.type === 'balloon') {
      // Draw balloon
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 0.8, this.size, 0, 0, Math.PI * 2);
      ctx.fill();
      // Draw string
      ctx.beginPath();
      ctx.moveTo(0, this.size);
      ctx.quadraticCurveTo(5, this.size + 10, -5, this.size + 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.stroke();
    } else {
      // Dust particle
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.beginPath();
      ctx.arc(0, 0, this.size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

// Firework class for cake ceremony explosion
class Firework {
  constructor(x, y) {
    this.x = x || Math.random() * canvas.width;
    this.y = y || canvas.height;
    this.targetY = 100 + Math.random() * (canvas.height / 2 - 100);
    this.speed = 4 + Math.random() * 4;
    this.sparks = [];
    this.exploded = false;
    this.color = `hsl(${Math.random() * 360}, 100 %, 70 %)`;
  }

  update() {
    if (!this.exploded) {
      this.y -= this.speed;
      if (this.y <= this.targetY) {
        this.explode();
      }
    } else {
      this.sparks = this.sparks.filter(s => {
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.05; // gravity
        s.alpha -= 0.015;
        return s.alpha > 0;
      });
    }
    return !this.exploded || this.sparks.length > 0;
  }

  explode() {
    this.exploded = true;
    const count = 60 + Math.floor(Math.random() * 40);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 5;
      this.sparks.push({
        x: this.x,
        y: this.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        size: 1 + Math.random() * 2
      });
    }
  }

  draw() {
    if (!this.exploded) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      this.sparks.forEach(s => {
        ctx.fillStyle = this.color;
        ctx.globalAlpha = s.alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1; // restore
    }
  }
}

function initStars() {
  stars = [];
  const starCount = Math.floor((canvas.width * canvas.height) / 8000);
  for (let i = 0; i < starCount; i++) {
    stars.push(new Star());
  }
}

// Launch continuous confetti
function triggerConfettiBurst(count = 50, x = null, y = null) {
  for (let i = 0; i < count; i++) {
    particles.push(new Particle('confetti', x, y));
  }
}

// Launch rising hearts/balloons
function triggerHeartsAndBalloons(count = 20) {
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(Math.random() > 0.4 ? 'heart' : 'balloon'));
  }
}

function triggerFirework() {
  fireworks.push(new Firework());
}

// Unified Canvas Loop
function updateCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (activeEffects.stars) {
    stars.forEach(star => {
      star.update();
      star.draw();
    });
  }

  // Update & Draw general particles
  particles = particles.filter(p => {
    const alive = p.update();
    if (alive) p.draw();
    return alive;
  });

  // Update & Draw fireworks
  fireworks = fireworks.filter(f => {
    const active = f.update();
    f.draw();
    return active;
  });

  // Add slow floating dust particles if active
  if (activeEffects.dust && Math.random() < 0.1 && particles.filter(p => p.type === 'dust').length < 30) {
    particles.push(new Particle('dust'));
  }

  // Continuous floating hearts for final surprise
  if (activeEffects.hearts && Math.random() < 0.08) {
    particles.push(new Particle('heart'));
  }

  // Launch fireworks continuously if active
  if (activeEffects.fireworks && Math.random() < 0.03) {
    triggerFirework();
  }

  requestAnimationFrame(updateCanvas);
}

// Initialize stars & background loops
resizeCanvas();
updateCanvas();


// --- 4. PRESENTATION STAGE ROUTER ---
const sections = document.querySelectorAll('.section');
const experience = document.getElementById('experience');

function showSection(sectionId) {
  sections.forEach(sec => {
    sec.classList.remove('active');
  });

  const nextSec = document.getElementById(sectionId);
  if (nextSec) {
    nextSec.classList.add('active');

    // Trigger section-specific callbacks
    onSectionActivate(sectionId);
  }
}

function onSectionActivate(sectionId) {
  // Adjust canvas effects depending on presentation stages
  if (sectionId === 'section-intro') {
    activeEffects.confetti = false;
    activeEffects.fireworks = false;
  }

  if (sectionId === 'section-gallery') {
    // Gallery startup triggers
  }

  if (sectionId === 'section-letter') {
    // Letter startup triggers
  }

  if (sectionId === 'section-cake') {
    initCakeCandles();
  }

  if (sectionId === 'section-final') {
    activeEffects.hearts = true;
    activeEffects.fireworks = true;
    initFinalSurprise();
  }
}


// --- 5. STAGE 1: LOADING SCREEN ANIMATION ---
const progressBar = document.getElementById('progress-bar');
const loaderPct = document.getElementById('loader-pct');
const loader = document.getElementById('loader');

let loadPctValue = 0;
const dashArray = 283; // matches circle circumference (2 * PI * 45)

function runLoadingScreen() {
  const duration = 3000; // 3 seconds load time
  const startTime = performance.now();

  function animate(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    loadPctValue = Math.floor(progress * 100);
    loaderPct.textContent = `${loadPctValue}% `;

    // Map offset: from 283 (0% loaded) to 0 (100% loaded)
    const offset = dashArray - (progress * dashArray);
    progressBar.style.strokeDashoffset = offset;

    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Show Boshlash button when 100%
      const enterBtn = document.getElementById('enter-btn');
      if (enterBtn) {
        enterBtn.classList.remove('hidden-element');
        enterBtn.classList.add('visible-element');

        enterBtn.addEventListener('click', () => {
          // Play audio
          fadeInAudio();
          isMuted = false;
          updateMusicUI();

          loader.classList.add('hidden');
          experience.classList.remove('hidden');

          // Show intro sequence
          setTimeout(runIntroSection, 500);
        });
      }
    }
  }

  requestAnimationFrame(animate);
}

window.addEventListener('load', () => {
  initGallery();
  initCakeCandles();

  // Start loading screen
  runLoadingScreen();
  // Set initial UI state for music
  updateMusicUI();
});

// --- 6. STAGE 2: INTRO SECTION TYPING ANIMATION ---
const introText1 = document.getElementById('intro-text-1');
const introText2 = document.getElementById('intro-text-2');
const giftBtnContainer = document.getElementById('gift-button-container');
const openGiftBtn = document.getElementById('open-gift-btn');

function typeSentence(element, text, speed = 80) {
  return new Promise((resolve) => {
    let index = 0;
    element.textContent = '';
    element.classList.add('typing-cursor');

    function type() {
      if (index < text.length) {
        element.textContent += text.charAt(index);
        index++;
        setTimeout(type, speed);
      } else {
        element.classList.remove('typing-cursor');
        resolve();
      }
    }
    type();
  });
}

async function runIntroSection() {
  // First sentence
  await typeSentence(introText1, "Bugun shunchaki oddiy kun emas...");

  // Pause
  await new Promise(r => setTimeout(r, 1200));

  // Fade first sentence slightly and type second sentence
  introText1.style.color = 'var(--color-secondary)';
  introText2.classList.remove('hidden-text');
  introText2.classList.add('visible');

  await typeSentence(introText2, `Bugun men uchun juda qadrli insonning tug'ilgan kuni.`);

  // Pause before showing gift button
  await new Promise(r => setTimeout(r, 1000));

  // Reveal glowing Gift Button
  giftBtnContainer.classList.remove('hidden-element');
  giftBtnContainer.classList.add('visible-element');
}

openGiftBtn.addEventListener('click', () => {
  // Try to play music when user clicks button
  fadeInAudio();
  isMuted = false;

  // Transition to next stage: Gift Box
  showSection('section-gift');
});


// --- 7. STAGE 3: INTERACTIVE 3D GIFT BOX ---
const interactiveGift = document.getElementById('interactive-gift');

interactiveGift.addEventListener('click', () => {
  if (interactiveGift.classList.contains('open')) return;

  // 1. Box starts shaking
  interactiveGift.classList.add('shake');

  // 2. Explode confetti bursts, hearts, balloons during shake
  setTimeout(() => {
    triggerConfettiBurst(80, window.innerWidth / 2, window.innerHeight / 2 - 50);
    triggerHeartsAndBalloons(15);
  }, 300);

  // 3. Open box and zoom camera
  setTimeout(() => {
    interactiveGift.classList.remove('shake');
    interactiveGift.classList.add('open');

    // Massive explosion
    triggerConfettiBurst(150, window.innerWidth / 2, window.innerHeight / 2 - 100);
    triggerHeartsAndBalloons(35);
  }, 1000);

  // 4. Zoom slide transition to Gallery
  setTimeout(() => {
    showSection('section-gallery');
    initGallery();
  }, 2800);
});


// --- 8. STAGE 4: PHOTO GALLERY CAROUSEL ---
const galleryTrack = document.getElementById('gallery-track');
const prevSlideBtn = document.getElementById('prev-slide');
const nextSlideBtn = document.getElementById('next-slide');
const galleryCounter = document.getElementById('gallery-counter');
const galleryDots = document.getElementById('gallery-dots');
const galleryContinueBtn = document.getElementById('gallery-continue-btn');

let currentSlide = 0;
let slideInterval = null;

const captions = [
  { title: "Chiroyli ko`zlar", desc: "Bu ko`zlaringda cho`kib ketish hech gap emas." },
  { title: "Bu qarashlar ", desc: "Bu qarashlar inson etiborini o'g'irlaydi." },
  { title: "ZAPAL", desc: "Bu rasmga ham 1 yil bo`libti." },
  { title: "Bu go`zallik", desc: "Bunday latofat kamdan kam uchraydi." },
  { title: "Samimiy chehralar", desc: "Bu rasmimg menga juda yoqadi." }
];

function initGallery() {
  galleryTrack.innerHTML = '';
  galleryDots.innerHTML = '';

  // Generate cards
  photos.forEach((photoSrc, idx) => {
    const card = document.createElement('div');
    card.className = `photo-card`;
    card.setAttribute('data-index', idx);

    const cap = captions[idx % captions.length];

    card.innerHTML = `
      <img src="${photoSrc}" alt="Birthday photo ${idx + 1}">
      <div class="photo-card-overlay">
        <h3 class="photo-card-title">${cap.title}</h3>
        <p class="photo-card-desc">${cap.desc}</p>
      </div>
    `;

    galleryTrack.appendChild(card);

    // Generate indicator dot
    const dot = document.createElement('div');
    dot.className = `dot ${idx === 0 ? 'active' : ''}`;
    dot.addEventListener('click', () => goToSlide(idx));
    galleryDots.appendChild(dot);
  });

  updateGalleryState();
  startSlideTimer();
  setupSwipeGestures();
}

function updateGalleryState() {
  const cards = document.querySelectorAll('.photo-card');
  const dots = document.querySelectorAll('.dot');

  cards.forEach((card, idx) => {
    const diff = idx - currentSlide;
    const absDiff = Math.abs(diff);

    // Apply Coverflow 3D Transformation matrix
    let offset = diff * (window.innerWidth < 768 ? 90 : 140);
    let scale = 1 - absDiff * 0.15;
    let rotateY = diff * -25;
    let translateZ = absDiff * -150;
    let opacity = 1 - absDiff * 0.45;
    let zIndex = 100 - absDiff;

    if (absDiff > 2) {
      opacity = 0;
    }

    card.style.transform = `translateX(${offset}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
    card.style.opacity = opacity;
    card.style.zIndex = zIndex;
    card.style.pointerEvents = idx === currentSlide ? 'auto' : 'none';
  });

  // Update dots
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentSlide);
  });

  // Update Counter
  galleryCounter.textContent = `${currentSlide + 1} / ${photos.length}`;
}

function goToSlide(index) {
  currentSlide = (index + photos.length) % photos.length;
  updateGalleryState();
  startSlideTimer(); // Reset auto timer
}

function nextSlide() {
  goToSlide(currentSlide + 1);
}

function prevSlide() {
  goToSlide(currentSlide - 1);
}

prevSlideBtn.addEventListener('click', prevSlide);
nextSlideBtn.addEventListener('click', nextSlide);

function startSlideTimer() {
  clearInterval(slideInterval);
  slideInterval = setInterval(nextSlide, 5000);
}

// Mobile Touch Swipe Handling
let touchStartX = 0;
let touchEndX = 0;

function setupSwipeGestures() {
  galleryTrack.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    clearInterval(slideInterval); // pause on interaction
  }, { passive: true });

  galleryTrack.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
    startSlideTimer(); // resume
  }, { passive: true });
}

function handleSwipe() {
  const threshold = 50;
  if (touchStartX - touchEndX > threshold) {
    nextSlide(); // Swiped left -> next
  } else if (touchEndX - touchStartX > threshold) {
    prevSlide(); // Swiped right -> prev
  }
}

galleryContinueBtn.addEventListener('click', () => {
  clearInterval(slideInterval);
  showSection('section-letter');
});


// --- 9. STAGE 5: ELEGANT ENVELOPE & LETTER ---
const interactiveEnvelope = document.getElementById('interactive-envelope');
const envelopeWrapper = document.getElementById('envelope-wrapper');
const letterTextBody = document.getElementById('letter-text-body');
const letterContinueBtn = document.getElementById('letter-continue-btn');
const envelopeHint = document.getElementById('envelope-hint');

let isLetterWritingStarted = false;

interactiveEnvelope.addEventListener('click', (e) => {
  e.stopPropagation();

  if (interactiveEnvelope.classList.contains('expanded')) return;

  if (!interactiveEnvelope.classList.contains('open')) {
    // 1. Open Flap
    interactiveEnvelope.classList.add('open');
    envelopeHint.style.opacity = '0';

    // 2. Paper slides up, then envelope expands full-screen
    setTimeout(() => {
      interactiveEnvelope.classList.add('expanded');

      // 3. Start typing letter text
      setTimeout(startTypingLetter, 1200);
    }, 1000);
  }
});

async function startTypingLetter() {
  if (isLetterWritingStarted) return;
  isLetterWritingStarted = true;

  letterTextBody.textContent = '';

  // Custom slow type for emotional impact
  await typeSentence(letterTextBody, letterText, 45);

  // Reveal letter proceed button
  letterContinueBtn.classList.remove('hidden-element');
  letterContinueBtn.classList.add('visible-element');
}

letterContinueBtn.addEventListener('click', () => {
  showSection('section-cake');
});


// --- 10. STAGE 6: BIRTHDAY CAKE & CANDLE INTERACTION ---
const candlesContainer = document.getElementById('candles-container');
const cakeHint = document.getElementById('cake-hint');

let totalCandles = 5; // One for each of the 5 photo uploads
let blownCandlesCount = 0;

// Synthesize a wind blow sound using Web Audio API (No files required!)
function playBlowSound() {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = audioCtx.sampleRate * 0.4; // 0.4 seconds duration
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);

    // White noise creation
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    // Filter to make noise sound like wind
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, audioCtx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.4);

    // Gain node for smooth volume decay
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    noise.start();
  } catch (e) {
    console.warn('Web Audio synthesis blocked or unsupported:', e);
  }
}

function initCakeCandles() {
  candlesContainer.innerHTML = '';
  blownCandlesCount = 0;
  cakeHint.textContent = "Click each candle flame to blow it out";

  for (let i = 0; i < totalCandles; i++) {
    const candle = document.createElement('div');
    candle.className = 'candle';

    const wick = document.createElement('div');
    wick.className = 'candle-wick';

    const flame = document.createElement('div');
    flame.className = 'flame';

    const smoke = document.createElement('div');
    smoke.className = 'smoke';

    candle.appendChild(wick);
    candle.appendChild(flame);
    candle.appendChild(smoke);

    // Blow flame event
    flame.addEventListener('click', (e) => {
      e.stopPropagation();
      if (flame.classList.contains('out')) return;

      playBlowSound();
      flame.classList.add('out');
      smoke.classList.add('active');
      blownCandlesCount++;

      // Trigger sparkles at candle point
      const rect = flame.getBoundingClientRect();
      triggerConfettiBurst(20, rect.left + rect.width / 2, rect.top + rect.height / 2);

      checkAllCandlesBlown();
    });

    candlesContainer.appendChild(candle);
  }
}

function checkAllCandlesBlown() {
  if (blownCandlesCount === totalCandles) {
    cakeHint.textContent = "Make a wish! ✨";

    // Huge explosion celebration
    setTimeout(() => {
      // Fireworks & massive confetti active
      activeEffects.fireworks = true;
      activeEffects.confetti = true;

      triggerConfettiBurst(150, window.innerWidth / 2, window.innerHeight / 2);
      triggerHeartsAndBalloons(30);

      for (let f = 0; f < 5; f++) {
        setTimeout(triggerFirework, f * 300);
      }
    }, 800);

    // Transition to Final surprise
    setTimeout(() => {
      showSection('section-final');
    }, 3500);
  }
}


// --- 11. STAGE 7: FINAL MAGIC HEART SURPRISE ---
const heartContainer = document.getElementById('heart-container');
const greetingWrapper = document.getElementById('greeting-wrapper');
const finalNameField = document.getElementById('final-birthday-name');
const restartBtn = document.getElementById('restart-btn');

let polaroidCards = [];

function initFinalSurprise() {
  heartContainer.innerHTML = '';
  polaroidCards = [];
  greetingWrapper.classList.remove('visible-element');
  greetingWrapper.classList.add('hidden-element');

  finalNameField.innerHTML = `Tug'ilgan kuning bilan<br><span class="text-gradient-accent">${birthdayName}</span>`;

  // Create Polaroid Cards
  photos.forEach((photoSrc, idx) => {
    const card = document.createElement('div');
    card.className = 'polaroid-card';

    // Random placement parameters
    const startX = Math.random() * (window.innerWidth - 200) + 50;
    const startY = Math.random() * (window.innerHeight - 250) + 50;
    const startRot = Math.random() * 40 - 20;

    card.style.left = `${startX}px`;
    card.style.top = `${startY}px`;
    card.style.transform = `rotate(${startRot}deg) scale(0.1)`;
    card.style.opacity = '0';

    const cap = captions[idx % captions.length];
    card.innerHTML = `
      <img src="${photoSrc}" alt="Polaroid ${idx + 1}">
      <span class="caption">${cap.title}</span>
    `;

    heartContainer.appendChild(card);
    polaroidCards.push({
      element: card,
      x: startX,
      y: startY,
      rot: startRot
    });
  });

  // 1. Explode them onto the screen floating randomly
  setTimeout(() => {
    polaroidCards.forEach(c => {
      c.element.style.opacity = '1';
      c.element.style.transform = `rotate(${c.rot}deg) scale(1)`;
    });

    // Start slow floating random movement
    requestAnimationFrame(floatPolaroids);
  }, 100);

  // 2. Snap them into the shape of a heart after 3.5 seconds
  setTimeout(arrangeIntoHeart, 3500);
}

let floatTime = 0;
function floatPolaroids() {
  if (greetingWrapper.classList.contains('visible-element')) return; // Stop random floating after heart arranges

  floatTime += 0.005;
  polaroidCards.forEach((c, idx) => {
    const dx = Math.sin(floatTime + idx) * 0.4;
    const dy = Math.cos(floatTime * 0.8 + idx) * 0.4;
    c.x += dx;
    c.y += dy;
    c.element.style.left = `${c.x}px`;
    c.element.style.top = `${c.y}px`;
  });

  requestAnimationFrame(floatPolaroids);
}

function arrangeIntoHeart() {
  const isMobile = window.innerWidth < 768;
  const numCards = polaroidCards.length;

  // Heart parameters
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2 - (isMobile ? 30 : 60);
  const scale = isMobile ? 8 : 15; // Coordinate scale multiplier

  polaroidCards.forEach((c, idx) => {
    // Distribute parameter t from 0 to 2*PI
    const t = (idx / numCards) * Math.PI * 2;

    // Mathematical heart formula
    // x = 16 * sin(t)^3
    // y = 13 * cos(t) - 5 * cos(2t) - 2 * cos(3t) - cos(4t)
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

    // Apply scale and center
    const targetX = centerX + hx * scale - (isMobile ? 50 : 75); // centering card offsets
    const targetY = centerY - hy * scale - (isMobile ? 65 : 95);

    // Calculate rotation angle matching heart outline tangents
    const cardRot = Math.sin(t) * 15;

    c.element.style.left = `${targetX}px`;
    c.element.style.top = `${targetY}px`;
    c.element.style.transform = `rotate(${cardRot}deg) scale(${isMobile ? 0.95 : 1})`;
    c.element.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.5)';
  });

  // 3. Fade in central Happy Birthday text
  setTimeout(() => {
    greetingWrapper.classList.remove('hidden-element');
    greetingWrapper.classList.add('visible-element');

    // Continuous celebratory bursts
    triggerConfettiBurst(50, window.innerWidth / 2, window.innerHeight / 2);
  }, 1000);
}

// Restart presentation
restartBtn.addEventListener('click', () => {
  // Reset all states
  isLetterWritingStarted = false;
  activeEffects.fireworks = false;
  activeEffects.confetti = false;
  activeEffects.hearts = false;

  const envelope = document.getElementById('interactive-envelope');
  envelope.className = 'envelope';
  document.getElementById('letter-continue-btn').className = 'glow-btn small-btn hidden-element';
  document.getElementById('letter-text-body').textContent = '';
  envelopeHint.style.opacity = '1';

  showSection('section-intro');
});
