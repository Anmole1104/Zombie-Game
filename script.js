const gameArea = document.getElementById("game-area");
const hero = document.getElementById("hero");
const shootSound = document.getElementById("shoot-sound");
const reloadSound = document.getElementById("reload-sound");

const healthBar = document.getElementById("health-bar");
const bulletBar = document.getElementById("bullet-bar");
const restartBtn = document.getElementById("restart-btn");
const scoreDisplay = document.getElementById("score");

let x = 400, y = 250;
let bullets = 10;
let score = 0;
let health = 100;
let keys = {};
let isGameOver = false;

hero.style.left = x + "px";
hero.style.top = y + "px";

document.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === "r") reloadGun();
});

document.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

restartBtn.addEventListener("click", () => {
  window.location.reload();
});

function updateHealth(value) {
  health = Math.max(0, Math.min(100, value));
  healthBar.style.width = health + "%";
  if (health > 70) {
    healthBar.style.backgroundColor = "limegreen";
  } else if (health > 30) {
    healthBar.style.backgroundColor = "orange";
  } else {
    healthBar.style.backgroundColor = "red";
  }
  if (health <= 0 && !isGameOver) {
    gameOver();
  }
}

function updateBullets(value) {
  bullets = Math.max(0, Math.min(10, value));
  bulletBar.style.width = (bullets * 10) + "%";
  bulletBar.style.backgroundColor = bullets === 0 ? "red" : "gold";
}

function reloadGun() {
  if (bullets === 10 || isGameOver) return;
  reloadSound.play();
  bulletBar.style.backgroundColor = "lightblue";
  bulletBar.style.transition = "width 1.5s";
  bulletBar.style.width = "100%";
  setTimeout(() => {
    updateBullets(10);
    bulletBar.style.transition = "width 0.3s";
  }, 1500);
}

function moveHero() {
  if (isGameOver) return;

  if (keys["w"] || keys["arrowup"]) y -= 4;
  if (keys["s"] || keys["arrowdown"]) y += 4;
  if (keys["a"] || keys["arrowleft"]) x -= 4;
  if (keys["d"] || keys["arrowright"]) x += 4;

  x = Math.max(0, Math.min(gameArea.offsetWidth - 50, x));
  y = Math.max(0, Math.min(gameArea.offsetHeight - 50, y));

  hero.style.left = x + "px";
  hero.style.top = y + "px";

  const med = document.querySelector(".medicine");
  if (med && !isGameOver) {
    const heroRect = hero.getBoundingClientRect();
    const medRect = med.getBoundingClientRect();
    if (
      heroRect.left < medRect.right &&
      heroRect.right > medRect.left &&
      heroRect.top < medRect.bottom &&
      heroRect.bottom > medRect.top
    ) {
      updateHealth(health + 30);
      med.remove();
    }
  }
}

gameArea.addEventListener("click", (e) => {
  if (bullets <= 0 || isGameOver) return;

  shootSound.play();
  updateBullets(bullets - 1);

  const bullet = document.createElement("div");
  bullet.classList.add("bullet");

  const rect = gameArea.getBoundingClientRect();
  const startX = x + 25;
  const startY = y + 25;
  const endX = e.clientX - rect.left;
  const endY = e.clientY - rect.top;

  bullet.style.left = startX + "px";
  bullet.style.top = startY + "px";
  gameArea.appendChild(bullet);

  const dx = endX - startX;
  const dy = endY - startY;
  const distance = Math.hypot(dx, dy);
  const speed = 8;
  const steps = distance / speed;

  let i = 0;
  const interval = setInterval(() => {
    bullet.style.left = startX + (dx / steps) * i + "px";
    bullet.style.top = startY + (dy / steps) * i + "px";

    document.querySelectorAll(".zombie").forEach((zombie) => {
      const bRect = bullet.getBoundingClientRect();
      const zRect = zombie.getBoundingClientRect();
      if (
        bRect.left < zRect.right &&
        bRect.right > zRect.left &&
        bRect.top < zRect.bottom &&
        bRect.bottom > zRect.top
      ) {
        zombie.remove();
        bullet.remove();
        score += 10;
        scoreDisplay.textContent = score;
        clearInterval(interval);
      }
    });

    i++;
    if (i > steps) {
      bullet.remove();
      clearInterval(interval);
    }
  }, 20);
});

setInterval(() => {
  if (isGameOver) return;
  const zombie = document.createElement("img");
  zombie.src = "assests/zombie.png";
  zombie.className = "zombie";
  zombie.style.left = Math.random() * 750 + "px";
  zombie.style.top = Math.random() * 450 + "px";
  gameArea.appendChild(zombie);
}, 2000);

setInterval(() => {
  if (isGameOver) return;
  document.querySelectorAll(".zombie").forEach((zombie) => {
    const zx = parseFloat(zombie.style.left);
    const zy = parseFloat(zombie.style.top);
    const dx = x - zx;
    const dy = y - zy;
    const dist = Math.hypot(dx, dy);
    zombie.style.left = zx + (dx / dist) * 1 + "px";
    zombie.style.top = zy + (dy / dist) * 1 + "px";

    const heroRect = hero.getBoundingClientRect();
    const zRect = zombie.getBoundingClientRect();
    if (
      heroRect.left < zRect.right &&
      heroRect.right > zRect.left &&
      heroRect.top < zRect.bottom &&
      heroRect.bottom > zRect.top
    ) {
      updateHealth(health - 0.5);
    }
  });
}, 50);

setInterval(() => {
  if (health < 70 && !document.querySelector(".medicine")) {
    const med = document.createElement("img");
    med.src = "assests/medicine.png";
    med.className = "medicine";
    med.style.left = Math.random() * 750 + "px";
    med.style.top = Math.random() * 450 + "px";
    gameArea.appendChild(med);
  }
}, 2000);

setInterval(moveHero, 20);

function gameOver() {
  isGameOver = true;
  restartBtn.style.display = "inline-block";
  alert("💀 Game Over! Your hero has died.");
}