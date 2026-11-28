// 3D Satirical NPC AI Characters
// Styled low-poly humanoids with animated movement, speech bubbles, and crime behaviors

class NPCManager {
  constructor(scene) {
    this.scene = scene;
    this.npcs = [];
  }

  init() {
    // 1. Minister (Corrupt Syndicate Official - The Impostor)
    this.addNPC({
      id: 'minister_tarek',
      name: 'High Command Minister (সিন্ডিকেট মন্ত্রী)',
      faction: 'syndicate',
      colorHead: 0xd9b38c,
      colorTorso: 0x1e2430, // Black Mujib waistcoat
      colorLegs: 0xf4f4f4,  // White pajama
      speed: 0.045,
      waypoints: [
        { x: -24, z: 12, task: 'embezzle_vault', wait: 8000 },   // Embezzling in Vault!
        { x: -5, z: 0, wait: 2000 },
        { x: 23, z: 12, task: 'inflate_tender', wait: 7000 },   // Inflating Tender!
        { x: 12, z: 34, wait: 4000 },                           // Checking escape Pajero
        { x: 0, z: -16, task: 'sabotage_grid', wait: 5000 }     // Sabotaging Generator!
      ],
      quotes: [
        "I have a plan!",
        "টেন্ডারের ফাইলটা তাড়াতাড়ি পাস করো...",
        "সুইস ব্যাংকের হিসাব তো ক্লিয়ার আছে না?",
        "পর্দার দাম ৩৭ লাখ হওয়াই তো স্বাভাবিক!",
        "গোপন ডিল টা কাউকে বুঝতে দিও না।"
      ]
    });

    // 2. Nahid (The Student Coordinator - Aam Janata)
    this.addNPC({
      id: 'nahid_coordinator',
      name: 'Nahid (সমন্বয়ক নাহিদ)',
      faction: 'citizens',
      colorHead: 0xcaa078,
      colorTorso: 0x882222, // Red bandana & beige kurta
      colorLegs: 0x2b384e,
      hasBandana: true,
      speed: 0.05,
      waypoints: [
        { x: 0, z: 8, wait: 4000 },
        { x: -10, z: 20, wait: 3000 },
        { x: 0, z: 28, wait: 5000 },
        { x: 10, z: 10, wait: 3000 }
      ],
      quotes: [
        "আমাদের দাবি না মানলে রাজপথ ছাড়ব না!",
        "কোষাগারের প্রতিটি টাকার হিসাব দিতে হবে!",
        "প্রেস ব্রিফিং ডাকুন, প্রমাণ পেশ করব।",
        "ছাত্র-জনতার বিজয় সুনিশ্চিত!"
      ]
    });

    // 3. Patwari (Sneaky Trader)
    this.addNPC({
      id: 'patwari_trader',
      name: 'Patwari (নাসিরুদ্দিন পাটোয়ারী)',
      faction: 'citizens',
      colorHead: 0xcca380,
      colorTorso: 0x3d3024,
      colorLegs: 0xdde2ea,
      speed: 0.04,
      waypoints: [
        { x: -18, z: 32, wait: 6000 }, // Drinking tea at Tong
        { x: -5, z: 25, wait: 3000 },
        { x: 5, z: 18, wait: 4000 }
      ],
      quotes: [
        "ডার্বি খাই, গালি দেই!",
        "সিন্ডিকেটের গোমর আমি সব ফাঁস করে দেব!",
        "চায়ের টং-এ সব গোপন খবর পাওয়া যায় ভাই।"
      ]
    });

    // 4. Shamim (The Enforcer)
    this.addNPC({
      id: 'shamim_enforcer',
      name: 'Shamim (খেলা হবে শামিম)',
      faction: 'syndicate',
      colorHead: 0xb58b65,
      colorTorso: 0xffffff, // White panjabi
      colorLegs: 0x222222,
      isHeavy: true,
      speed: 0.035,
      waypoints: [
        { x: 0, z: -14, wait: 5000 },
        { x: 18, z: -14, wait: 6000 }, // Near Aynaghor
        { x: 12, z: 32, wait: 4000 }   // Near Pajero
      ],
      quotes: [
        "খেলা হবে! খেলা তো কেবল শুরু!",
        "নারায়ণগঞ্জের রাস্তায় কাউকে ছাড় দেওয়া হবে না!",
        "মাইক্রোবাস রেডি রাখো, রাত ১২টায় বের হব!"
      ]
    });

    // 5. Sarjis (The Orator)
    this.addNPC({
      id: 'sarjis_orator',
      name: 'Sarjis (সারজিস আলম)',
      faction: 'citizens',
      colorHead: 0xd2a882,
      colorTorso: 0x6e2448, // Maroon panjabi
      colorLegs: 0x313844,
      speed: 0.048,
      waypoints: [
        { x: 18, z: 12, wait: 4000 },
        { x: 0, z: 10, wait: 4000 },
        { x: -15, z: 8, wait: 3000 }
      ],
      quotes: [
        "কোনো আপোষ নেই! প্রমাণ হাতে এলেই সোজা প্রেস ক্লাবে!",
        "দুর্নীতিবাজদের স্থান বাংলার মাটিতে হবে না।"
      ]
    });
  }

