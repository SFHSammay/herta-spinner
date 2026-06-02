/****************************************/
// Part 1: Setting up the necessary Game variables
/****************************************/

// Game canvas and drawing
let canvas;
let ctx;

// Time countdown and score reward
let score = 0;
let time = 60;
let timeInterval;

// Player Gif input info (frames)
// Consist of (1) basic size, position of player, (2) Frame setting variables
// The first 6 frames are used for moving left, the latter 6 are used for moving right.
const player = {
  x: 175,
  y: 450,
  width: 50,
  height: 50
};
const playerFrames = [];
let currentFrameIndex = 0;
const totalFrames = 12;
let frameDirRight = false;
let frameIndexBuff = 6;

// Player Gif spin speed
const spinInterval = 100;
const spinIndex = [10, 100, 1000];
let spinIntervalID;
let currentIntervalIndex = 1;

// Player Gif size
const playerSize = [25, 50, 100, 150];
let currentPlayerSizeIndex = 1;

// Objects info (classification)
const itemsCaught = {
  credit: 0,
  jade: 0,
  normalTrash: 0,
  goldTrash: 0,
  trashCan: 0
};

// Mouse control
let isMouseDown = false;
let startPosition = { x: 0, y: 0 };

// Canvas
let gameCanvas;
let startButton;
let isGameStarted = false;
let isGameOver = false;
let isCountingScore = false; 

// Game consistency variables (Object dropping mechanism)
let isObjectDropping = false;
let currentObject = null;

//Sound Default
let playSet1 = true;
const bgmHome = document.getElementById("bgm-home");
const bgmGame1 = document.getElementById("bgm-game-1");
const bgmGame2 = document.getElementById("bgm-game-2");
const bgmOverW1 = document.getElementById("bgm-over-w1");
const bgmOverL1 = document.getElementById("bgm-over-l1");
const bgmOverW2 = document.getElementById("bgm-over-w2");
const bgmOverL2 = document.getElementById("bgm-over-l2");
const soundKuruG1 = document.getElementById("kuru-g1");
const soundKuruB1 = document.getElementById("kuru-b1");
const soundKuruG2 = document.getElementById("kuru-g2");
const soundKuruB2 = document.getElementById("kuru-b2");
const soundPlay = document.getElementById("play");
let bgmGame = bgmGame1;
let bgmOverW = bgmOverW1;
let bgmOverL = bgmOverL1;
let soundKuruG = soundKuruG1;
let soundKuruB = soundKuruB1;

/****************************************/
// Part 2: Canvas, Player, Objects(Block) settings
/****************************************/

// Function to initialize the game canvas
function initCanvas() {
  canvas = document.getElementById("game-canvas");
  ctx = canvas.getContext("2d");
  canvas.width = 400;
  canvas.height = 500;
  canvas.style.margin = "0 auto";
}

// Functions to load player into canvas

// (1) Load the player Gif (frame by frame)
function loadPlayerFrames() {
  for (let i = 1; i <= totalFrames; i++) {
    const frame = new Image();
    frame.src = "image/kurukuru/" + i + ".png";
    playerFrames.push(frame);
  }
}

// (2) Update the player frame
// Main idea: since the frame needs to have the effect of looping,
// rotate back to frame 0 or 7 when the last frame is reached.
// Based on the direction of player, the frames looping are either from 1 ~ 6, or 7 ~ 12.
// The reason that this part can't simply read frames form 1 ~ 6 in one direction and 6 ~ 1 in the other, 
// is that the spinning effect would diminish, and the player wouldn't look as great. 
function updatePlayerFrame() {
  currentFrameIndex++;
  if(frameDirRight === false) {
    if (currentFrameIndex >= 6) {
      currentFrameIndex = 0;
    }
  }
  else{
    if(currentFrameIndex < 7 || currentFrameIndex >= 12){
      currentFrameIndex = 7;
    }
  }
  const frame = playerFrames[currentFrameIndex];
}

// (3) Draw the player actually
function drawPlayer(player) {
  const img = playerFrames[currentFrameIndex];
  const playerX = player.x;
  const playerY = player.y;
  const playerWidth = player.width;
  const playerHeight = player.height;
  ctx.drawImage(img, playerX, playerY, playerWidth, playerHeight);
}

