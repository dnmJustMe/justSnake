const board = document.getElementById("board");
const game = document.getElementById("game");
const page = document.getElementById("page");
const conteo = document.getElementById("conteo");
const scoreBoard = document.getElementById("scoreBoard");
const startButton = document.getElementById("startButton");
const startWelcome = document.getElementById("startWelcome");
const gameOverSign = document.getElementById("gameOver");
const scoreOpinion = document.getElementById("scoreOpinion");
const scoreSign = document.getElementById("score");
const highScore = document.getElementById("highScore");
const highScoreBoard = document.getElementById("highScoreBoard");
const playAgainButton = document.getElementById("playAgainButton");
const controlsLeft = document.getElementById("controlsLeft");
const controlsRight = document.getElementById("controlsRight");

const boardSize = 10;
const INITIAL_GAME_SPEED = 200;
const MIN_GAME_SPEED = 10;

let gameSpeed = INITIAL_GAME_SPEED;

const squareTypes = {
  emptySquare: 0,
  snakeSquare: 1,
  foodSquare: 2,
};

const directions = {
  ArrowUp: -10,
  ArrowDown: 10,
  ArrowRight: 1,
  ArrowLeft: -1,
};

const oppositeDirections = {
  ArrowUp: "ArrowDown",
  ArrowDown: "ArrowUp",
  ArrowLeft: "ArrowRight",
  ArrowRight: "ArrowLeft",
};

const headClasses = {
  ArrowRight: "movementHeadRight",
  ArrowLeft: "movementHeadLeft",
  ArrowDown: "movementHeadDown",
  ArrowUp: "movementHeadUp",
};

let snake;
let score;
let direction;
let boardSquares;
let emptySquares;
let moveInterval;

const isTouchDevice = () => "ontouchstart" in document.documentElement;

const drawSquare = (square, type) => {
  const [row, column] = square.split("");
  boardSquares[row][column] = squareTypes[type];

  const squareElement = document.getElementById(square);
  squareElement.setAttribute("class", `square ${type}`);

  if (type === "emptySquare") {
    emptySquares.push(square);
    return;
  }

  const emptySquareIndex = emptySquares.indexOf(square);
  if (emptySquareIndex !== -1) {
    emptySquares.splice(emptySquareIndex, 1);
  }
};

const getHeadType = () => {
  const headSquare = snake[snake.length - 1];
  const currentHeadPosition = Number(headSquare);
  const nextHeadPosition = currentHeadPosition + directions[direction];

  if (nextHeadPosition >= 0 && nextHeadPosition < boardSize * boardSize) {
    const [nextRow, nextColumn] = String(nextHeadPosition).padStart(2, "0").split("");
    if (boardSquares[nextRow][nextColumn] === squareTypes.foodSquare) {
      return "snakeSquareHeadOpen";
    }
  }

  const [headRow, headColumn] = headSquare.split("");
  if (boardSquares[headRow][headColumn] === squareTypes.foodSquare) {
    return "snakeSquareHeadOpen";
  }

  return "snakeSquareHead";
};

const drawTail = () => {
  if (snake.length < 2) {
    return;
  }

  const [tailRow, tailColumn] = snake[0].split("");
  const [nextTailRow, nextTailColumn] = snake[1].split("");

  if (tailRow === nextTailRow && tailColumn < nextTailColumn) {
    drawSquare(snake[0], "snakeSquareTail movementTailRight");
  } else if (tailRow === nextTailRow && tailColumn > nextTailColumn) {
    drawSquare(snake[0], "snakeSquareTail movementTailLeft");
  } else if (tailColumn === nextTailColumn && tailRow > nextTailRow) {
    drawSquare(snake[0], "snakeSquareTail movementTailUp");
  } else if (tailColumn === nextTailColumn && tailRow < nextTailRow) {
    drawSquare(snake[0], "snakeSquareTail movementTailDown");
  }
};

const drawBody = () => {
  for (let index = 1; index < snake.length - 1; index++) {
    const [prevRow, prevColumn] = snake[index - 1].split("");
    const [curRow, curColumn] = snake[index].split("");
    const [nextRow, nextColumn] = snake[index + 1].split("");

    if (prevRow === curRow && prevColumn < curColumn && curRow > nextRow) {
      drawSquare(snake[index], "snakeSquare movementSquareRightUp");
    } else if (prevRow === curRow && prevColumn < curColumn && curRow < nextRow) {
      drawSquare(snake[index], "snakeSquare movementSquareRightDown");
    } else if (prevRow === curRow && prevColumn > curColumn && curRow > nextRow) {
      drawSquare(snake[index], "snakeSquare movementSquareLeftUp");
    } else if (prevRow === curRow && prevColumn > curColumn && curRow < nextRow) {
      drawSquare(snake[index], "snakeSquare movementSquareLeftDown");
    } else if (prevColumn === curColumn && prevRow > curRow && curColumn < nextColumn) {
      drawSquare(snake[index], "snakeSquare movementSquareUpRight");
    } else if (prevColumn === curColumn && prevRow > curRow && curColumn > nextColumn) {
      drawSquare(snake[index], "snakeSquare movementSquareUpLeft");
    } else if (prevColumn === curColumn && prevRow < curRow && curColumn < nextColumn) {
      drawSquare(snake[index], "snakeSquare movementSquareDownRight");
    } else if (prevColumn === curColumn && prevRow < curRow && curColumn > nextColumn) {
      drawSquare(snake[index], "snakeSquare movementSquareDownLeft");
    }
  }
};

