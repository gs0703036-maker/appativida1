const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScore = document.getElementById('finalScore');
const restartButton = document.getElementById('restartButton');

// Game state
let gameState = 'start'; // 'start', 'playing', 'gameOver'

// Load images
const salamiImg = new Image();
salamiImg.src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><ellipse cx='50' cy='50' rx='45' ry='30' fill='%23E97451'/><circle cx='30' cy='40' r='5' fill='white'/><circle cx='60' cy='60' r='7' fill='white'/><circle cx='75' cy='45' r='4' fill='white'/></svg>`;

const forkImg = new Image();
forkImg.src = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 200'><rect x='20' y='0' width='10' height='100' fill='silver'/><path d='M10 100 C 10 150, 40 150, 40 100 L 40 120 L 10 120 Z' fill='silver'/><path d='M10 120 L 15 200 L 20 120 Z' fill='silver'/><path d='M20 120 L 25 200 L 30 120 Z' fill='silver'/><path d='M30 120 L 35 200 L 40 120 Z' fill='silver'/></svg>`;

// Player
const player = {
    x: 100,
    y: 150,
    width: 60,
    height: 40,
    velocityY: 0,
    gravity: 0.5,
    jump: -8
};

// Obstacles
const obstacles = [];
const obstacleWidth = 50;
const obstacleGap = 250;
let frameCount = 0;
let score = 0;

function drawPlayer() {
    ctx.drawImage(salamiImg, player.x - player.width / 2, player.y - player.height / 2, player.width, player.height);
}

function updatePlayer() {
    player.velocityY += player.gravity;
    player.y += player.velocityY;

    if (player.y + player.height / 2 > canvas.height || player.y - player.height / 2 < 0) {
        endGame();
    }
}

function drawObstacles() {
    for (const obstacle of obstacles) {
        ctx.save();
        ctx.translate(obstacle.x + obstacleWidth, obstacle.top);
        ctx.rotate(Math.PI);
        ctx.drawImage(forkImg, 0, 0, obstacleWidth, obstacle.top);
        ctx.restore();
        
        ctx.drawImage(forkImg, obstacle.x, canvas.height - obstacle.bottom, obstacleWidth, obstacle.bottom);
    }
}

function updateObstacles() {
    if (frameCount % 120 === 0) {
        const top = Math.random() * (canvas.height - obstacleGap - 100) + 50;
        const bottom = canvas.height - top - obstacleGap;
        obstacles.push({ x: canvas.width, top, bottom, scored: false });
    }

    for (const obstacle of obstacles) {
        obstacle.x -= 2;
    }

    if (obstacles.length > 0 && obstacles[0].x < -obstacleWidth) {
        obstacles.shift();
    }
}

function checkCollision() {
    for (const obstacle of obstacles) {
        if (
            player.x + player.width / 2 > obstacle.x &&
            player.x - player.width / 2 < obstacle.x + obstacleWidth &&
            (player.y - player.height / 2 < obstacle.top || player.y + player.height / 2 > canvas.height - obstacle.bottom)
        ) {
            endGame();
            return;
        }

        if (obstacle.x + obstacleWidth < player.x && !obstacle.scored) {
            score++;
            obstacle.scored = true;
        }
    }
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '40px "Arial Black", sans-serif';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 4;
    ctx.strokeText(`Score: ${score}`, 20, 50);
    ctx.fillText(`Score: ${score}`, 20, 50);
}

function startGame() {
    gameState = 'playing';
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    resetGame();
}

function endGame() {
    gameState = 'gameOver';
    finalScore.textContent = score;
    gameOverScreen.style.display = 'flex';
}

function resetGame() {
    player.y = 150;
    player.velocityY = 0;
    obstacles.length = 0;
    score = 0;
    frameCount = 0;
}

function gameLoop() {
    if (gameState === 'playing') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F8F8');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawPlayer();
        updatePlayer();

        drawObstacles();
        updateObstacles();

        checkCollision();
        drawScore();

        frameCount++;
    }

    requestAnimationFrame(gameLoop);
}

// Event Listeners
startScreen.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

document.addEventListener('click', (e) => {
    if (gameState === 'playing' && e.target !== restartButton) {
        player.velocityY = player.jump;
    }
});
document.addEventListener('touchend', (e) => {
    if (gameState === 'playing' && e.target !== restartButton) {
        player.velocityY = player.jump;
    }
});

// Initial setup
ctx.clearRect(0, 0, canvas.width, canvas.height);
const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
gradient.addColorStop(0, '#87CEEB');
gradient.addColorStop(1, '#E0F8F8');
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, canvas.width, canvas.height);
startScreen.style.display = 'flex';
gameLoop();