// لعبة الديناصور 3D - Chrome Dino 3D
// تستخدم Three.js مع نفس ميكانيكا وسرعة وعقبات لعبة الديناصور الأصلية

const container = document.getElementById('game-container');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const currentScoreEl = document.getElementById('current-score');
const highScoreEl = document.getElementById('high-score');
const finalScoreVal = document.getElementById('final-score-val');
const bestScoreVal = document.getElementById('best-score-val');
const modeBadge = document.getElementById('mode-badge');

// إعدادات الصوت البسيطة (بدون ملفات خارجية باستخدام Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playBeep(freq, duration, type = 'square') {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

// إعداد المشهد (Scene) والكاميرا والإضاءة
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf7f7f7);
scene.fog = new THREE.Fog(0xf7f7f7, 25, 70);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(-4, 5.5, 13);
camera.lookAt(3, 1.5, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// الإضاءة
const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.7);
dirLight.position.set(10, 20, 12);
dirLight.castShadow = true;
dirLight.shadow.camera.left = -20;
dirLight.shadow.camera.right = 20;
dirLight.shadow.camera.top = 20;
dirLight.shadow.camera.bottom = -20;
scene.add(dirLight);

// خامات الألوان الكلاسيكية
const dinoMat = new THREE.MeshStandardMaterial({ color: 0x535353, roughness: 0.7 });
const groundMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.9 });
const cactusMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, roughness: 0.8 });
const birdMat = new THREE.MeshStandardMaterial({ color: 0x535353, roughness: 0.6 });
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });

// بناء الأرضية الصحراوية
const groundGeo = new THREE.BoxGeometry(120, 1, 14);
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.position.set(10, -0.5, 0);
ground.receiveShadow = true;
scene.add(ground);

// خطوط وحصى الأرض لإعطاء إحساس بالسرعة
const pebbles = [];
const pebbleGeo = new THREE.BoxGeometry(0.6, 0.12, 0.25);
for (let i = 0; i < 35; i++) {
    const p = new THREE.Mesh(pebbleGeo, dinoMat);
    p.position.set(Math.random() * 70 - 15, 0.05, (Math.random() - 0.5) * 10);
    scene.add(p);
    pebbles.push(p);
}

// السحب في الخلفية
const clouds = [];
function createCloud(x, y, z) {
    const group = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8, 1.2), cloudMat);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.6, 1.0), cloudMat);
    b2.position.set(0.3, 0.55, 0);
    group.add(b1, b2);
    group.position.set(x, y, z);
    scene.add(group);
    clouds.push(group);
}
for (let i = 0; i < 6; i++) {
    createCloud(Math.random() * 60 - 10, 6 + Math.random() * 4, -8 - Math.random() * 10);
}

// بناء الديناصور (3D Voxel Style)
const dino = new THREE.Group();

const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.9), dinoMat);
body.position.set(0, 1.4, 0);
body.castShadow = true;
dino.add(body);

const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.85), dinoMat);
head.position.set(0.55, 2.35, 0);
head.castShadow = true;
dino.add(head);

const snout = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.75), dinoMat);
snout.position.set(1.2, 2.25, 0);
snout.castShadow = true;
dino.add(snout);

const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.1), eyeMat);
eyeL.position.set(0.85, 2.5, 0.42);
const eyeR = eyeL.clone();
eyeR.position.z = -0.42;
dino.add(eyeL, eyeR);

const tail = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 0.55), dinoMat);
tail.position.set(-0.95, 1.35, 0);
tail.rotation.z = -0.25;
tail.castShadow = true;
dino.add(tail);

const arm = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.2), dinoMat);
arm.position.set(0.7, 1.6, 0.45);
dino.add(arm);

const legGeo = new THREE.BoxGeometry(0.35, 0.8, 0.3);
const legL = new THREE.Mesh(legGeo, dinoMat);
legL.position.set(-0.2, 0.4, 0.25);
legL.castShadow = true;
const legR = new THREE.Mesh(legGeo, dinoMat);
legR.position.set(0.2, 0.4, -0.25);
legR.castShadow = true;
dino.add(legL, legR);

dino.position.set(0, 0, 0);
scene.add(dino);

// متغيرات حالة اللعبة (بنفس منطق وسرعة لعبة كروم)
let isPlaying = false;
let isGameOver = false;
let speed = 16;          // السرعة الابتدائية
const maxSpeed = 36;     // أقصى سرعة
const gravity = -48;     // الجاذبية للقفز السريع والواقعي
const jumpForce = 18.5;  // قوة القفزة