const drawSnake = () => {
  const headType = getHeadType();

  for (const square of snake) {
    drawSquare(square, "snakeSquare");
  }

  const headSquare = snake[snake.length - 1];
  drawSquare(headSquare, `${headType} ${headClasses[direction]}`);
  drawTail();
  drawBody();
};

const resetGameLoop = () => {
  clearInterval(moveInterval);
  moveInterval = setInterval(moveSnake, gameSpeed);
};

const moveSnake = () => {
  const newSquare = String(Number(snake[snake.length - 1]) + directions[direction]).padStart(2, "0");
  const [row, column] = newSquare.split("");

  if (
    Number(newSquare) < 0 ||
    Number(newSquare) >= boardSize * boardSize ||
    (direction === "ArrowRight" && column === "0") ||
    (direction === "ArrowLeft" && column === "9") ||
    boardSquares[row][column] === squareTypes.snakeSquare
  ) {
    gameOver();
    return;
  }

  snake.push(newSquare);

  if (boardSquares[row][column] === squareTypes.foodSquare) {
    addFood();
  } else {
    const emptySquare = snake.shift();
    drawSquare(emptySquare, "emptySquare");
  }

  drawSnake();
};

const createRandomFood = () => {
  const randomEmptySquare = emptySquares[Math.floor(Math.random() * emptySquares.length)];
  drawSquare(randomEmptySquare, "foodSquare");
};

const updateScore = () => {
  scoreBoard.innerText = score;

  if (score !== 0 && score < 20) {
    gameSpeed = Math.max(gameSpeed - 10, MIN_GAME_SPEED);
    resetGameLoop();
  }
};

const addFood = () => {
  score += 1;
  updateScore();
  createRandomFood();
};

const gameOver = () => {
  if (isTouchDevice()) {
    controlsLeft.style.display = "none";
    controlsRight.style.display = "none";
    page.style.flexDirection = "column";
  }

  const savedHighScore = Number(localStorage.highScore || 0);
  if (score > savedHighScore) {
    localStorage.highScore = score;
    scoreOpinion.innerText = "Felicidades, has logrado una nueva mejor puntuación!!!";
  } else {
    scoreOpinion.innerText = "Puedes hacerlo mejor...";
  }

  game.style.display = "none";
  gameOverSign.style.display = "flex";
  scoreSign.innerText = score;
  clearInterval(moveInterval);

  highScore.innerText = localStorage.highScore;
};

const setDirection = (newDirection) => {
  direction = newDirection;
};

const directionEvent = (key) => {
  if (directions[key.code] && oppositeDirections[direction] !== key.code) {
    setDirection(key.code);
  }
};

const setupTouchControls = () => {
  $("#down").click(() => setDirection("ArrowDown"));
  $("#up").click(() => setDirection("ArrowUp"));
  $("#right").click(() => setDirection("ArrowRight"));
  $("#left").click(() => setDirection("ArrowLeft"));
};

const createBoard = () => {
  const fragment = document.createDocumentFragment();

  boardSquares.forEach((row, rowIndex) => {
    row.forEach((_, columnIndex) => {
      const squareValue = `${rowIndex}${columnIndex}`;
      const squareElement = document.createElement("div");
      squareElement.setAttribute("class", "square emptySquare");
      squareElement.setAttribute("id", squareValue);
      fragment.appendChild(squareElement);
      emptySquares.push(squareValue);
    });
  });

  board.appendChild(fragment);
};

const setGame = () => {
  gameSpeed = INITIAL_GAME_SPEED;
  snake = ["00", "01", "02", "03"];
  score = 0;
  direction = "ArrowRight";
  boardSquares = Array.from({ length: boardSize }, () => new Array(boardSize).fill(squareTypes.emptySquare));
  board.innerHTML = "";
  emptySquares = [];
  createBoard();
};

const startCountdown = () => {
  conteo.style.display = "flex";

  setTimeout(() => {
    conteo.innerHTML = "3";
  }, 1000);

  setTimeout(() => {
    conteo.innerHTML = "2";
  }, 2000);

  setTimeout(() => {
    conteo.innerHTML = "1";
  }, 3000);

  setTimeout(() => {
    conteo.style.display = "none";
    conteo.innerHTML = "El juego empezará en...";
    resetGameLoop();
  }, 4000);
};

const startGame = () => {
  if (isTouchDevice()) {
    controlsLeft.style.display = "block";
    controlsRight.style.display = "block";
    page.style.flexDirection = "row";
  }

  game.style.display = "block";
  setGame();

  gameOverSign.style.display = "none";
  startWelcome.style.display = "none";
  startButton.style.display = "none";

  drawSnake();

  if (localStorage.highScore) {
    highScoreBoard.innerText = localStorage.highScore;
  }

  updateScore();
  createRandomFood();

  document.removeEventListener("keydown", directionEvent);
  document.addEventListener("keydown", directionEvent);

  clearInterval(moveInterval);
  startCountdown();
};

setupTouchControls();
startButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);
