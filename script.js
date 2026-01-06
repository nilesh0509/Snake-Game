const board = document.querySelector('.board')
const startButton = document.querySelector('.btn-start')
const restartButton = document.querySelector('.btn-restart')
const modal = document.querySelector('.modal')
const startGame = document.querySelector('.start-game')
const gameOver = document.querySelector('.game-over')
const scoreElement = document.querySelector('#score')
const highScoreElement = document.querySelector('#high-score')
const timeElement = document.querySelector('#time')

const blockWidth = 50
const blockHeight = 50

let highScore = localStorage.getItem("highScore") || 0
highScoreElement.innerText = highScore

let score = 0
let time = "00-00"
let direction = "down"

let gameInterval = null
let timeInterval = null

const cols = Math.floor(board.clientWidth / blockWidth)
const rows = Math.floor(board.clientHeight / blockHeight)

const blocks = []

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < cols; col++) {
    const block = document.createElement("div")
    block.classList.add("block")
    board.appendChild(block)

    blocks[`${row}-${col}`] = block
  }
}

let snake = [{ x: 1, y: 3 }]
let food = {
  x: Math.floor(Math.random() * rows),
  y: Math.floor(Math.random() * cols)
}

function renderGame() {
  blocks[`${food.x}-${food.y}`].classList.add("food")

  const currentHead = snake[0]
  let newHead = {}

  if (direction === "up") {
    newHead = { x: currentHead.x - 1, y: currentHead.y }
  }
  if (direction === "down") {
    newHead = { x: currentHead.x + 1, y: currentHead.y }
  }
  if (direction === "left") {
    newHead = { x: currentHead.x, y: currentHead.y - 1 }
  }
  if (direction === "right") {
    newHead = { x: currentHead.x, y: currentHead.y + 1 }
  }

  if (newHead.x < 0 || newHead.x >= rows || newHead.y < 0 || newHead.y >= cols) {
    endGame()
    return
  }

  if (newHead.x === food.x && newHead.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food")

    food = {
      x: Math.floor(Math.random() * rows),
      y: Math.floor(Math.random() * cols)
    }

    snake.unshift(newHead)
    score++
    scoreElement.innerText = score

    if (score > highScore) {
      highScore = score
      highScoreElement.innerText = highScore
      localStorage.setItem("highScore", highScore)
    }

    return
  }

  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill")
  })

  snake.unshift(newHead)
  snake.pop()

  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`].classList.add("fill")
  })
}

startButton.addEventListener("click", () => {
  modal.style.display = "none"
  gameInterval = setInterval(renderGame, 300)

  timeInterval = setInterval(() => {
    let [min, sec] = time.split("-").map(Number)

    if (sec === 59) {
      min++
      sec = 0
    } else {
      sec++
    }

    time = `${min}-${sec}`
    timeElement.innerText = time
  }, 1000)
})

function endGame() {
  clearInterval(gameInterval)
  clearInterval(timeInterval)

  modal.style.display = "flex"
  startGame.style.display = "none"
  gameOver.style.display = "flex"
}

restartButton.addEventListener("click", () => {
  snake.forEach(segment => {
    blocks[`${segment.x}-${segment.y}`].classList.remove("fill")
  })

  blocks[`${food.x}-${food.y}`].classList.remove("food")

  snake = [{ x: 1, y: 3 }]
  direction = "down"
  score = 0
  time = "00-00"

  scoreElement.innerText = score
  timeElement.innerText = time

  food = {
    x: Math.floor(Math.random() * rows),
    y: Math.floor(Math.random() * cols)
  }

  modal.style.display = "none"

  gameInterval = setInterval(renderGame, 300)
})

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowUp" && direction !== "down") {
    direction = "up"
  }
  if (event.key === "ArrowDown" && direction !== "up") {
    direction = "down"
  }
  if (event.key === "ArrowLeft" && direction !== "right") {
    direction = "left"
  }
  if (event.key === "ArrowRight" && direction !== "left") {
    direction = "right"
  }
})