// Function to create an object (block) and its actions
// Main idea: For simplicity, I first created my objects using blocks,
// then fit the proper images (skins) over the blocks afterwards.
function createBlock(player) {
  if(isObjectDropping) {
    return;
  }
  // (1) Initialization and attribute setting
  // Setting local variables,
  // including temperate holder blocks, probability of occurrence, and related variables
  const colors = ["red", "green", "blue", "yellow", "purple"];
  const probabilities = [0.1, 0.3, 0.35, 0.2, 0.05];

  let random = Math.random();
  let colorIndex = -1;

  // Determine the color of the block based on probabilities
  for (let i = 0; i < probabilities.length; i++) {
    random -= probabilities[i];
    if (random <= 0) {
      colorIndex = i;
      break;
    }
  }
  // Error handling (avoidance)
  if (colorIndex === -1) {
    colorIndex = probabilities.length - 1;
  }
  // Color setting
  const randomColor = colors[colorIndex];

  // (2) Movement and event handling
  // Initialization of starting (x, y), random on x, fixed on y
  let x = Math.floor(Math.random() * (canvas.width - 50));
  let y = -50;

  // Update block position (Dropping)
  const interval = setInterval(function () {
    y += 4;

    // End game condition
    if (time <= 0) {
      clearInterval(interval);
      clearInterval(timeInterval);
      endGame();
    }

    if (y > canvas.height) {
      // Block missed
      clearInterval(interval);
      isObjectDropping = false;
      currentObject = null;

    } 
    else if (y >= player.y + Math.pow((1.8 * currentPlayerSizeIndex), 2)) {
      // Check for collision with player
      //console.log(player.y);
      if (
        x + 15 >= player.x &&
        x <= player.x + player.width - 15 &&
        y >= player.y &&
        y <= player.y + player.height
      ) {
        // Block caught (All cases)
        clearInterval(interval);
        isObjectDropping = false;
        currentObject = null;

        if (isCountingScore) {
          if (randomColor === "yellow") {
            playKuru(playSet1, 1);
            score += 10;
            itemsCaught.credit++;
            updateCatchCount();
          } 
          else if (randomColor === "purple") {
            playKuru(playSet1, 1);
            score += 100;
            itemsCaught.jade++;
            updateCatchCount();
          } 
          else if (randomColor === "green") {
            playKuru(playSet1, 2);
            score -= 5;
            itemsCaught.normalTrash++;
            updateCatchCount();
          } 
          else if (randomColor === "blue") {
            playKuru(playSet1, 1);
            score += 5;
            itemsCaught.goldTrash++;
            updateCatchCount();
          } 
          else if (randomColor === "red") {
            playKuru(playSet1, 2);
            score -= 50;
            itemsCaught.trashCan++;
            updateCatchCount();
          }
        }

        updateScore();
      }
    }

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw player
    drawPlayer(player);

    // Actually setting images to blocks
    if (randomColor === "red") {
      const img = new Image();
      img.src = "image/trash3.png";
      ctx.drawImage(img, x, y, 30, 30);
    }
    if (randomColor === "green") {
      const img = new Image();
      img.src = "image/trash1.png";
      ctx.drawImage(img, x, y, 30, 30);
    }
    if (randomColor === "blue") {
      const img = new Image();
      img.src = "image/trash2.png";
      ctx.drawImage(img, x, y, 30, 30);
    }
    if (randomColor === "yellow") {
      const img = new Image();
      img.src = "image/credit.png";
      ctx.drawImage(img, x, y, 30, 30);
    }
    if (randomColor === "purple") {
      const img = new Image();
      img.src = "image/jade.png";
      ctx.drawImage(img, x, y, 30, 30);
    }
  }, 0);

  currentObject = interval;
  isObjectDropping = true;
}

/****************************************/
// Part 3: Catch count, Score, Timer, Sound settings
/****************************************/

// Catch count display
function updateCatchCount() {
  const creditElement = document.getElementById("credit-count");
  const jadeElement = document.getElementById("jade-count");
  const normalTrashElement = document.getElementById("normal-trash-count");
  const goldTrashElement = document.getElementById("gold-trash-count");
  const trashCanElement = document.getElementById("trash-can-count");

  creditElement.textContent = "Credit: " + itemsCaught.credit;
  jadeElement.textContent = "Jade: " + itemsCaught.jade;
  normalTrashElement.textContent = "Normal Trash: " + itemsCaught.normalTrash;
  goldTrashElement.textContent = "Gold Trash: " + itemsCaught.goldTrash;
  trashCanElement.textContent = "Trash Can: " + itemsCaught.trashCan;
}

// Score display
function updateScore() {
  const scoreElement = document.getElementById("score");
  scoreElement.textContent = "Score: " + score;
}

