// Shonar Desh: Operation Tender (Gopon Deal 3D) - Core Engine
// Orchestrator: Three.js Render Loop, Controls, Tasks, Evidence Camera, and Meetings

class GameEngine {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0d14);
    this.scene.fog = new THREE.FogExp2(0x0a0d14, 0.025);

    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.clock = new THREE.Clock();

    // Player State
    this.player = {
      pos: new THREE.Vector3(0, 1.7, 18), // Starts near entrance/press hall
      vel: new THREE.Vector3(),
      rotY: 0,
      rotX: 0,
      speed: 6.5,
      sprintMultiplier: 1.5,
      isGrounded: true,
      flashlightOn: true,
      cameraMode: false,
      role: 'investigator', // 'investigator' or 'syndicate'
      evidencePhotos: []
    };

    // Game Economy & Clock State
    this.gameState = {
      started: false,
      paused: false,
      timeRemaining: 1200, // 20 minutes (in seconds)
      treasuryBalance: 500000000, // ৳ 50 Crore
      tasksCompleted: 0,
      totalTasks: 3,
      loadSheddingActive: false,
      activeSabotageTimer: 0,
      meetingActive: false,
      selectedVoteSuspect: null
    };

    // Subsystems
    this.world = new WorldBuilder(this.scene);
    this.npcManager = new NPCManager(this.scene);

    // Dynamic Flashlight attached to camera
    this.flashlight = new THREE.SpotLight(0xfffaed, 3.5, 26, Math.PI / 6, 0.4, 1.5);
    this.flashlight.position.set(0, 0, 0);
    this.scene.add(this.flashlight);

    // Key states
    this.keys = {};
    this.isPointerLocked = false;
    this.activeInteractable = null;

    this.initEvents();
  }

  start() {
    this.world.buildAll();
    this.npcManager.init();

    // Set initial camera position
    this.camera.position.copy(this.player.pos);

    // Start render loop
    this.animate();

    // Start 20-minute countdown clock
    setInterval(() => this.tickClock(), 1000);

    // Start Treasury drain simulation (when corrupt minister is in action)
    setInterval(() => this.simulateCorruption(), 3000);

    // Random Load-Shedding sabotage event
    setInterval(() => this.randomSabotageCheck(), 25000);
  }

  initEvents() {
    // Window Resize
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Keyboard Controls
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      if (!this.gameState.started) return;

      // [F] Toggle Flashlight
      if (e.code === 'KeyF') {
        this.player.flashlightOn = !this.player.flashlightOn;
        this.flashlight.intensity = this.player.flashlightOn ? 3.5 : 0;
        audio.playFlashlight();
        const flashIcon = document.getElementById('flash-status');
        if (flashIcon) flashIcon.innerText = this.player.flashlightOn ? 'ON' : 'OFF';
      }

      // [C] Toggle Evidence Camera Viewfinder
      if (e.code === 'KeyC') {
        this.toggleCameraMode();
      }

      // [E] Interact
      if (e.code === 'KeyE') {
        this.handleInteraction();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Mouse Pointer Lock
    this.renderer.domElement.addEventListener('click', () => {
      if (!this.gameState.started || this.gameState.paused || this.gameState.meetingActive) return;

      if (!this.isPointerLocked) {
        this.renderer.domElement.requestPointerLock();
      } else if (this.player.cameraMode) {
        // Left click while in camera mode takes a photo!
        this.snapPhoto();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = (document.pointerLockElement === this.renderer.domElement);
    });

    // Mouse Move (First-Person Camera Pitch & Yaw)
    document.addEventListener('mousemove', (e) => {
      if (!this.isPointerLocked || this.gameState.paused || this.gameState.meetingActive) return;

      const sensitivity = 0.0022;
      this.player.rotY -= e.movementX * sensitivity;
      this.player.rotX -= e.movementY * sensitivity;

      // Clamp vertical pitch to prevent flipping
      this.player.rotX = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, this.player.rotX));
    });

    // Right Click to hold camera
    window.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (this.gameState.started && !this.gameState.paused) {
        this.toggleCameraMode();
      }
    });

    // Custom Speech Toast listener from NPCs
    window.addEventListener('npc_speech', (e) => {
      this.showSpeechToast(e.detail.name, e.detail.text, e.detail.faction);
    });
  }

  toggleCameraMode() {
    this.player.cameraMode = !this.player.cameraMode;
    const vf = document.getElementById('camera-viewfinder');
    if (vf) vf.style.display = this.player.cameraMode ? 'block' : 'none';
    audio.playFlashlight();
  }

  snapPhoto() {
    audio.playCameraShutter();

    // Screen Flash animation
    const flash = document.getElementById('shutter-flash');
    if (flash) {
      flash.style.opacity = '0.9';
      setTimeout(() => { flash.style.opacity = '0'; }, 80);
    }

    // Camera Direction vector
    const camDir = new THREE.Vector3();
    this.camera.getWorldDirection(camDir);

    // Check if pointed at corrupt NPC committing crime
    const result = this.npcManager.checkPhotoTarget(this.player.pos, camDir);

    if (result.caught) {
      audio.playEvidenceFound();
      this.player.evidencePhotos.push({
        id: Date.now(),
        target: result.npc.config.name,
        crime: result.crime,
        timestamp: new Date().toLocaleTimeString()
      });

      // Update HUD
      const evCount = document.getElementById('evidence-count');
      if (evCount) evCount.innerText = this.player.evidencePhotos.length;

      this.showSpeechToast(
        "INVESTIGATION REPORT",
        `CRITICAL PROOF ACQUIRED! Caught ${result.npc.config.name} red-handed!`,
        "citizens"
      );
    } else {
      this.showSpeechToast("CAMERA", "Photo saved to roll. No illicit activity spotted.", "citizens");
    }
  }

  handleInteraction() {
    if (!this.activeInteractable) return;

    const item = this.activeInteractable;

    // 1. Emergency Bell Podium
    if (item.type === 'bell') {
      audio.playEmergencyBell();
      this.openEmergencyMeeting();
    }
    // 2. Task 1: Tender Desk
    else if (item.type === 'task_tender') {
      this.openTenderAuditMiniGame();
    }
    // 3. Task 2: Generator Breakers
    else if (item.type === 'generator') {
      this.openGeneratorMiniGame();
    }
    // 4. Task 3: Server Router
    else if (item.type === 'task_server') {
      this.openServerMiniGame();
    }
    // 5. Vault Check
    else if (item.type === 'vault') {
      if (this.player.role === 'syndicate') {
        this.gameState.treasuryBalance -= 37000000;
        audio.playTaskComplete();
        this.showSpeechToast("SYNDICATE", "৳ 3.7 Crore transferred offshore!", "syndicate");
      } else {
        this.showSpeechToast("VAULT SENTRY", "National Treasury reserves currently auditing...", "citizens");
      }
    }
    // 6. Aynaghor
    else if (item.type === 'aynaghor') {
      this.showSpeechToast("AYNAGHOR", "Secret holding cell inspected. Soundproof acoustic padding intact.", "syndicate");
    }
  }

  // Clock Countdown (20 Minutes = 1200 seconds)
  tickClock() {
    if (!this.gameState.started || this.gameState.paused || this.gameState.timeRemaining <= 0) return;

    this.gameState.timeRemaining--;

    const minutes = Math.floor(this.gameState.timeRemaining / 60);
    const seconds = this.gameState.timeRemaining % 60;
    const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    const timerEl = document.getElementById('timer-val');
    if (timerEl) timerEl.innerText = timeStr;

    // End Condition: 20 minutes elapsed without catching Government
    if (this.gameState.timeRemaining === 0) {
      this.triggerGameOver(false, "TIME EXPIRED! The Syndicate successfully laundered funds and escaped via VIP flight!");
    }
  }

  // Simulated Embezzlement by corrupt AI
  simulateCorruption() {
    if (!this.gameState.started || this.gameState.paused) return;

    // If Minister is committing crime, drain treasury
    const minister = this.npcManager.npcs.find(n => n.config.id === 'minister_tarek');
    if (minister && minister.isCommittingCrime) {
      const drain = 1500000; // ৳ 15 Lakh per tick
      this.gameState.treasuryBalance = Math.max(0, this.gameState.treasuryBalance - drain);

      const balEl = document.getElementById('treasury-val');
      if (balEl) {
        balEl.innerText = `৳ ${(this.gameState.treasuryBalance / 10000000).toFixed(2)} Cr`;
        balEl.classList.add('treasury-drain');
      }

      if (this.gameState.treasuryBalance === 0) {
        this.triggerGameOver(false, "TREASURY DRAINED TO ZERO! The national treasury has collapsed!");
      }
    }
  }

  // Random Load-Shedding Sabotage
  randomSabotageCheck() {
    if (!this.gameState.started || this.gameState.paused || this.gameState.loadSheddingActive) return;

    // 40% chance every 25 seconds
    if (Math.random() < 0.45) {
      this.triggerLoadShedding();
    }
  }

  triggerLoadShedding() {
    this.gameState.loadSheddingActive = true;
    this.world.setLoadShedding(true);
    audio.playPowerCut();

    this.showSpeechToast(
      "SABOTAGE ALERT",
      "LOAD-SHEDDING TRIGGERED! Power grid cut. Fix breakers at the Generator Room!",
      "syndicate"
    );
  }

  restorePowerGrid() {
    this.gameState.loadSheddingActive = false;
    this.world.setLoadShedding(false);
    audio.playPowerRestore();

    this.showSpeechToast(
      "GRID RESTORED",
      "National power grid back online. CCTV cameras operational.",
      "citizens"
    );
  }

  // MODALS & MINI-GAMES

  // 1. Emergency Gono-Shunani (Meeting)
  openEmergencyMeeting() {
    if (document.pointerLockElement) document.exitPointerLock();
    this.gameState.meetingActive = true;

    const modal = document.getElementById('meeting-modal');
    if (modal) modal.style.display = 'flex';

    // Show Evidence status
    const evStatus = document.getElementById('meeting-evidence-desc');
    const evThumb = document.getElementById('meeting-evidence-thumb');
    if (this.player.evidencePhotos.length > 0) {
      evStatus.innerText = `HARD PROOF READY: Caught ${this.player.evidencePhotos[0].target} committing ${this.player.evidencePhotos[0].crime}!`;
      evThumb.innerText = "📸";
    } else {
      evStatus.innerText = "NO PHOTO EVIDENCE ATTACHED (Vote based on testimony).";
      evThumb.innerText = "📁";
    }
  }

  closeEmergencyMeeting() {
    this.gameState.meetingActive = false;
    const modal = document.getElementById('meeting-modal');
    if (modal) modal.style.display = 'none';
  }

  submitMeetingVote(suspectId) {
    audio.playRickshawBell();
    this.closeEmergencyMeeting();

    if (suspectId === 'minister_tarek') {
      if (this.player.evidencePhotos.length > 0) {
        // High Command caught with undeniable photographic proof!
        audio.playWinFanfare();
        this.triggerGameOver(true, "VICTORY! High Command caught red-handed with photographic proof! The public inquiry ousts the corrupt syndicate!");
      } else {
        this.showSpeechToast("INSUFFICIENT PROOF", "The Minister produced an alibi! You need a camera snapshot of him in the act!", "syndicate");
      }
    } else {
      // Voted innocent official
      this.showSpeechToast("FALSE ALLEGATION", "The voted official was innocent! The syndicate remains active.", "citizens");
    }
  }

  // 2. Tender Audit Mini-Game
  openTenderAuditMiniGame() {
    if (document.pointerLockElement) document.exitPointerLock();
    const modal = document.getElementById('tender-modal');
    if (modal) modal.style.display = 'flex';
  }

  completeTenderAudit() {
    const modal = document.getElementById('tender-modal');
    if (modal) modal.style.display = 'none';
    audio.playTaskComplete();
    this.gameState.tasksCompleted++;
    this.updateTaskHUD();
    this.showSpeechToast("TASK COMPLETE", "Inflated 37-lakh curtain requisition rejected and reported!", "citizens");
  }

  // 3. Generator Breaker Mini-Game
  openGeneratorMiniGame() {
    if (document.pointerLockElement) document.exitPointerLock();
    const modal = document.getElementById('generator-modal');
    if (modal) modal.style.display = 'flex';
  }

  completeGeneratorTask() {
    const modal = document.getElementById('generator-modal');
    if (modal) modal.style.display = 'none';
    audio.playTaskComplete();
    if (this.gameState.loadSheddingActive) {
      this.restorePowerGrid();
    }
    this.gameState.tasksCompleted++;
    this.updateTaskHUD();
  }

  // 4. Server Mini-Game
  openServerMiniGame() {
    if (document.pointerLockElement) document.exitPointerLock();
    const modal = document.getElementById('server-modal');
    if (modal) modal.style.display = 'flex';
  }

  completeServerTask() {
    const modal = document.getElementById('server-modal');
    if (modal) modal.style.display = 'none';
    audio.playTaskComplete();
    this.gameState.tasksCompleted++;
    this.updateTaskHUD();
    this.showSpeechToast("TASK COMPLETE", "4G Data line recalibrated! Live feeds secured.", "citizens");
  }

  updateTaskHUD() {
    const taskEl = document.getElementById('task-val');
    if (taskEl) taskEl.innerText = `${this.gameState.tasksCompleted} / ${this.gameState.totalTasks}`;
  }

  triggerGameOver(won, message) {
    this.gameState.paused = true;
    if (document.pointerLockElement) document.exitPointerLock();

    const modal = document.getElementById('gameover-modal');
    const title = document.getElementById('gameover-title');
    const desc = document.getElementById('gameover-desc');

    if (modal && title && desc) {
      title.innerText = won ? "CITIZEN VICTORY (গণঅভ্যুত্থান সফল!)" : "SYNDICATE VICTORY (টাকা পাচার সম্পন্ন)";
      title.style.color = won ? "#22cc66" : "#ff3344";
      desc.innerText = message;
      modal.style.display = 'flex';
    }
  }

  showSpeechToast(name, text, faction = 'citizens') {
    const container = document.getElementById('speech-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `speech-toast ${faction}`;
    toast.innerHTML = `<div class="speech-name">${name}</div><div class="speech-text">${text}</div>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.5s ease';
      setTimeout(() => toast.remove(), 500);
    }, 5500);
  }

  // Main Render & Physics Loop
  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(this.clock.getDelta(), 0.1);

    if (this.gameState.started && !this.gameState.paused) {
      this.updatePlayerMovement(delta);
      this.checkInteractables();
      this.world.updateRain();
      this.npcManager.update(delta, this.player.pos);
      this.renderMinimap();
    }

    this.renderer.render(this.scene, this.camera);
  }

  updatePlayerMovement(delta) {
    if (this.gameState.meetingActive) return;

    // Movement vectors
    const moveDir = new THREE.Vector3();
    const forward = new THREE.Vector3(-Math.sin(this.player.rotY), 0, -Math.cos(this.player.rotY));
    const right = new THREE.Vector3(Math.cos(this.player.rotY), 0, -Math.sin(this.player.rotY));

    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveDir.add(forward);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveDir.sub(forward);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveDir.add(right);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveDir.sub(right);

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();

      const isSprinting = this.keys['ShiftLeft'] || this.keys['ShiftRight'];
      const currentSpeed = this.player.speed * (isSprinting ? this.player.sprintMultiplier : 1.0);

      // Desired new position
      const newX = this.player.pos.x + moveDir.x * currentSpeed * delta;
      const newZ = this.player.pos.z + moveDir.z * currentSpeed * delta;

      // Wall collision check
      if (!this.checkWallCollision(newX, this.player.pos.z)) {
        this.player.pos.x = newX;
      }
      if (!this.checkWallCollision(this.player.pos.x, newZ)) {
        this.player.pos.z = newZ;
      }

      // Play soft footstep occasionally
      if (Math.random() < 0.08) {
        audio.playFootstep();
      }
    }

    // Update Camera position and orientation
    this.camera.position.copy(this.player.pos);
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.y = this.player.rotY;
    this.camera.rotation.x = this.player.rotX;

    // Flashlight follows camera
    this.flashlight.position.copy(this.camera.position);
    const targetVector = new THREE.Vector3();
    this.camera.getWorldDirection(targetVector);
    this.flashlight.target.position.copy(this.camera.position).add(targetVector);
    this.flashlight.target.updateMatrixWorld();
  }

  checkWallCollision(x, z) {
    const playerRadius = 0.6;
    for (let col of this.world.colliders) {
      // Box or Sphere collision
      if (col.w && col.d) {
        const minX = col.x - col.w / 2 - playerRadius;
        const maxX = col.x + col.w / 2 + playerRadius;
        const minZ = col.z - col.d / 2 - playerRadius;
        const maxZ = col.z + col.d / 2 + playerRadius;
        if (x >= minX && x <= maxX && z >= minZ && z <= maxZ) {
          return true;
        }
      } else if (col.radius) {
        const distSq = (x - col.x) * (x - col.x) + (z - col.z) * (z - col.z);
        if (distSq < (col.radius + playerRadius) * (col.radius + playerRadius)) {
          return true;
        }
      }
    }
    return false;
  }

  checkInteractables() {
    let closestItem = null;
    let closestDist = Infinity;

    for (let item of this.world.interactables) {
      const dist = this.player.pos.distanceTo(item.position);
      if (dist < (item.radius || 2.5) && dist < closestDist) {
        closestItem = item;
        closestDist = dist;
      }
    }

    const promptEl = document.getElementById('interaction-prompt');
    if (closestItem) {
      this.activeInteractable = closestItem;
      if (promptEl) {
        promptEl.innerText = closestItem.prompt;
        promptEl.style.display = 'block';
      }
    } else {
      this.activeInteractable = null;
      if (promptEl) promptEl.style.display = 'none';
    }
  }

  // 2D Canvas Minimap
  renderMinimap() {
    const canvas = document.getElementById('minimap-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Center on player
    const scale = 2.2;
    const cx = w / 2;
    const cy = h / 2;

    ctx.save();
    ctx.translate(cx, cy);

    // Draw Room Outlines
    ctx.strokeStyle = '#3a4b66';
    ctx.lineWidth = 2;
    // Main building box
    ctx.strokeRect((-30 - this.player.pos.x) * scale, (-24 - this.player.pos.z) * scale, 60 * scale, 48 * scale);

    // Press Hall
    ctx.fillStyle = 'rgba(255, 180, 0, 0.2)';
    ctx.fillRect((-12 - this.player.pos.x) * scale, (0 - this.player.pos.z) * scale, 24 * scale, 20 * scale);

    // Vault
    ctx.fillStyle = 'rgba(255, 60, 60, 0.2)';
    ctx.fillRect((-28 - this.player.pos.x) * scale, (5 - this.player.pos.z) * scale, 14 * scale, 20 * scale);

    // NPCs as dots
    this.npcManager.npcs.forEach(npc => {
      const nx = (npc.mesh.position.x - this.player.pos.x) * scale;
      const nz = (npc.mesh.position.z - this.player.pos.z) * scale;
      ctx.fillStyle = npc.config.faction === 'syndicate' ? '#ff3344' : '#33ee66';
      ctx.beginPath();
      ctx.arc(nx, nz, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Player arrow at center
    ctx.fillStyle = '#ffcc00';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Direction line
    const dx = -Math.sin(this.player.rotY) * 12;
    const dz = -Math.cos(this.player.rotY) * 12;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dx, dz);
    ctx.stroke();

    ctx.restore();
  }
}

// Global Game Instance
let game = null;
window.addEventListener('DOMContentLoaded', () => {
  game = new GameEngine();
});
