// 获取画布和上下文
const canvas = document.getElementById('game-board');
const ctx = canvas.getContext('2d');

// 获取按钮和分数元素
const startBtn = document.getElementById('start-btn');
const pauseBtn = document.getElementById('pause-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const speedSlider = document.getElementById('speed-slider');
const speedValue = document.getElementById('speed-value');

// 游戏参数
const gridSize = 20; // 网格大小
const tileCount = canvas.width / gridSize; // 网格数量

// 游戏状态
let gameRunning = false;
let gamePaused = false;
let gameOver = false;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;

// 蛇的初始位置和速度
let snake = [
    { x: 10, y: 10 } // 蛇头位置
];
let velocityX = 0;
let velocityY = 0;
let speed = 5; // 游戏速度，默认中等
let baseSpeed = 5; // 基础速度值

// 速度描述映射
const speedDescriptions = {
    1: '极慢',
    2: '很慢',
    3: '慢',
    4: '中低',
    5: '中等',
    6: '中高',
    7: '快',
    8: '很快',
    9: '极快',
    10: '超快'
};

// 食物位置
let food = generateFood();

// 更新高分显示
highScoreElement.textContent = highScore;

// 更新速度显示
speedSlider.value = baseSpeed;
speedValue.textContent = speedDescriptions[baseSpeed];

// 监听速度滑块变化
speedSlider.addEventListener('input', function() {
    baseSpeed = parseInt(this.value);
    speed = baseSpeed;
    speedValue.textContent = speedDescriptions[baseSpeed];
});

// 游戏主循环
function gameLoop() {
    if (gameOver) {
        return;
    }

    if (gameRunning && !gamePaused) {
        setTimeout(function() {
            clearCanvas();
            moveSnake();
            checkCollision();
            drawFood();
            drawSnake();
            
            // 继续游戏循环
            requestAnimationFrame(gameLoop);
        }, 1000 / speed);
    } else if (!gameOver) {
        // 如果游戏暂停但未结束，继续请求动画帧
        requestAnimationFrame(gameLoop);
    }
}

// 清除画布
function clearCanvas() {
    ctx.fillStyle = '#e8f5e9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线（可选）
    ctx.strokeStyle = '#d0e8d0';
    ctx.lineWidth = 0.5;
    
    for (let i = 0; i <= tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
}

// 绘制蛇
function drawSnake() {
    snake.forEach((segment, index) => {
        // 蛇头使用不同颜色
        if (index === 0) {
            ctx.fillStyle = '#388E3C';
        } else {
            ctx.fillStyle = '#4CAF50';
        }
        
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
        
        // 添加蛇眼睛（仅在蛇头上）
        if (index === 0) {
            ctx.fillStyle = 'white';
            
            // 根据移动方向调整眼睛位置
            if (velocityX === 1) { // 向右
                ctx.fillRect((segment.x * gridSize) + gridSize - 7, (segment.y * gridSize) + 4, 3, 3);
                ctx.fillRect((segment.x * gridSize) + gridSize - 7, (segment.y * gridSize) + gridSize - 7, 3, 3);
            } else if (velocityX === -1) { // 向左
                ctx.fillRect((segment.x * gridSize) + 4, (segment.y * gridSize) + 4, 3, 3);
                ctx.fillRect((segment.x * gridSize) + 4, (segment.y * gridSize) + gridSize - 7, 3, 3);
            } else if (velocityY === -1) { // 向上
                ctx.fillRect((segment.x * gridSize) + 4, (segment.y * gridSize) + 4, 3, 3);
                ctx.fillRect((segment.x * gridSize) + gridSize - 7, (segment.y * gridSize) + 4, 3, 3);
            } else if (velocityY === 1) { // 向下
                ctx.fillRect((segment.x * gridSize) + 4, (segment.y * gridSize) + gridSize - 7, 3, 3);
                ctx.fillRect((segment.x * gridSize) + gridSize - 7, (segment.y * gridSize) + gridSize - 7, 3, 3);
            } else { // 默认（游戏开始前）
                ctx.fillRect((segment.x * gridSize) + gridSize - 7, (segment.y * gridSize) + 4, 3, 3);
                ctx.fillRect((segment.x * gridSize) + gridSize - 7, (segment.y * gridSize) + gridSize - 7, 3, 3);
            }
        }
    });
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = '#FF5722';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2,
        food.y * gridSize + gridSize / 2,
        gridSize / 2 - 2,
        0,
        Math.PI * 2
    );
    ctx.fill();
    
    // 添加食物高光效果
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(
        food.x * gridSize + gridSize / 2 - 2,
        food.y * gridSize + gridSize / 2 - 2,
        gridSize / 6,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

// 移动蛇
function moveSnake() {
    // 创建新的蛇头
    const head = { x: snake[0].x + velocityX, y: snake[0].y + velocityY };
    
    // 将新蛇头添加到蛇身体的前面
    snake.unshift(head);
    
    // 检查是否吃到食物
    if (head.x === food.x && head.y === food.y) {
        // 增加分数
        score += 10;
        scoreElement.textContent = score;
        
        // 更新最高分
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // 生成新的食物
        food = generateFood();
        
        // 根据基础速度设置，可能增加速度
        if (score % 30 === 0 && baseSpeed > 5) {
            // 只有当用户设置的基础速度大于中等时，才随分数增加速度
            speed += 1;
        }
    } else {
        // 如果没有吃到食物，移除蛇尾
        snake.pop();
    }
}

// 检查碰撞
function checkCollision() {
    const head = snake[0];
    
    // 检查是否撞墙
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        endGame();
        return;
    }
    
    // 检查是否撞到自己的身体
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            endGame();
            return;
        }
    }
}