let dinoY = 0;
let velocityY = 0;
let isJumping = false;
let isDucking = false;
let score = 0;
let highScore = parseInt(localStorage.getItem('dino3d_highscore') || '0', 10);
let isNight = false;
let obstacleTimer = 1.6;
let animTime = 0;

highScoreEl.textContent = String(highScore).padStart(5, '0');

let obstacles = [];

// إنشاء عقبة صبار (صغير أو كبير أو مزدوج)
function spawnCactus() {
    const type = Math.random();
    const group = new THREE.Group();
    const count = type > 0.7 ? 2 : 1;
    const height = type > 0.4 ? 2.1 : 1.4;

    for (let i = 0; i < count; i++) {
        const stem = new THREE.Mesh(new THREE.BoxGeometry(0.55, height, 0.55), cactusMat);
        stem.position.set(i * 0.9, height / 2, 0);
        stem.castShadow = true;
        group.add(stem);

        const branch1 = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.25), cactusMat);
        branch1.position.set(i * 0.9 + 0.35, height * 0.6, 0);
        group.add(branch1);

        const branch2 = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.55, 0.25), cactusMat);
        branch2.position.set(i * 0.9 + 0.45, height * 0.8, 0);
        group.add(branch2);
    }

    group.position.set(35, 0, 0);
    group.userData = { type: 'cactus' };
    scene.add(group);
    obstacles.push(group);
}

// إنشاء طائر (Pterodactyl)
function spawnBird() {
    const group = new THREE.Group();
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.5), birdMat);
    bBody.castShadow = true;
    group.add(bBody);

    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.2), birdMat);
    beak.position.set(-0.9, 0.05, 0);
    group.add(beak);

    const wingGeo = new THREE.BoxGeometry(0.5, 0.12, 1.3);
    const wingL = new THREE.Mesh(wingGeo, birdMat);
    wingL.position.set(0, 0.2, 0.75);
    const wingR = new THREE.Mesh(wingGeo, birdMat);
    wingR.position.set(0, 0.2, -0.75);
    group.add(wingL, wingR);

    // ارتفاع الطائر: إما منخفض (تحتاج للقفز) أو متوسط (تحتاج للانحناء)
    const heights = [1.0, 2.1, 3.2];
    const h = heights[Math.floor(Math.random() * heights.length)];
    group.position.set(35, h, 0);
    group.userData = { type: 'bird', wingL, wingR };
    scene.add(group);
    obstacles.push(group);
}

// تبديل الليل والنهار تلقائياً كل 700 نقطة مثل اللعبة الأصلية
function toggleNightMode(night) {
    isNight = night;
    if (night) {
        scene.background = new THREE.Color(0x1e1e2e);
        scene.fog.color = new THREE.Color(0x1e1e2e);
        groundMat.color.setHex(0x282a36);
        dinoMat.color.setHex(0xe2e8f0);
        cactusMat.color.setHex(0x94a3b8);
        birdMat.color.setHex(0xe2e8f0);
        cloudMat.color.setHex(0x44475a);
        ambientLight.intensity = 0.45;
        dirLight.intensity = 0.4;
        document.body.classList.add('night-mode');
        modeBadge.textContent = '🌙 ليل';
    } else {
        scene.background = new THREE.Color(0xf7f7f7);
        scene.fog.color = new THREE.Color(0xf7f7f7);
        groundMat.color.setHex(0xe8e8e8);
        dinoMat.color.setHex(0x535353);
        cactusMat.color.setHex(0x4a5568);
        birdMat.color.setHex(0x535353);
        cloudMat.color.setHex(0xffffff);
        ambientLight.intensity = 0.75;
        dirLight.intensity = 0.7;
        document.body.classList.remove('night-mode');
        modeBadge.textContent = '☀️ نهار';
    }
}

// التحكم (كيبورد + لمس للموبايل)
function jump() {
    if (!isPlaying || isGameOver) return;
    if (!isJumping) {
        velocityY = jumpForce;
        isJumping = true;
        playBeep(420, 0.08, 'sine');
    }
}

function setDuck(state) {
    if (!isPlaying || isGameOver) return;
    isDucking = state;
    if (state) {
        dino.scale.set(1.15, 0.58, 1);
        if (isJumping) velocityY = Math.min(velocityY, -24); // نزول سريع
    } else {
        dino.scale.set(1, 1, 1);
    }
}