// Timer display
function updateTimer() {
  const timerElement = document.getElementById("timer");
  timerElement.textContent = "Time: " + time + "s";
}

//Sound controller Setting
function playbgmGame() {
  if(playSet1){
    stopbgmGame2();
    playbgmGame1();
  }
  else{
    stopbgmGame1();
    playbgmGame2();
  }
}

function playbgmOver() {
  stopbgmGame1();
  stopbgmGame2();
  if(playSet1) {
    if(score < 50) {
      playbgmOverL1();
    }
    else{
      playbgmOverW1();
    }
  }
  else{
    if (score < 50) {
      playbgmOverL2();
    }
    else{
      playbgmOverW2();
    }
  }
}

function playKuru(set, event) {
  if(set === true && event === 1){
    playKuruG1();
  }
  else if (set === true && event === 2) {
    playKuruB1();
  }
  else if(set === false && event === 1){
    playKuruG2();
  }
  else{
    playKuruB2();
  }
}

// Play or stop specific sound
function playbgmHome() {
  bgmHome.loop = true;
  bgmHome.play();
}
function playbgmGame1() {
  bgmGame1.loop = true;
  bgmGame1.play();
}
function playbgmGame2() {
  bgmGame2.loop = true;
  bgmGame2.volume = 0.2;
  bgmGame2.play();
}
function playbgmOverW1() {
  bgmOverW1.loop = true;
  bgmGame2.volume = 0.3;
  bgmOverW1.play();
}
function playbgmOverL1() {
  bgmOverL1.loop = true;
  bgmOverL1.volume = 0.25;
  bgmOverL1.play();
}
function playbgmOverW2() {
  bgmOverW2.loop = true;
  bgmOverW2.play();
}
function playbgmOverL2() {
  bgmOverL2.loop = true;
  bgmOverL2.play();
}
function playKuruG1() {
  soundKuruG1.volume = 0.3;
  soundKuruG1.play();
}
function playKuruB1() {
  soundKuruB1.play();
}
function playKuruG2() {
  soundKuruG2.play();
}
function playKuruB2() {
  soundKuruB2.play();
}
function playPlay() {
  soundPlay.play();
}

function stopbgmHome() {
  bgmHome.loop = false;
  bgmHome.pause();
  bgmHome.currentTime = 0;
}
function stopbgmGame1() {
  bgmGame1.loop = false;
  bgmGame1.pause();
  bgmGame1.currentTime = 0;
}
function stopbgmGame2() {
  bgmGame2.loop = false;
  bgmGame2.pause();
  bgmGame2.currentTime = 0;
}
function stopbgmOverW1() {
  bgmOverW1.loop = false;
  bgmOverW1.pause();
  bgmOverW1.currentTime = 0;
}
function stopbgmOverL1() {
  bgmOverL1.loop = false;
  bgmOverL1.pause();
  bgmOverL1.currentTime = 0;
}
function stopbgmOverW2() {
  bgmOverW2.loop = false;
  bgmOverW2.pause();
  bgmOverW2.currentTime = 0;
}
function stopbgmOverL2() {
  bgmOverL2.loop = false;
  bgmOverL2.pause();
  bgmOverL2.currentTime = 0;
}

/****************************************/
// Part 4: Movements, Actions handling
/****************************************/

// Move the player left or right
// Movement of player can be: 
// Left-> A or LEFT key, Right -> D or RIGHT key
// Mouse event -> CLICK and DRAG 
function movePlayer(event, player) {
  const playerX = player.x;

  // LEFT key -> 37, A -> 65 
  if ((event.keyCode === 37 || event.keyCode === 65) && playerX > 0 && isObjectDropping === true) {
    frameDirRight = false;
    player.x -= 15;
  } 
  // RIGHT key -> 39, D -> 68
  else if ((event.keyCode === 39 || event.keyCode === 68) && playerX < canvas.width - player.width && isObjectDropping === true) {
    frameDirRight = true;
    player.x += 15;
  } 
  // Check if it's a mousemove event to avoid the keyboard/mouse events conflicts
  else if (
    event.type === "mousemove" && 
    mouseX >= playerX &&
    mouseX <= playerX + player.width && 
    mouseY >= player.y && 
    mouseY <= player.y + player.height) {

      //Mouse hover movement
      player.x = mouseX - player.width / 2;
      player.y = mouseY - player.height / 2;
  }

  if ((event.keyCode === 81) && playerX > 0) {
    endGame();
  }
}