  addNPC(config) {
    const group = new THREE.Group();

    // Head
    const headGeo = new THREE.BoxGeometry(0.5, 0.5, 0.5);
    const headMat = new THREE.MeshStandardMaterial({ color: config.colorHead });
    const head = new THREE.Mesh(headGeo, headMat);
    head.position.y = 1.65;
    group.add(head);

    // Red Bandana / Cap if configured
    if (config.hasBandana) {
      const bandGeo = new THREE.BoxGeometry(0.52, 0.12, 0.52);
      const bandMat = new THREE.MeshStandardMaterial({ color: 0xee2222 });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.position.y = 1.8;
      group.add(band);
    }

    // Torso
    const torsoW = config.isHeavy ? 0.9 : 0.7;
    const torsoGeo = new THREE.BoxGeometry(torsoW, 0.8, 0.45);
    const torsoMat = new THREE.MeshStandardMaterial({ color: config.colorTorso });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.y = 1.05;
    group.add(torso);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.25, 0.7, 0.25);
    const legMat = new THREE.MeshStandardMaterial({ color: config.colorLegs });
    const leftLeg = new THREE.Mesh(legGeo, legMat);
    leftLeg.position.set(-0.18, 0.35, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, legMat);
    rightLeg.position.set(0.18, 0.35, 0);
    group.add(rightLeg);

