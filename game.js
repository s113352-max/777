const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas to fullscreen
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// --- Game State ---
let score = 0;
let isGameOver = false;
let enemySpawnInterval;

// --- Game Objects ---
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 20,
    color: '#00aaff',
    speed: 5,
    angle: 0,
    health: 100,
    maxHealth: 100,
    dx: 0,
    dy: 0
};

const bullets = [];
const enemies = [];
const bulletSpeed = 7;
const enemySpeed = 2;

const mouse = {
    x: 0,
    y: 0
};

const keys = {
    w: false,
    a: false,
    s: false,
    d: false
};

// --- Drawing Functions ---
function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.rotate(player.angle);
    
    ctx.beginPath();
    ctx.moveTo(0, -player.radius);
    ctx.lineTo(-player.radius * 0.8, player.radius * 0.8);
    ctx.lineTo(player.radius * 0.8, player.radius * 0.8);
    ctx.closePath();
    
    ctx.fillStyle = player.color;
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(0, 0, player.radius * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    ctx.restore();
}

function drawBullets() {
    for (const bullet of bullets) {
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffdd00';
        ctx.fill();
    }
}

function drawEnemies() {
    for (const enemy of enemies) {
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
        ctx.fillStyle = enemy.color;
        ctx.fill();
    }
}

function drawGrid() {
    const gridSize = 50;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawUI() {
    // Score
    ctx.fillStyle = 'white';
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 20, 40);

    // Health Bar
    const barWidth = 200;
    const barHeight = 20;
    const barX = canvas.width - barWidth - 20;
    const barY = 20;

    ctx.fillStyle = '#444';
    ctx.fillRect(barX, barY, barWidth, barHeight);

    const healthWidth = (player.health / player.maxHealth) * barWidth;
    ctx.fillStyle = player.health > 50 ? '#00ff00' : player.health > 25 ? '#ffff00' : '#ff0000';
    ctx.fillRect(barX, barY, healthWidth, barHeight);
    ctx.strokeStyle = 'white';
    ctx.strokeRect(barX, barY, barWidth, barHeight);
}

function drawGameOver() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'white';
    ctx.font = '60px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 40);

    ctx.font = '30px sans-serif';
    ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    
    ctx.font = '20px sans-serif';
    ctx.fillText('Click to Restart', canvas.width / 2, canvas.height / 2 + 70);
}


// --- Game Logic ---
function updatePlayer() {
    player.dx = 0;
    player.dy = 0;

    if (keys.w) player.dy = -player.speed;
    if (keys.s) player.dy = player.speed;
    if (keys.a) player.dx = -player.speed;
    if (keys.d) player.dx = player.speed;

    if (player.dx !== 0 && player.dy !== 0) {
        player.dx /= Math.sqrt(2);
        player.dy /= Math.sqrt(2);
    }

    player.x += player.dx;
    player.y += player.dy;

    if (player.x - player.radius < 0) player.x = player.radius;
    if (player.x + player.radius > canvas.width) player.x = canvas.width - player.radius;
    if (player.y - player.radius < 0) player.y = player.radius;
    if (player.y + player.radius > canvas.height) player.y = canvas.height - player.radius;

    const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    player.angle = angle + Math.PI / 2;
}

function updateBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        const bullet = bullets[i];
        bullet.x += bullet.dx;
        bullet.y += bullet.dy;

        if (bullet.x < 0 || bullet.x > canvas.width || bullet.y < 0 || bullet.y > canvas.height) {
            bullets.splice(i, 1);
        }
    }
}

function spawnEnemies() {
    enemySpawnInterval = setInterval(() => {
        const radius = Math.random() * 20 + 10; // 10 to 30
        let x, y;

        if (Math.random() < 0.5) {
            x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius;
            y = Math.random() * canvas.height;
        } else {
            x = Math.random() * canvas.width;
            y = Math.random() < 0.5 ? 0 - radius : canvas.height + radius;
        }

        const color = `hsl(${Math.random() * 360}, 80%, 50%)`;
        
        enemies.push({ x, y, radius, color });
    }, 1500); // Spawn every 1.5 seconds
}

function updateEnemies() {
    for (const enemy of enemies) {
        const angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
        enemy.x += Math.cos(angle) * enemySpeed;
        enemy.y += Math.sin(angle) * enemySpeed;
    }
}

function checkCollisions() {
    // Bullet-Enemy collision
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        for (let j = bullets.length - 1; j >= 0; j--) {
            const bullet = bullets[j];
            const dist = Math.hypot(bullet.x - enemy.x, bullet.y - enemy.y);

            if (dist - enemy.radius - 5 < 1) { // 5 is bullet radius
                score += 10;
                enemies.splice(i, 1);
                bullets.splice(j, 1);
                break; // Move to next enemy
            }
        }
    }

    // Player-Enemy collision
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];
        const dist = Math.hypot(player.x - enemy.x, player.y - enemy.y);

        if (dist - enemy.radius - player.radius < 1) {
            player.health -= 20;
            enemies.splice(i, 1);
            if (player.health <= 0) {
                player.health = 0;
                isGameOver = true;
                clearInterval(enemySpawnInterval);
            }
        }
    }
}

function shoot() {
    const angle = Math.atan2(mouse.y - player.y, mouse.x - player.x);
    bullets.push({
        x: player.x,
        y: player.y,
        dx: Math.cos(angle) * bulletSpeed,
        dy: Math.sin(angle) * bulletSpeed
    });
}

function restartGame() {
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
    player.health = 100;
    score = 0;
    bullets.length = 0;
    enemies.length = 0;
    isGameOver = false;
    spawnEnemies();
    gameLoop();
}

// --- Game Loop ---
function gameLoop() {
    if (isGameOver) {
        drawGameOver();
        return;
    }

    ctx.fillStyle = 'rgba(26, 26, 42, 1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    
    updatePlayer();
    drawPlayer();

    updateEnemies();
    drawEnemies();
    
    updateBullets();
    drawBullets();

    checkCollisions();
    
    drawUI();

    requestAnimationFrame(gameLoop);
}

// --- Event Listeners ---
window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
});

window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
});

window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener('mousedown', (e) => {
    if (isGameOver) {
        restartGame();
    } else if (e.button === 0) {
        shoot();
    }
});

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
});

// --- Start Game ---
spawnEnemies();
gameLoop();