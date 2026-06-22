const colors = ["red", "blue", "green", "yellow"];

let gameSequence = [];
let playerSequence = [];
let level = 0;
let started = false;

const levelDisplay = document.getElementById("level");
const startBtn = document.getElementById("startBtn");

/* Játék indítása */
startBtn.addEventListener("click", () => {
  if (!started) {
    started = true;
    nextLevel();
  }
});

/* Következő szint */
function nextLevel() {
  playerSequence = [];
  level++;
  levelDisplay.textContent = "Szint: " + level;

  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  gameSequence.push(randomColor);

  showSequence();
}

/* Sorozat megmutatása */
function showSequence() {
  let i = 0;

  const interval = setInterval(() => {
    const color = gameSequence[i];
    flash(color);
    i++;

    if (i >= gameSequence.length) {
      clearInterval(interval);
    }
  }, 800);
}

/* Szín villogtatása */
function flash(color) {
  const element = document.getElementById(color);
  element.classList.add("active");

  setTimeout(() => {
    element.classList.remove("active");
  }, 400);
}

/* Játékos kattintás */
document.querySelectorAll(".color").forEach(color => {
  color.addEventListener("click", () => {

    if (!started) return;

    const chosenColor = color.id;
    playerSequence.push(chosenColor);

    flash(chosenColor);

    checkAnswer(playerSequence.length - 1);
  });
});

/* Válasz ellenőrzése */
function checkAnswer(currentIndex) {
  if (playerSequence[currentIndex] !== gameSequence[currentIndex]) {
    gameOver();
    return;
  }

  if (playerSequence.length === gameSequence.length) {
    setTimeout(() => {
      nextLevel();
    }, 1000);
  }
}

/* Játék vége */
function gameOver() {
  alert("Vége! Elért szint: " + level);

  gameSequence = [];
  playerSequence = [];
  level = 0;
  started = false;
  levelDisplay.textContent = "Szint: 0";
}