// Actually handling mouse movements
// Since the action controlling the movement is Click & Drag, 
// we need to use  (mouse down -> mouse move -> mouse up) to control our action. 
function handleMouseDown(event) {
  isMouseDown = true;
  startPosition.x = event.clientX;
  startPosition.y = event.clientY;
}

function handleMouseUp() {
  isMouseDown = false;
}

function handleMouseMove(event) {
  if (isMouseDown) {
    const deltaX = event.clientX - startPosition.x;

    // Move right
    if (deltaX > 0 && player.x < canvas.width - player.width) {
      player.x += 10;
    } 
    // Move left
    else if (deltaX < 0 && player.x > 0) {
      player.x -= 10;
    }

    // Only alter x value.
    startPosition.x = event.clientX;
  }
}

// Function to handle the spin speed of player
// There are 3 speed to choose: 10, 100, 1000 (ms). (Default: 100 ms).
// The selection of speed is by key 1 and key 2.
// Key 1 for decreasing speed index (making player spin faster), 
// key 2 for increasing speed index (making player spin slower).
// Main idea of code: Player calls spinSpeed() with key events, 
// spinSpeed calls for update in new speed, 
// and actually updating with the altercation of time interval. 
function spinSpeed(event) {
  if (event.key === "1") {
    if (currentIntervalIndex > 0) {
      currentIntervalIndex--;
      updateIntervals();
    }
  } else if (event.key === "2") {
    if (currentIntervalIndex < spinIndex.length - 1) {
      currentIntervalIndex++;
      updateIntervals();
    }
  }
}

// Function to update the spin intervals
function updateIntervals() {
  clearInterval(spinIntervalID);

  spinIntervalID = setInterval(function() {
    updatePlayerFrame();
  }, spinIndex[currentIntervalIndex]);
  console.log("Current Spin Interval: " + spinIndex[currentIntervalIndex] + "ms");
}

// Function to handle the player's actual size (x by x)
// There are 4 sizes to choose: 25, 50, 100, 150 (px). (Default: 50 px).
// The selection of speed is by key 3 and key 4.
// Key 3 for increasing speed index (making player bigger), 
// key 4 for decreasing speed index (making player smaller).
// Main idea of code: Player calls adjustPlayerSize() with key events, 
// adjustPlayerSize() calls for update in new size, 
// and actually updating with the help of calling for playerSizeIndex. 
// This part calls for the attention for the changed y-index player.
// If not handled carefully, player may be in a position outside of canvas.
function updatePlayerSize() {
  player.width = playerSize[currentPlayerSizeIndex];
  player.height = playerSize[currentPlayerSizeIndex];
}

// Adjust player size
function adjustPlayerSize(event) {
  if (event.key === "3") {
    if (currentPlayerSizeIndex < playerSize.length - 1) {
      currentPlayerSizeIndex++;
      // Calculate the new y by subtraction of [(new index) - (original index)] from current y.  
      player.y -= (playerSize[currentPlayerSizeIndex] - playerSize[currentPlayerSizeIndex - 1]);
      updatePlayerSize();
    }
  } else if (event.key === "4") {
    if (currentPlayerSizeIndex > 0) {
      currentPlayerSizeIndex--;
      // Calculate the new y by addition of [(original index) - (new index)] to current y. 
      player.y += (playerSize[currentPlayerSizeIndex + 1] - playerSize[currentPlayerSizeIndex]);
      updatePlayerSize();
    }
  }
}

// Function to handle the set of sound effect used
function adjustSound(event) {
  if (event.key === "5") {
    playSet1 = true;
    console.log("play Set 1.");
  } else if (event.key === "6") {
    playSet1 = false;
    console.log("play Set 2.");
  }
}

/****************************************/
// Part 5: Screens settings
/****************************************/

// Function to show the home screen
function showHomeScreen() {
  const homeScreen = document.getElementById("home-screen");
  homeScreen.style.display = "block";
  
  const startButton = document.getElementById("start-button");
  startButton.addEventListener("click", () => {
    playPlay();
    startGame();
  });

}

// Function to hide the home screen
function hideHomeScreen() {
  const homeScreen = document.getElementById("home-screen");
  homeScreen.style.display = "none";
}

// Function to show the game screen
function showGame() {
  const scoreTimeContainer = document.getElementById("score-time-container");
  scoreTimeContainer.style.display = "block";

  const canvasContainer = document.getElementById("canvas-container");
  canvasContainer.style.display = "block";

  const catchCount = document.getElementById("catch-count");
  catchCount.style.display = "block";
}

