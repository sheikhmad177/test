// Procedural Canvas Textures for Realistic Dhaka 3D Environment
// Zero external asset dependencies - 100% reliable and fast loading

const TextureGenerator = {
  // Marble Floor with subtle tiles and reflections
  createMarbleFloor: function() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Base beige/gray marble
    ctx.fillStyle = '#2c3038';
    ctx.fillRect(0, 0, 512, 512);

    // Marble veins
    ctx.strokeStyle = '#3d4452';
    ctx.lineWidth = 3;
    for (let i = 0; i < 15; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 512, 0);
      ctx.bezierCurveTo(
        Math.random() * 512, 170,
        Math.random() * 512, 340,
        Math.random() * 512, 512
      );
      ctx.stroke();
    }

    // Tile Grid Lines
    ctx.strokeStyle = '#1a1d24';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 508);
    ctx.beginPath();
    ctx.moveTo(256, 0); ctx.lineTo(256, 512);
    ctx.moveTo(0, 256); ctx.lineTo(512, 256);
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  },

  // Concrete Plaster / Secretariat Wall with stained water marks
  createPlasterWall: function(tint = '#5a626f') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 512, 512);

    // Grime & noise
    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const gray = Math.floor(Math.random() * 40 - 20);
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.15})`;
      ctx.fillRect(x, y, 3, 3);
    }

    // Water stains down the wall (classic Dhaka monsoon look)
    ctx.fillStyle = 'rgba(20, 25, 30, 0.18)';
    for (let j = 0; j < 8; j++) {
      const x = Math.random() * 480;
      const w = 15 + Math.random() * 35;
      ctx.fillRect(x, 0, w, 300 + Math.random() * 212);
    }

    // Baseboard border
    ctx.fillStyle = '#1c2028';
    ctx.fillRect(0, 480, 512, 32);

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
  },

  // Mahogany Wood Desk / Furniture
  createWoodDesk: function() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#3a1f11';
    ctx.fillRect(0, 0, 256, 256);

    // Wood Grain lines
    ctx.fillStyle = 'rgba(25, 10, 5, 0.25)';
    for (let i = 0; i < 50; i++) {
      const y = Math.random() * 256;
      ctx.fillRect(0, y, 256, 2 + Math.random() * 4);
    }

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  },

  // Steel Vault Door Texture with Locking Wheel
  createVaultMetal: function() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Brushed steel base
    const grad = ctx.createRadialGradient(256, 256, 50, 256, 256, 256);
    grad.addColorStop(0, '#8892a0');
    grad.addColorStop(0.7, '#444d5a');
    grad.addColorStop(1, '#222830');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Rivets
    ctx.fillStyle = '#adb8c7';
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      const rx = 256 + Math.cos(a) * 220;
      const ry = 256 + Math.sin(a) * 220;
      ctx.beginPath();
      ctx.arc(rx, ry, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vault Center Wheel
    ctx.strokeStyle = '#c5a059'; // Golden brass lock
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(256, 256, 120, 0, Math.PI * 2);
    ctx.stroke();

    // Spokes
    ctx.lineWidth = 8;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(256 - Math.cos(i * Math.PI / 2) * 120, 256 - Math.sin(i * Math.PI / 2) * 120);
      ctx.lineTo(256 + Math.cos(i * Math.PI / 2) * 120, 256 + Math.sin(i * Math.PI / 2) * 120);
      ctx.stroke();
    }

    // Text: BANGLADESH BANK VAULT
    ctx.fillStyle = '#ffcc00';
    ctx.font = 'bold 22px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('SECRETARIAT VAULT', 256, 70);
    ctx.font = '16px Arial';
    ctx.fillText('জাতীয় কোষাগার', 256, 100);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  },

  // Political Satire / Protest Banner Poster
  createProtestBanner: function(text1, text2, color = '#cc2222') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // White paper with worn edges
    ctx.fillStyle = '#f0ebe1';
    ctx.fillRect(0, 0, 512, 256);

    // Border
    ctx.strokeStyle = color;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 236);

    // Main Slogan
    ctx.fillStyle = color;
    ctx.font = 'bold 36px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text1, 256, 100);

    ctx.fillStyle = '#111111';
    ctx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
    ctx.fillText(text2, 256, 160);

    // Stamp
    ctx.strokeStyle = 'rgba(200, 30, 30, 0.4)';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 175, 120, 50);
    ctx.fillStyle = 'rgba(200, 30, 30, 0.6)';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('জরুরি বিজ্ঞপ্তি', 100, 205);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  },

  // Currency Stacks (Taka / Dollar Bundle)
  createCurrencyBundle: function() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    // Taka Purple/Pink or Dollar Green
    ctx.fillStyle = '#a65977'; // 1000 Taka note tone
    ctx.fillRect(0, 0, 256, 128);

    ctx.strokeStyle = '#6e3047';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 244, 116);

    ctx.fillStyle = '#ffddaa';
    ctx.beginPath();
    ctx.arc(128, 64, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3a1020';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('৳ ১০০০', 128, 72);

    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial';
    ctx.fillText('BANGLADESH BANK', 128, 30);

    // Money band strap
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.fillRect(108, 0, 40, 128);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  },

  // Terminal / Computer Monitor Screen
  createComputerScreen: function(title = "TREASURY AUDIT SYSTEM") {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0a101a';
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = '#00ff88';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`> ${title}`, 12, 30);
    ctx.fillText('> STATUS: 4G CONNECTED', 12, 55);
    ctx.fillText('> CCTV: 4 CHANNELS OK', 12, 80);
    ctx.fillText('> TENDER 2026-X: PENDING', 12, 105);

    ctx.fillStyle = '#ffaa00';
    ctx.fillText('! ALERT: PILLOW OVERCOST', 12, 140);
    ctx.fillText('  UNIT COST: ৳ 37,00,000', 12, 165);

    ctx.fillStyle = '#00bbff';
    ctx.fillText('> PRESS [E] TO INTERACT', 12, 210);

    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }
};
