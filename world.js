// 3D Dhaka Secretariat & Sangshad Complex World Builder
// High-fidelity rooms, lighting, rain particles, and interactive props

class WorldBuilder {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.interactables = [];
    this.roomLights = [];
    this.rainParticles = null;
    this.cctvCameraMeshes = [];
  }

  buildAll() {
    this.buildFloorsAndCeilings();
    this.buildWalls();
    this.buildPressBriefingHall();
    this.buildTreasuryVault();
    this.buildTenderOffice();
    this.buildGeneratorRoom();
    this.buildServerRoom();
    this.buildAynaghorCell();
    this.buildCourtyardAndRoad();
    this.buildLighting();
    this.buildRainSystem();
  }

  // Floors and Ceilings
  buildFloorsAndCeilings() {
    const marbleMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.createMarbleFloor(),
      roughness: 0.35,
      metalness: 0.2
    });
    marbleMat.map.repeat.set(16, 12);

    // Indoor Floor
    const indoorFloorGeo = new THREE.PlaneGeometry(60, 48);
    const indoorFloor = new THREE.Mesh(indoorFloorGeo, marbleMat);
    indoorFloor.rotation.x = -Math.PI / 2;
    indoorFloor.position.set(0, 0, 0);
    indoorFloor.receiveShadow = true;
    this.scene.add(indoorFloor);

    // Ceiling with recessed acoustic panels
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x1f232b,
      roughness: 0.8
    });
    const ceilingGeo = new THREE.PlaneGeometry(60, 48);
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 5, 0);
    this.scene.add(ceiling);
  }

  // Outer and Internal Partition Walls
  buildWalls() {
    const wallMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.createPlasterWall('#4a5260'),
      roughness: 0.85
    });

    const addWall = (x, z, w, d, h = 5, rotY = 0) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const wall = new THREE.Mesh(geo, wallMat);
      wall.position.set(x, h / 2, z);
      wall.rotation.y = rotY;
      wall.castShadow = true;
      wall.receiveShadow = true;
      this.scene.add(wall);
      this.colliders.push({ x, z, w, d, radius: Math.max(w, d) / 2 });
      return wall;
    };

    // Outer Perimeter Walls
    addWall(0, -24, 60, 0.8); // Back wall
    addWall(-30, 0, 0.8, 48); // Left outer wall
    addWall(30, 0, 0.8, 48);  // Right outer wall
    // Front wall with large entrance doorway
    addWall(-18, 24, 24, 0.8);
    addWall(18, 24, 24, 0.8);

    // Internal Room Dividers
    // Hallway spine dividing Front (Press/Vault/Tender) and Rear (Generator/Server/Aynaghor)
    addWall(-20, -5, 20, 0.6);
    addWall(20, -5, 20, 0.6);
    // Doorway opening at center between z: -5, x: -6 to 6

    // Left Wing dividers (Vault & Server)
    addWall(-13, 10, 0.6, 26);
    addWall(-13, -15, 0.6, 18);

    // Right Wing dividers (Tender Office & Aynaghor)
    addWall(13, 10, 0.6, 26);
    addWall(13, -15, 0.6, 18);

    // Room divider between Server & Generator
    addWall(-7, -15, 0.6, 18);

    // Room divider between Generator & Aynaghor
    addWall(7, -15, 0.6, 18);
  }

  // 1. Central Press Briefing Room (Hall of Emergency Meetings)
  buildPressBriefingHall() {
    // Center Circular Table
    const tableGeo = new THREE.CylinderGeometry(4.2, 4.2, 0.8, 24);
    const tableMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.createWoodDesk(),
      roughness: 0.4
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, 0.4, 10);
    this.scene.add(table);
    this.colliders.push({ x: 0, z: 10, radius: 4.5 });

    // Center Podium with Emergency Brass Bell
    const podiumGeo = new THREE.BoxGeometry(1.4, 1.2, 1.2);
    const podium = new THREE.Mesh(podiumGeo, tableMat);
    podium.position.set(0, 0.6, 4.5);
    this.scene.add(podium);

    // Large Brass Bell on top
    const bellGeo = new THREE.SphereGeometry(0.35, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.7);
    const bellMat = new THREE.MeshStandardMaterial({
      color: 0xffbb22,
      metalness: 0.85,
      roughness: 0.2
    });
    const bell = new THREE.Mesh(bellGeo, bellMat);
    bell.position.set(0, 1.35, 4.5);
    this.scene.add(bell);

    // Interactive Trigger for Emergency Bell
    this.interactables.push({
      id: 'emergency_bell',
      name: 'Emergency Inquiry Bell (জরুরি গণশুনানি)',
      position: new THREE.Vector3(0, 1.2, 4.5),
      radius: 2.5,
      prompt: '[E] Ring Emergency Bell (জরুরি প্রেস ব্রিফিং ডাকুন)',
      type: 'bell'
    });

    // Press Microphones on Podium
    for (let i = -0.3; i <= 0.3; i += 0.3) {
      const micGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.4);
      const micMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
      const mic = new THREE.Mesh(micGeo, micMat);
      mic.position.set(i, 1.4, 4.2);
      mic.rotation.x = 0.3;
      this.scene.add(mic);
    }

    // Wall Banner: "জাতীয় গণশুনানি ও মিডিয়া ব্রিফিং"
    const bannerGeo = new THREE.PlaneGeometry(8, 2.2);
    const bannerMat = new THREE.MeshBasicMaterial({
      map: TextureGenerator.createProtestBanner('জাতীয় প্রেস ব্রিফিং', 'জরুরি গণশুনানি কক্ষ', '#116633')
    });
    const banner = new THREE.Mesh(bannerGeo, bannerMat);
    banner.position.set(0, 3.5, 23.5);
    banner.rotation.y = Math.PI;
    this.scene.add(banner);
  }

  // 2. National Treasury Vault (Left Wing)
  buildTreasuryVault() {
    // Heavy Steel Vault Door
    const doorGeo = new THREE.BoxGeometry(0.4, 3.6, 2.4);
    const doorMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.createVaultMetal(),
      metalness: 0.8,
      roughness: 0.3
    });
    const vaultDoor = new THREE.Mesh(doorGeo, doorMat);
    vaultDoor.position.set(-13, 1.8, 10);
    this.scene.add(vaultDoor);

    // Shelves with Stacks of Gold & Money Briefcases
    const shelfGeo = new THREE.BoxGeometry(1.2, 3.2, 5);
    const shelfMat = new THREE.MeshStandardMaterial({ color: 0x2d3440, metalness: 0.6 });
    const shelf = new THREE.Mesh(shelfGeo, shelfMat);
    shelf.position.set(-27, 1.6, 12);
    this.scene.add(shelf);
    this.colliders.push({ x: -27, z: 12, radius: 2.2 });

    // Gold Bullion Stacks
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 0.9, roughness: 0.15 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        const barGeo = new THREE.BoxGeometry(0.35, 0.15, 0.7);
        const bar = new THREE.Mesh(barGeo, goldMat);
        bar.position.set(-26.8, 1.0 + r * 0.7, 10.5 + c * 0.9);
        this.scene.add(bar);
      }
    }

    // Black Currency Briefcases
    const caseGeo = new THREE.BoxGeometry(0.8, 0.3, 1.2);
    const caseMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.createCurrencyBundle(),
      roughness: 0.5
    });
    const briefcase = new THREE.Mesh(caseGeo, caseMat);
    briefcase.position.set(-26.8, 2.4, 12);
    this.scene.add(briefcase);

    // Interactive Vault Safe Deposit
    this.interactables.push({
      id: 'treasury_vault',
      name: 'National Treasury Vault (জাতীয় কোষাগার)',
      position: new THREE.Vector3(-25, 1.5, 12),
      radius: 3.0,
      prompt: '[E] Audit Vault Reserves / Embezzle Briefcase (কোষাগার)',
      type: 'vault'
    });
  }

  // 3. Tender & Procurement Office (Right Wing)
  buildTenderOffice() {
    // Office Desks
    const deskGeo = new THREE.BoxGeometry(2.4, 1.2, 4.5);
    const deskMat = new THREE.MeshStandardMaterial({
      map: TextureGenerator.createWoodDesk(),
      roughness: 0.4
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(23, 0.6, 12);
    this.scene.add(desk);
    this.colliders.push({ x: 23, z: 12, radius: 2.5 });

    // The Infamous 37-Lakh Hospital Curtain on Desk
    const clothGeo = new THREE.BoxGeometry(1.2, 0.2, 1.5);
    const clothMat = new THREE.MeshStandardMaterial({ color: 0x992222, roughness: 0.9 });
    const cloth = new THREE.Mesh(clothGeo, clothMat);
    cloth.position.set(23, 1.3, 11);
    this.scene.add(cloth);

    // Golden Pillow (Infamous 2-Lakh Pillow Scam)
    const pillowGeo = new THREE.BoxGeometry(0.8, 0.3, 0.8);
    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xe5c158, roughness: 0.6 });
    const pillow = new THREE.Mesh(pillowGeo, pillowMat);
    pillow.position.set(23, 1.35, 13);
    this.scene.add(pillow);

    // File Archive Cabinets
    for (let i = 0; i < 3; i++) {
      const cabGeo = new THREE.BoxGeometry(1.2, 3.5, 1.8);
      const cabMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 });
      const cab = new THREE.Mesh(cabGeo, cabMat);
      cab.position.set(28, 1.75, 7 + i * 2.5);
      this.scene.add(cab);
      this.colliders.push({ x: 28, z: 7 + i * 2.5, radius: 1.2 });
    }

    // Interactive Task 1: Audit 37-Lakh Curtain Tender
    this.interactables.push({
      id: 'tender_desk',
      name: 'Tender & Requisition Desk (পর্দা-বালিশ টেন্ডার)',
      position: new THREE.Vector3(21.5, 1.2, 12),
      radius: 2.8,
      prompt: '[E] Audit Tender Files (টেন্ডার নিরীক্ষা করুন)',
      type: 'task_tender'
    });
  }

  // 4. Generator & Power Substation (Rear Corridor)
  buildGeneratorRoom() {
    // Diesel Generator Unit
    const genGeo = new THREE.BoxGeometry(4.5, 2.5, 3.2);
    const genMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, metalness: 0.6, roughness: 0.4 });
    const gen = new THREE.Mesh(genGeo, genMat);
    gen.position.set(0, 1.25, -17);
    this.scene.add(gen);
    this.colliders.push({ x: 0, z: -17, radius: 2.6 });

    // Electrical Circuit Breaker Box on Wall
    const boxGeo = new THREE.BoxGeometry(1.5, 2.0, 0.4);
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7 });
    const box = new THREE.Mesh(boxGeo, boxMat);
    box.position.set(4, 2.2, -23.5);
    this.scene.add(box);

    // Interactive Task 2 / Sabotage: Power Grid Circuit
    this.interactables.push({
      id: 'generator_breakers',
      name: 'Central Electrical Grid (বিদ্যুৎ গ্রিড / লোডশেডিং)',
      position: new THREE.Vector3(4, 2.0, -22.5),
      radius: 2.8,
      prompt: '[E] Grid Control / Load-Shedding (বিদ্যুৎ নিয়ন্ত্রণ)',
      type: 'generator'
    });
  }

  // 5. Server & Communications Room (Rear Left)
  buildServerRoom() {
    // Server Racks with Blinking Glow
    for (let i = 0; i < 3; i++) {
      const rackGeo = new THREE.BoxGeometry(1.6, 3.8, 1.4);
      const rackMat = new THREE.MeshStandardMaterial({
        map: TextureGenerator.createComputerScreen(`SERVER NODE #${i + 1}`),
        roughness: 0.4
      });
      const rack = new THREE.Mesh(rackGeo, rackMat);
      rack.position.set(-22, 1.9, -13 - i * 3.5);
      this.scene.add(rack);
      this.colliders.push({ x: -22, z: -13 - i * 3.5, radius: 1.4 });
    }

    // Interactive Task 3: 4G Internet & CCTV Router
    this.interactables.push({
      id: 'server_terminal',
      name: 'National 4G Data Router (ইন্টারনেট ও সার্ভার)',
      position: new THREE.Vector3(-18, 1.5, -18),
      radius: 2.8,
      prompt: '[E] Calibrate 4G & CCTV Feeds (ইন্টারনেট ডাটা নোড)',
      type: 'task_server'
    });
  }

  // 6. The Secret Aynaghor Cell (Rear Right)
  buildAynaghorCell() {
    // Iron Cell Bars
    const barMat = new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9 });
    for (let x = 14; x <= 20; x += 0.8) {
      const barGeo = new THREE.CylinderGeometry(0.04, 0.04, 4.8);
      const bar = new THREE.Mesh(barGeo, barMat);
      bar.position.set(x, 2.4, -10);
      this.scene.add(bar);
    }

    // Secret Holding Desk & Solitary Chair
    const chairGeo = new THREE.BoxGeometry(0.8, 1.2, 0.8);
    const chairMat = new THREE.MeshStandardMaterial({ color: 0x332211 });
    const chair = new THREE.Mesh(chairGeo, chairMat);
    chair.position.set(22, 0.6, -18);
    this.scene.add(chair);

    // Interactive Aynaghor Cell
    this.interactables.push({
      id: 'aynaghor_cell',
      name: 'Secret Aynaghor Detention Cell (গোপন আইনাঘর)',
      position: new THREE.Vector3(20, 1.5, -16),
      radius: 3.0,
      prompt: '[E] Inspect Secret Cell (আইনাঘর পরিদর্শন)',
      type: 'aynaghor'
    });
  }

  // 7. Outer Courtyard, Rain-Slicked Asphalt Road & VIP Car
  buildCourtyardAndRoad() {
    // Wet Dark Asphalt Ground
    const roadGeo = new THREE.PlaneGeometry(80, 40);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x181a1f,
      roughness: 0.15, // Wet road reflections
      metalness: 0.4
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, -0.01, 44);
    road.receiveShadow = true;
    this.scene.add(road);

    // Black VIP Pajero / Escape Microbus
    const carBodyGeo = new THREE.BoxGeometry(2.4, 1.8, 5.2);
    const carMat = new THREE.MeshStandardMaterial({
      color: 0x0a0c10, // Glossy black
      metalness: 0.8,
      roughness: 0.2
    });
    const car = new THREE.Mesh(carBodyGeo, carMat);
    car.position.set(12, 1.0, 36);
    this.scene.add(car);
    this.colliders.push({ x: 12, z: 36, radius: 3.0 });

    // Tinted Windows
    const winGeo = new THREE.BoxGeometry(2.42, 0.8, 3.2);
    const winMat = new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.05, metalness: 0.9 });
    const win = new THREE.Mesh(winGeo, winMat);
    win.position.set(12, 1.6, 36);
    this.scene.add(win);

    // Street Lamps casting warm pools of yellow light
    [-20, 0, 20].forEach(x => {
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 6);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(x, 3, 26);
      this.scene.add(pole);

      const lampLight = new THREE.PointLight(0xffaa44, 1.8, 16);
      lampLight.position.set(x, 5.8, 26);
      this.scene.add(lampLight);
    });

    // Roadside Chai-er Tong (Tea Stall)
    const tongGeo = new THREE.BoxGeometry(3.5, 2.4, 2.5);
    const tongMat = new THREE.MeshStandardMaterial({ color: 0x7c4a2d, roughness: 0.9 });
    const tong = new THREE.Mesh(tongGeo, tongMat);
    tong.position.set(-18, 1.2, 36);
    this.scene.add(tong);
    this.colliders.push({ x: -18, z: 36, radius: 2.2 });

    // Tong Signboard
    const signGeo = new THREE.PlaneGeometry(3, 0.8);
    const signMat = new THREE.MeshBasicMaterial({
      map: TextureGenerator.createProtestBanner('চায়ের টং', 'গরম চা ও তথ্য কেন্দ্র', '#ff6600')
    });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(-18, 2.6, 34.7);
    this.scene.add(sign);
  }

  // Fluorescent Tube Lighting (Toggled during Load-Shedding)
  buildLighting() {
    // Ambient Storm Light (Dim moody blue-gray)
    const ambient = new THREE.AmbientLight(0x3a4455, 0.7);
    this.scene.add(ambient);

    // Directional Rain Moonlight
    const moon = new THREE.DirectionalLight(0x7799bb, 0.8);
    moon.position.set(20, 40, 30);
    moon.castShadow = true;
    this.scene.add(moon);

    // Indoor Ceiling Fluorescent Tubes
    const lightPositions = [
      { x: 0, y: 4.8, z: 10, color: 0xffffff, dist: 18, intensity: 1.4 },   // Press Hall
      { x: 0, y: 4.8, z: -17, color: 0xfff0dd, dist: 14, intensity: 1.2 }, // Generator
      { x: -22, y: 4.8, z: 12, color: 0xddffff, dist: 15, intensity: 1.2 }, // Vault
      { x: 23, y: 4.8, z: 12, color: 0xffeedd, dist: 15, intensity: 1.2 },  // Tender Office
      { x: -20, y: 4.8, z: -17, color: 0x88ffcc, dist: 12, intensity: 1.0 },// Server Room
      { x: 20, y: 4.8, z: -17, color: 0xffbb99, dist: 10, intensity: 0.9 }  // Aynaghor
    ];

    lightPositions.forEach(lp => {
      const light = new THREE.PointLight(lp.color, lp.intensity, lp.dist);
      light.position.set(lp.x, lp.y, lp.z);
      this.scene.add(light);
      this.roomLights.push(light);

      // Visible fluorescent tube fixture
      const tubeGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.2);
      tubeGeo.rotateZ(Math.PI / 2);
      const tubeMat = new THREE.MeshBasicMaterial({ color: lp.color });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.position.set(lp.x, lp.y - 0.1, lp.z);
      this.scene.add(tube);
    });

    // Emergency Red Exit Sign over doors
    const redLight = new THREE.PointLight(0xff2222, 1.2, 10);
    redLight.position.set(0, 4.5, 23.5);
    this.scene.add(redLight);
  }

  // Monsoonal Rain Particle System
  buildRainSystem() {
    const rainCount = 3500;
    const rainGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(rainCount * 3);

    for (let i = 0; i < rainCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 80;
      positions[i + 1] = Math.random() * 35;
      positions[i + 2] = 15 + Math.random() * 35; // Raining in outside courtyard
    }

    rainGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const rainMat = new THREE.PointsMaterial({
      color: 0x99bbdd,
      size: 0.12,
      transparent: true,
      opacity: 0.6
    });

    this.rainParticles = new THREE.Points(rainGeo, rainMat);
    this.scene.add(this.rainParticles);
  }

  updateRain() {
    if (!this.rainParticles) return;
    const pos = this.rainParticles.geometry.attributes.position.array;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] -= 0.65; // Falling velocity
      if (pos[i] < 0) {
        pos[i] = 35; // Reset to top
      }
    }
    this.rainParticles.geometry.attributes.position.needsUpdate = true;
  }

  // Toggle Load-Shedding Blackout
  setLoadShedding(active) {
    this.roomLights.forEach(light => {
      light.intensity = active ? 0.05 : 1.2;
    });
  }
}