    // Briefcase if Minister/Syndicate
    let briefcaseMesh = null;
    if (config.faction === 'syndicate') {
      const caseGeo = new THREE.BoxGeometry(0.15, 0.3, 0.45);
      const caseMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.6 });
      briefcaseMesh = new THREE.Mesh(caseGeo, caseMat);
      briefcaseMesh.position.set(0.48, 0.85, 0.1);
      group.add(briefcaseMesh);
    }

    // Floating Name Tag (Canvas Sprite)
    const nameCanvas = document.createElement('canvas');
    nameCanvas.width = 256;
    nameCanvas.height = 64;
    const nameCtx = nameCanvas.getContext('2d');
    nameCtx.fillStyle = config.faction === 'syndicate' ? 'rgba(200, 30, 30, 0.8)' : 'rgba(30, 150, 60, 0.8)';
    nameCtx.roundRect(4, 4, 248, 56, 12);
    nameCtx.fill();
    nameCtx.strokeStyle = '#ffffff';
    nameCtx.lineWidth = 3;
    nameCtx.stroke();
    nameCtx.fillStyle = '#ffffff';
    nameCtx.font = 'bold 20px "Segoe UI", Arial';
    nameCtx.textAlign = 'center';
    nameCtx.fillText(config.name.split(' ')[0], 128, 38);

    const nameTex = new THREE.CanvasTexture(nameCanvas);
    const spriteMat = new THREE.SpriteMaterial({ map: nameTex });
    const nameSprite = new THREE.Sprite(spriteMat);
    nameSprite.position.y = 2.2;
    nameSprite.scale.set(1.6, 0.4, 1);
    group.add(nameSprite);

    // Initial position
    group.position.set(config.waypoints[0].x, 0, config.waypoints[0].z);
    this.scene.add(group);

    this.npcs.push({
      config,
      mesh: group,
      leftLeg,
      rightLeg,
      briefcaseMesh,
      nameSprite,
      currentWaypointIdx: 0,
      waitTimer: 0,
      isCommittingCrime: false,
      currentCrime: null,
      walkCycle: 0,
      lastSpoken: 0,
      activeSpeech: ""
    });
  }

  update(delta, playerPos) {
    const now = Date.now();

    this.npcs.forEach(npc => {
      const wp = npc.config.waypoints[npc.currentWaypointIdx];
      const targetPos = new THREE.Vector3(wp.x, 0, wp.z);
      const distToTarget = npc.mesh.position.distanceTo(targetPos);

      // Walking vs Waiting at Waypoint
      if (distToTarget > 0.4) {
        // Move towards waypoint
        const dir = targetPos.clone().sub(npc.mesh.position).normalize();
        npc.mesh.position.addScaledVector(dir, npc.config.speed);
        npc.mesh.lookAt(targetPos.x, npc.mesh.position.y, targetPos.z);

        // Leg walking swing animation
        npc.walkCycle += 0.15;
        npc.leftLeg.rotation.x = Math.sin(npc.walkCycle) * 0.45;
        npc.rightLeg.rotation.x = -Math.sin(npc.walkCycle) * 0.45;

        npc.isCommittingCrime = false;
        npc.currentCrime = null;
      } else {
        // Arrived at waypoint, waiting
        npc.leftLeg.rotation.x = 0;
        npc.rightLeg.rotation.x = 0;

        if (wp.task && !npc.isCommittingCrime) {
          npc.isCommittingCrime = true;
          npc.currentCrime = wp.task;
        }

        npc.waitTimer += delta * 1000;
        if (npc.waitTimer >= (wp.wait || 3000)) {
          npc.waitTimer = 0;
          npc.currentWaypointIdx = (npc.currentWaypointIdx + 1) % npc.config.waypoints.length;
          npc.isCommittingCrime = false;
          npc.currentCrime = null;
        }
      }

      // Proximity Speech triggers (When player is within 7m)
      const distToPlayer = npc.mesh.position.distanceTo(playerPos);
      if (distToPlayer < 7.5 && now - npc.lastSpoken > 12000) {
        npc.lastSpoken = now;
        const randomQuote = npc.config.quotes[Math.floor(Math.random() * npc.config.quotes.length)];
        this.triggerSpeechBubble(npc, randomQuote);
      }
    });
  }

  triggerSpeechBubble(npc, text) {
    npc.activeSpeech = text;
    // Broadcast via custom DOM event so HUD or 3D overlay can display it
    const event = new CustomEvent('npc_speech', {
      detail: { name: npc.config.name, text, faction: npc.config.faction, pos: npc.mesh.position }
    });
    window.dispatchEvent(event);
  }

  // Check if camera is pointing at an NPC committing a crime
  checkPhotoTarget(playerPos, cameraDir) {
    for (let npc of this.npcs) {
      if (npc.isCommittingCrime && npc.config.faction === 'syndicate') {
        const toNpc = npc.mesh.position.clone().sub(playerPos);
        const dist = toNpc.length();
        toNpc.normalize();

        const dot = cameraDir.dot(toNpc);
        // If within 14 meters and directly in camera frame (dot > 0.85)
        if (dist < 14.0 && dot > 0.85) {
          return {
            caught: true,
            npc: npc,
            crime: npc.currentCrime,
            dist: dist.toFixed(1)
          };
        }
      }
    }
    return { caught: false };
  }
}