// Function to hide the game screen
function hideGame() {
  const scoreTimeContainer = document.getElementById("score-time-container");
  scoreTimeContainer.style.display = "none";

  const canvasContainer = document.getElementById("canvas-container");
  canvasContainer.style.display = "none";

  const catchCount = document.getElementById("catch-count");
  catchCount.style.display = "none";
}

// Function to show the game over screen
function showGameOverScreen() {
  const gameOverScreen = document.getElementById("game-over-screen");
  gameOverScreen.style.display = "block";
}

//Funciton to hide the game over screen
function hideGameOverScreen() {
  const gameOverScreen = document.getElementById("game-over-screen");
  gameOverScreen.style.display = "none";
}

// Function to start the game
function startGame() {
  const homeScreen = document.getElementById("home-screen");

  if (  homeScreen.style.display === "block"){
    hideHomeScreen();
  }

  showGame();
  initCanvas();
  loadPlayerFrames();
  createBlock(player);
  stopbgmHome();
  stopbgmOverL1();
  stopbgmOverL2();
  stopbgmOverW1();
  stopbgmOverW2();

  setInterval(function() {
    createBlock(player);
  }, 1000);

  spinIntervalID = setInterval(function(){
    updatePlayerFrame();
  }, spinInterval);

  window.addEventListener("keydown", function(event) {
    movePlayer(event, player);
  });
  window.addEventListener("keypress", function(event) {
    movePlayer(event, player);
  });
  window.addEventListener("keydown", spinSpeed);
  window.addEventListener("keydown",adjustPlayerSize);
  window.addEventListener("keydown",adjustSound);

  canvas.addEventListener("mousedown", handleMouseDown);
  canvas.addEventListener("mouseup", handleMouseUp);
  canvas.addEventListener("mousemove", handleMouseMove);
  // Initialize score and timer display
  
  timeInterval = setInterval(function(){
    if(!isGameOver){
      time--;
      playbgmGame();
      updateTimer();
      if (time <= 0) {
        endGame();
      }
    }
  }, 1000);

  isCountingScore = true;
  updateScore();
  updateTimer();
}

// Function to end the game
function endGame() {
  isGameOver = true;
  isCountingScore = false;
  showHomeScreen();
  stopbgmGame1();
  stopbgmGame2();
  
  clearInterval(spinIntervalID);
  clearInterval(timeInterval);
  window.removeEventListener("keydown", function(event) {
    movePlayer(event, player);
  });
  window.removeEventListener("keypress", function(event) {
    movePlayer(event, player);
  });
  window.removeEventListener("keydown", spinSpeed);
  window.removeEventListener("keydown", adjustPlayerSize);
  window.removeEventListener("keydown", adjustSound);
  canvas.removeEventListener("mousedown", handleMouseDown);
  canvas.removeEventListener("mouseup", handleMouseUp);
  canvas.removeEventListener("mousemove", handleMouseMove);

  //const gameOverScreen = document.getElementById("game-over-screen");
  const finalScoreElement = document.getElementById("final-score");
  const gameOverImage = document.getElementById("game-over-image");
  //const gameCanvas = document.getElementById("game-canvas");
  //const homeScreen = document.getElementById("home-screen");

  hideHomeScreen();
  hideGame();
  showGameOverScreen();
  finalScoreElement.textContent = "Final Score: " + score;
  //gameOverScreen.style.display = "block";
  //gameCanvas.style.display = "none";

  playbgmOver();
  if (score < 50) {
    gameOverImage.src = "image/hertadumb.jpg";
  }
  else{
    gameOverImage.src = "image/hertahappy.png";
  }

  const restartButton = document.getElementById("restart-button");
  restartButton.addEventListener("click", restartGame);

  score = 0;
  time = 60;
  itemsCaught.credit = 0;
  itemsCaught.goldTrash = 0;
  itemsCaught.jade = 0;
  itemsCaught.normalTrash = 0;
  itemsCaught.trashCan = 0;

  updateCatchCount();

  updateTimer();
}

// Function to restart game
function restartGame() {
  hideGameOverScreen();
  isGameOver = false;
  isCountingScore = true;
  // Reset player position and frame
  player.x = canvas.width / 2 - player.width / 2;
  player.y = canvas.height - player.height;
  currentFrameIndex = 0;
  player.img = playerFrames[currentFrameIndex];
  playPlay();
  startGame();
}

// Game initialization
window.onload = function() {
  showHomeScreen();
}
