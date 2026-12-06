import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Player } from './player.js';
import { ThirdPersonCamera } from './camera.js';
import { Joystick } from './joystick.js';
import { saveGame, loadGame } from './save.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 55, 150);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x506040, 1.2));

const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(25, 45, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

buildWorld(scene);

const player = new Player(scene);
const joystick = new Joystick();
const thirdPersonCamera = new ThirdPersonCamera(camera, player.mesh);

const saved = loadGame();

const relationship = {
  familiarity: saved?.relationship?.familiarity || 0,
  trust: saved?.relationship?.trust || 0,
  romance: saved?.relationship?.romance || 0
};

if (saved?.position) {
  player.mesh.position.set(
    saved.position.x || 0,
    1,
    saved.position.z || 0
  );
}

/* NPC آزمایشی بزرگسال */

function createNPC() {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.15, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x7c55d9 })
  );
  body.position.y = 1;
  body.castShadow = true;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8a27c })
  );
  head.position.y = 2.08;
  head.castShadow = true;

  group.add(body, head);
  group.position.set(3, 0, -3);
  group.userData.name = 'سارا';
  group.userData.age = 26;

  scene.add(group);
  return group;
}

const npc = createNPC();

/* رابط گفتگو */

const dialogue = document.getElementById('dialogue');
const dialogueName = document.getElementById('dialogue-name');
const dialogueText = document.getElementById('dialogue-text');
const dialogueActions = document.getElementById('dialogue-actions');
const privateFade = document.getElementById('private-fade');

function distanceToNPC() {
  return player.mesh.position.distanceTo(npc.position);
}

function closeDialogue() {
  dialogue.style.display = 'none';
  dialogueActions.innerHTML = '';
}

function addChoice(label, callback, className = '') {
  const button = document.createElement('button');
  button.className = `choice-btn ${className}`;
  button.textContent = label;
  button.addEventListener('click', callback);
  dialogueActions.appendChild(button);
}

function showDialogue(text, choicesBuilder) {
  dialogueName.textContent = `${npc.userData.name}، ${npc.userData.age} ساله`;
  dialogueText.textContent = text;
  dialogueActions.innerHTML = '';
  dialogue.style.display = 'block';

  if (choicesBuilder) choicesBuilder();
}

function showStatus(message) {
  showDialogue(message, () => {
    addChoice('بستن', closeDialogue, 'secondary');
  });
}

document.getElementById('talk-btn').addEventListener('click', () => {
  if (distanceToNPC() > 5) {
    showStatus('برای صحبت باید به شخصیت نزدیک‌تر شوی.');
    return;
  }

  showDialogue('سلام. از آشنایی با تو خوشحالم. دوست داری درباره چه چیزی صحبت کنیم؟', () => {
    addChoice('معرفی و احوال‌پرسی', () => {
      relationship.familiarity += 1;
      relationship.trust += 1;

      showDialogue('گفت‌وگوی خوبی بود. حالا کمی بیشتر با یکدیگر آشنا شده‌اید.', () => {
        addChoice('ادامه', closeDialogue);
      });
    });

    addChoice('تعریف محترمانه', () => {
      relationship.familiarity += 1;
      relationship.romance += 1;

      showDialogue('ممنون. از تعریف محترمانه‌ات خوشحال شدم.', () => {
        addChoice('ادامه', closeDialogue);
      });
    });

    addChoice('نمایش وضعیت رابطه', () => {
      showDialogue(
        `آشنایی: ${relationship.familiarity} | اعتماد: ${relationship.trust} | علاقه رمانتیک: ${relationship.romance}`,
        () => addChoice('بستن', closeDialogue, 'secondary')
      );
    });

    addChoice('خداحافظی', closeDialogue, 'secondary');
  });
});

document.getElementById('romance-btn').addEventListener('click', () => {
  if (distanceToNPC() > 5) {
    showStatus('برای درخواست تعامل باید به شخصیت نزدیک‌تر شوی.');
    return;
  }

  if (relationship.familiarity < 2) {
    showDialogue('هنوز به‌اندازه کافی با یکدیگر آشنا نیستید. ابتدا بیشتر گفت‌وگو کنید.', () => {
      addChoice('متوجه شدم', closeDialogue, 'secondary');
    });
    return;
  }

  showDialogue('نوع تعامل را انتخاب کن. هر درخواست ممکن است پذیرفته یا رد شود.', () => {
    addChoice('درخواست آغوش', () => {
      if (relationship.trust >= 2) {
        relationship.romance += 1;
        showDialogue('سارا درخواست آغوش دوستانه را پذیرفت.', () => {
          addChoice('پایان تعامل', closeDialogue);
        });
      } else {
        showDialogue('سارا فعلاً این درخواست را نپذیرفت. برای ایجاد اعتماد بیشتر زمان لازم است.', () => {
          addChoice('احترام به تصمیم', closeDialogue, 'secondary');
        });
      }
    });

    addChoice('درخواست بوسه غیرصریح', () => {
      if (relationship.trust >= 3 && relationship.romance >= 3) {
        relationship.romance += 1;
        showDialogue('سارا درخواست را پذیرفت. تعامل به‌صورت کوتاه و غیرصریح انجام شد.', () => {
          addChoice('پایان تعامل', closeDialogue);
        });
      } else {
        showDialogue('سارا این درخواست را نپذیرفت. رابطه هنوز به این مرحله نرسیده است.', () => {
          addChoice('احترام به تصمیم', closeDialogue, 'secondary');
        });
      }
    });

    addChoice('دعوت به زمان خصوصی', () => {
      if (relationship.trust >= 4 && relationship.romance >= 4) {
        closeDialogue();
        privateFade.style.display = 'flex';

        setTimeout(() => {
          privateFade.style.display = 'none';
          relationship.trust += 1;
        }, 3500);
      } else {
        showDialogue('این دعوت رد شد. چنین تعاملی فقط پس از شکل‌گیری اعتماد و علاقه دوطرفه ممکن است.', () => {
          addChoice('احترام به تصمیم', closeDialogue, 'secondary');
        });
      }
    });

    addChoice('لغو فوری', closeDialogue, 'danger');
  });
});

/* با لمس صفحه زمان خصوصی فوراً لغو می‌شود */

privateFade.addEventListener('click', () => {
  privateFade.style.display = 'none';
});

/* ذخیره */

function getSaveData() {
  return {
    version: 1,
    position: {
      x: player.mesh.position.x,
      y: player.mesh.position.y,
      z: player.mesh.position.z
    },
    relationship: {
      familiarity: relationship.familiarity,
      trust: relationship.trust,
      romance: relationship.romance
    }
  };
}

function performSave(showMessage = false) {
  const success = saveGame(getSaveData());

  if (showMessage) {
    showStatus(success ? 'بازی با موفقیت ذخیره شد.' : 'ذخیره بازی ناموفق بود.');
  }
}

document.getElementById('save-btn').addEventListener('click', () => {
  performSave(true);
});

/* تغییر اندازه صفحه */

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* حلقه اصلی بازی */

const clock = new THREE.Clock();
let saveTimer = 0;

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);

  player.update(delta, joystick, thirdPersonCamera.angle);
  thirdPersonCamera.update();

  npc.rotation.y = Math.atan2(
    player.mesh.position.x - npc.position.x,
    player.mesh.position.z - npc.position.z
  );

  saveTimer += delta;

  if (saveTimer >= 5) {
    saveTimer = 0;
    performSave(false);
  }

  renderer.render(scene, camera);
}

animate();

window.addEventListener('pagehide', () => {
  performSave(false);
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) performSave(false);
});