window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!isPlaying && !isGameOver) {
            startGame();
        } else if (isGameOver) {
            startGame();
        } else {
            jump();
        }
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        setDuck(true);
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        setDuck(false);
    }
});

// دعم اللمس للشاشات
window.addEventListener('touchstart', () => {
    if (isPlaying && !isGameOver) jump();
});

function startGame() {
    // مسح العقبات القديمة
    obstacles.forEach(o => scene.remove(o));
    obstacles = [];

    isPlaying = true;
    isGameOver = false;
    score = 0;
    speed = 16;
    dinoY = 0;
    velocityY = 0;
    isJumping = false;
    isDucking = false;
    dino.scale.set(1, 1, 1);
    dino.position.y = 0;
    obstacleTimer = 1.4;
    toggleNightMode(false);

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    playBeep(520, 0.08, 'triangle');
}

function endGame() {
    isGameOver = true;
    isPlaying = false;
    playBeep(180, 0.25, 'sawtooth');

    const finalInt = Math.floor(score);
    if (finalInt > highScore) {
        highScore = finalInt;
        localStorage.setItem('dino3d_highscore', String(highScore));
        highScoreEl.textContent = String(highScore).padStart(5, '0');
    }

    finalScoreVal.textContent = finalInt;
    bestScoreVal.textContent = highScore;
    gameOverScreen.classList.remove('hidden');
}

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// تحديث حجم الشاشة
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// حلقة اللعبة الرئيسية (Game Loop)
let lastTime = performance.now();
function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (isPlaying && !isGameOver) {
        animTime += dt * (speed * 0.65);

        // زيادة النقاط والسرعة تدريجياً
        const prevHundred = Math.floor(score / 100);
        score += speed * dt * 0.65;
        const currHundred = Math.floor(score / 100);

        if (currHundred > prevHundred && currHundred > 0) {
            playBeep(660, 0.1, 'square');
            if (currHundred % 7 === 0) {
                toggleNightMode(!isNight);
            }
        }

        currentScoreEl.textContent = String(Math.floor(score)).padStart(5, '0');
        speed = Math.min(maxSpeed, speed + dt * 0.45);

        // فيزياء القفز
        if (isJumping) {
            velocityY += gravity * dt;
            dinoY += velocityY * dt;
            if (dinoY <= 0) {
                dinoY = 0;
                velocityY = 0;
                isJumping = false;
            }
            dino.position.y = dinoY;
        } else {
            // حركة أرجل الديناصور أثناء الجري
            legL.rotation.z = Math.sin(animTime * 2) * 0.6;
            legR.rotation.z = -Math.sin(animTime * 2) * 0.6;
        }

        // تحريك الحصى والسحب لإحساس السرعة
        pebbles.forEach(p => {
            p.position.x -= speed * dt;
            if (p.position.x < -18) {
                p.position.x = 45 + Math.random() * 15;
                p.position.z = (Math.random() - 0.5) * 10;
            }
        });

        clouds.forEach(c => {
            c.position.x -= (speed * 0.15) * dt;
            if (c.position.x < -20) {
                c.position.x = 45 + Math.random() * 15;
            }
        });

        // توليد العقبات
        obstacleTimer -= dt;
        if (obstacleTimer <= 0) {
            if (score > 180 && Math.random() > 0.68) {
                spawnBird();
            } else {
                spawnCactus();
            }
            obstacleTimer = Math.max(0.75, (1.8 - (speed - 16) * 0.04) + Math.random() * 0.6);
        }

        // صندوق التصادم (Hitbox) للديناصور
        const dinoBox = new THREE.Box3().setFromObject(dino);
        dinoBox.expandByScalar(-0.22); // سماحية بسيطة حتى يكون اللعب عادلاً وممتعاً

        // تحريك العقبات وفحص التصادم
        for (let i = obstacles.length - 1; i >= 0; i--) {
            const obs = obstacles[i];
            obs.position.x -= speed * dt;

            // تحريك أجنحة الطائر
            if (obs.userData.type === 'bird') {
                const flap = Math.sin(now * 0.015) * 0.5;
                obs.userData.wingL.rotation.x = flap;
                obs.userData.wingR.rotation.x = -flap;
            }

            const obsBox = new THREE.Box3().setFromObject(obs);
            obsBox.expandByScalar(-0.15);

            if (dinoBox.intersectsBox(obsBox)) {
                endGame();
                break;
            }

            if (obs.position.x < -18) {
                scene.remove(obs);
                obstacles.splice(i, 1);
            }
        }
    }

    renderer.render(scene, camera);
}

requestAnimationFrame(animate);
