
import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#orb-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.z = 7.2;

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const group = new THREE.Group();
scene.add(group);

const core = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.45, 5),
  new THREE.MeshPhysicalMaterial({
    color: 0x14221e,
    roughness: 0.32,
    metalness: 0.45,
    clearcoat: 0.8,
    clearcoatRoughness: 0.22,
    emissive: 0x07150f,
    emissiveIntensity: 0.7
  })
);
group.add(core);

const wire = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.92, 2),
  new THREE.MeshBasicMaterial({
    color: 0x77998a,
    wireframe: true,
    transparent: true,
    opacity: 0.14
  })
);
group.add(wire);

const rings = [];
for (let i = 0; i < 3; i++) {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.02 + i * 0.08, 0.009, 8, 180),
    new THREE.MeshBasicMaterial({
      color: 0x80cba4,
      transparent: true,
      opacity: 0.19
    })
  );
  ring.rotation.set(0.7 + i * 0.65, 0.25 + i * 0.8, i * 0.7);
  group.add(ring);
  rings.push(ring);
}

const eyes = [];
const eyeMat = new THREE.MeshBasicMaterial({ color: 0xc9f3dc });

for (const x of [-0.52, 0.52]) {
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 20, 14),
    eyeMat
  );
  eye.scale.set(1.9, 0.22, 0.5);
  eye.position.set(x, 0.05, 1.39);
  group.add(eye);
  eyes.push(eye);
}

const mouth = new THREE.Mesh(
  new THREE.TorusGeometry(0.13, 0.018, 8, 40, Math.PI),
  new THREE.MeshBasicMaterial({ color: 0x9ccdb2 })
);
mouth.position.set(0, -0.48, 1.4);
mouth.rotation.z = Math.PI;
group.add(mouth);

const starPositions = [];
for (let i = 0; i < 220; i++) {
  starPositions.push(
    (Math.random() - 0.5) * 11,
    (Math.random() - 0.5) * 9,
    (Math.random() - 0.5) * 5 - 1
  );
}

const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute(
  'position',
  new THREE.Float32BufferAttribute(starPositions, 3)
);

const stars = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({
    color: 0x8ce6b5,
    size: 0.018,
    transparent: true,
    opacity: 0.65
  })
);
scene.add(stars);

let speaking = false;
let listening = false;
let soundOn = true;

function resize() {
  const rect = canvas.getBoundingClientRect();
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / Math.max(rect.height, 1);
  camera.updateProjectionMatrix();
}

new ResizeObserver(resize).observe(canvas);
resize();

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  group.rotation.y = Math.sin(t * 0.22) * 0.16;
  group.rotation.x = Math.sin(t * 0.18) * 0.08;

  core.scale.setScalar(
    1 + Math.sin(t * 1.3) * (speaking ? 0.025 : 0.009)
  );

  wire.rotation.y = -t * 0.055;
  wire.rotation.x = t * 0.025;

  rings.forEach((ring, i) => {
    ring.rotation.z += 0.0015 * (i + 1);
  });

  eyes.forEach(eye => {
    eye.scale.y = speaking
      ? 0.22 + Math.abs(Math.sin(t * 13)) * 0.12
      : 0.22;
  });

  mouth.scale.y = speaking
    ? 1 + Math.abs(Math.sin(t * 14)) * 0.65
    : 1;

  stars.rotation.y = t * 0.008;
  renderer.render(scene, camera);
}

animate();

const form = document.querySelector('#chat-form');
const input = document.querySelector('#prompt');
const messages = document.querySelector('#messages');
const state = document.querySelector('#orb-state');
const mic = document.querySelector('#mic-btn');
const soundToggle = document.querySelector('#sound-toggle');
const attach = document.querySelector('#attach-btn');

function setState(value) {
  if (state) state.textContent = value;

  document.querySelector('#orb-wrap')
    ?.classList.toggle('is-active', value !== 'ASKARA SIAP');
}

function addMessage(role, text) {
  const element = document.createElement('div');
  element.className = `message ${role}`;
  element.textContent = text;
  messages.appendChild(element);
  messages.scrollTop = messages.scrollHeight;
  return element;
}

function speak(text) {
  if (!soundOn || !('speechSynthesis' in window)) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'id-ID';
  utterance.rate = 1.02;
  utterance.pitch = 1;

  utterance.onstart = () => {
    speaking = true;
    setState('ASKARA BERBICARA');
  };

  utterance.onend = () => {
    speaking = false;
    setState('ASKARA SIAP');
  };

  window.speechSynthesis.speak(utterance);
}

async function sendMessage(text) {
  const clean = text.trim();
  if (!clean) return;

  addMessage('user', clean);
  input.value = '';
  setState('SEDANG BERPIKIR');

  const waiting = addMessage('assistant', 'Askara sedang berpikir...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ message: clean })
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage =
        typeof data.error === 'string'
          ? data.error
          : JSON.stringify(data.error || data);

      throw new Error(errorMessage);
    }

    waiting.textContent = data.reply || 'Belum ada jawaban dari AI.';
    setState('ASKARA SIAP');
    speak(waiting.textContent);

  } catch (error) {
    waiting.textContent =
      `Terjadi kesalahan: ${error.message}\n\n` +
      'Periksa konfigurasi API dan coba lagi.';

    setState('PERIKSA KONEKSI');
    console.error('Askara API error:', error);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  sendMessage(input.value);
});

document.querySelectorAll('.suggestion').forEach(button => {
  button.addEventListener('click', () => {
    sendMessage(button.dataset.prompt);
  });
});

soundToggle.addEventListener('click', () => {
  soundOn = !soundOn;
  soundToggle.style.opacity = soundOn ? '1' : '.4';

  if (!soundOn) window.speechSynthesis?.cancel();
});

attach.addEventListener('click', () => {
  addMessage(
    'assistant',
    'Fitur lampiran belum diaktifkan pada versi ini.'
  );
});

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

let recognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'id-ID';
  recognition.interimResults = true;

  recognition.onstart = () => {
    listening = true;
    mic.classList.add('active');
    setState('MENDENGARKAN');
  };

  recognition.onresult = event => {
    let text = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
      text += event.results[i][0].transcript;
    }

    input.value = text;

    if (event.results[event.results.length - 1].isFinal) {
      listening = false;
      mic.classList.remove('active');
      setState('ASKARA SIAP');
      sendMessage(text);
    }
  };

  recognition.onerror = () => {
    listening = false;
    mic.classList.remove('active');
    setState('ASKARA SIAP');
  };

  recognition.onend = () => {
    listening = false;
    mic.classList.remove('active');

    if (state.textContent === 'MENDENGARKAN') {
      setState('ASKARA SIAP');
    }
  };

  mic.addEventListener('click', () => {
    try {
      if (listening) recognition.stop();
      else recognition.start();
    } catch (error) {
      console.error(error);
    }
  });

} else {
  mic.addEventListener('click', () => {
    addMessage(
      'assistant',
      'Browser ini belum mendukung pengenalan suara. Coba Chrome dan izinkan akses mikrofon.'
    );
  });
  }
    
