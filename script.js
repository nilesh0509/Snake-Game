const board = document.querySelector(".board");
const startButton = document.querySelector(".btn-start");
const restartButton = document.querySelector(".btn-restart");
const modal = document.querySelector(".modal");
const startGame = document.querySelector(".start-game");
const gameOver = document.querySelector(".game-over");
const scoreElement = document.querySelector("#score");
const highScoreElement = document.querySelector("#high-score");
const timeElement = document.querySelector("#time");

const blockSize = 50;
const rows = Math.floor(board.clientHeight / blockSize);
const cols = Math.floor(board.clientWidth / blockSize);

let snake = [{ x: 1, y: 3 }];
let direction = "down";
let score = 0;
let time = "00-00";
let speed = 300;

let gameInterval = null;
let timeInterval = null;

let highScore = localStorage.getItem("highScore") || 0;
highScoreElement.innerText = highScore;

const blocks = [];

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div");
    block.classList.add("block");
    board.appendChild(block);
    blocks[`${row}-${col}`] = block;
  }
}

let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols),
};

function renderGame() {
  blocks[`${food.x}-${food.y}`].classList.add("food");
  const head = snake[0];
  let newHead = {};

  if (direction === "up") newHead = { x: head.x - 1, y: head.y };
  if (direction === "down") newHead = { x: head.x + 1, y: head.y };
  if (direction === "left") newHead = { x: head.x, y: head.y - 1 };
  if (direction === "right") newHead = { x: head.x, y: head.y + 1 };

  if (
    newHead.x < 0 ||
    newHead.x >= rows ||
    newHead.y < 0 ||
    newHead.y >= cols
  ) {
    endGame();
    return;
  }

  for (let i = 0; i < snake.length; i++) {
    if (newHead.x === snake[i].x && newHead.y === snake[i].y) {
      endGame();
      return;
    }
  }

  if (newHead.x === food.x && newHead.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols),
    };
    snake.unshift(newHead);
    score++;
    scoreElement.innerText = score;

    if (score % 5 === 0 && speed > 100) {
      speed -= 30;
      clearInterval(gameInterval);
      gameInterval = setInterval(renderGame, speed);
    }

    if (score > highScore) {
      highScore = score;
      highScoreElement.innerText = highScore;
      localStorage.setItem("highScore", highScore);
    }

    return;
  }

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });

  snake.unshift(newHead);
  snake.pop();

  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill");
  });
}

startButton.addEventListener("click", () => {
  modal.style.display = "none";
  gameInterval = setInterval(renderGame, speed);

  timeInterval = setInterval(() => {
    let [min, sec] = time.split("-").map(Number);

    if (sec === 59) {
      min++;
      sec = 0;
    } else {
      sec++;
    }

    time = `${min}-${sec}`;
    timeElement.innerText = time;
  }, 1000);
});

function endGame() {
  clearInterval(gameInterval);
  clearInterval(timeInterval);
  modal.style.display = "flex";
  startGame.style.display = "none";
  gameOver.style.display = "flex";
}

restartButton.addEventListener("click", () => {
  snake.forEach((segment) => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill");
  });
  blocks[`${food.x}-${food.y}`].classList.remove("food");
  snake = [{ x: 1, y: 3 }];
  direction = "down";
  score = 0;
  time = "00-00";
  speed = 300;
  scoreElement.innerText = score;
  timeElement.innerText = time;

  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols),
  };

  modal.style.display = "none";
  gameInterval = setInterval(renderGame, speed);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" && direction !== "down") direction = "up";
  if (e.key === "ArrowDown" && direction !== "up") direction = "down";
  if (e.key === "ArrowLeft" && direction !== "right") direction = "left";
  if (e.key === "ArrowRight" && direction !== "left") direction = "right";
});

let startX = 0;
let startY = 0;

board.addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
});

board.addEventListener("touchend", (e) => {
  let endX = e.changedTouches[0].clientX;
  let endY = e.changedTouches[0].clientY;

  let diffX = endX - startX;
  let diffY = endY - startY;

  if (Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX > 0 && direction !== "left") direction = "right";
    else if (diffX < 0 && direction !== "right") direction = "left";
  } else {
    if (diffY > 0 && direction !== "up") direction = "down";
    else if (diffY < 0 && direction !== "down") direction = "up";
  }
});
