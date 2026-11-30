/**
 * CyberChaos Game Engine
 * 
 * SUBTLE DOM INITIALIZATION RACE CONDITION:
 * Executed synchronously at script evaluation time (imported in <head> without `defer`/`async`).
 * `document.getElementById('game-canvas')` returns `null` because the canvas element
 * has not yet been parsed into the DOM tree.
 * Accessing `.getContext('2d')` immediately throws an uncaught TypeError!
 */

console.log("[game.js] Initializing CyberChaos engine...");

// Immediate synchronous DOM access (Fails with TypeError: Cannot read properties of null):
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = 20;
    this.speed = 5;
    this.color = '#00ffcc';
  }

  draw(context) {
    context.fillStyle = this.color;
    context.beginPath();
    context.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 15;
    context.shadowColor = this.color;
  }

  move(dx, dy) {
    this.x += dx * this.speed;
    this.y += dy * this.speed;
  }
}

class GameEngine {
  constructor(canvasElement, context) {
    this.canvas = canvasElement;
    this.ctx = context;
    this.player = new Player(canvas.width / 2, canvas.height / 2);
    this.particles = [];
    this.isRunning = true;
    this.keys = {};

    this.bindEvents();
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.key.toLowerCase()] = true;
    });
    window.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  update() {
    let dx = 0;
    let dy = 0;
    if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
    if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
    if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
    if (this.keys['d'] || this.keys['arrowright']) dx += 1;

    this.player.move(dx, dy);
  }

  render() {
    this.ctx.fillStyle = '#0a0d14';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid background
    this.ctx.strokeStyle = 'rgba(0, 255, 204, 0.05)';
    this.ctx.lineWidth = 1;
    const gridSize = 40;
    for (let x = 0; x < this.canvas.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }
    for (let y = 0; y < this.canvas.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }

    this.player.draw(this.ctx);
  }

  loop() {
    if (!this.isRunning) return;
    this.update();
    this.render();
    requestAnimationFrame(this.loop);
  }
}

// Instantiate engine using the synchronously retrieved context
const engine = new GameEngine(canvas, ctx);
console.log("[game.js] Game engine initialized successfully.");