// 生成食物
function generateFood() {
    let newFood;
    let foodOnSnake;
    
    // 确保食物不会生成在蛇身上
    do {
        foodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * tileCount),
            y: Math.floor(Math.random() * tileCount)
        };
        
        // 检查食物是否在蛇身上
        for (let i = 0; i < snake.length; i++) {
            if (newFood.x === snake[i].x && newFood.y === snake[i].y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    return newFood;
}

// 游戏结束
function endGame() {
    gameOver = true;
    gameRunning = false;
    
    // 显示游戏结束信息
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.font = '30px Arial';
    ctx.fillStyle = 'white';
    ctx.textAlign = 'center';
    ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.font = '20px Arial';
    ctx.fillText(`最终得分: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
    ctx.fillText('按"重新开始"按钮再玩一次', canvas.width / 2, canvas.height / 2 + 50);
    
    // 更新按钮状态
    startBtn.disabled = true;
    pauseBtn.disabled = true;
    restartBtn.disabled = false;
}

// 重置游戏
function resetGame() {
    snake = [{ x: 10, y: 10 }];
    velocityX = 0;
    velocityY = 0;
    speed = baseSpeed; // 使用用户设置的基础速度
    score = 0;
    scoreElement.textContent = '0';
    food = generateFood();
    gameOver = false;
    gamePaused = false;
    
    // 更新按钮状态
    startBtn.disabled = false;
    pauseBtn.disabled = true;
    restartBtn.disabled = false;
    
    // 清除画布
    clearCanvas();
    drawSnake();
    drawFood();
}

// 键盘控制
document.addEventListener('keydown', function(event) {
    // 如果游戏未运行或已暂停，忽略键盘输入
    if (!gameRunning || gamePaused) {
        return;
    }
    
    // 防止蛇反向移动（不能直接掉头）
    switch (event.key) {
        case 'ArrowUp':
            if (velocityY !== 1) { // 如果不是向下移动
                velocityX = 0;
                velocityY = -1;
            }
            break;
        case 'ArrowDown':
            if (velocityY !== -1) { // 如果不是向上移动
                velocityX = 0;
                velocityY = 1;
            }
            break;
        case 'ArrowLeft':
            if (velocityX !== 1) { // 如果不是向右移动
                velocityX = -1;
                velocityY = 0;
            }
            break;
        case 'ArrowRight':
            if (velocityX !== -1) { // 如果不是向左移动
                velocityX = 1;
                velocityY = 0;
            }
            break;
    }
});

// 按钮事件监听器
startBtn.addEventListener('click', function() {
    if (!gameRunning && !gameOver) {
        gameRunning = true;
        gamePaused = false;
        
        // 如果蛇还没有开始移动，设置初始方向
        if (velocityX === 0 && velocityY === 0) {
            velocityX = 1; // 默认向右移动
            velocityY = 0;
        }
        
        // 更新按钮状态
        startBtn.disabled = true;
        pauseBtn.disabled = false;
        
        // 开始游戏循环
        gameLoop();
    }
});

pauseBtn.addEventListener('click', function() {
    if (gameRunning && !gameOver) {
        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? '继续' : '暂停';
        
        if (!gamePaused) {
            // 如果从暂停状态恢复，继续游戏循环
            gameLoop();
        }
    }
});

restartBtn.addEventListener('click', function() {
    resetGame();
});

// 初始化游戏
resetGame();

// 添加触摸控制（适用于移动设备）
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener('touchstart', function(event) {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
    event.preventDefault();
});

canvas.addEventListener('touchmove', function(event) {
    if (!gameRunning || gamePaused) {
        return;
    }
    
    const touchEndX = event.touches[0].clientX;
    const touchEndY = event.touches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // 确定滑动方向（水平或垂直）
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // 水平滑动
        if (deltaX > 0 && velocityX !== -1) { // 向右滑动且不是向左移动
            velocityX = 1;
            velocityY = 0;
        } else if (deltaX < 0 && velocityX !== 1) { // 向左滑动且不是向右移动
            velocityX = -1;
            velocityY = 0;
        }
    } else {
        // 垂直滑动
        if (deltaY > 0 && velocityY !== -1) { // 向下滑动且不是向上移动
            velocityX = 0;
            velocityY = 1;
        } else if (deltaY < 0 && velocityY !== 1) { // 向上滑动且不是向下移动
            velocityX = 0;
            velocityY = -1;
        }
    }
    
    // 更新触摸起始点
    touchStartX = touchEndX;
    touchStartY = touchEndY;
    
    event.preventDefault();
});