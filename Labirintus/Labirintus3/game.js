/********************************************************************
 * MAZE GAME ENGINE - Vanilla JavaScript (Canvas)
 * ---------------------------------------------------------------
 * - Procedural maze generation (DFS backtracking)
 * - Grid-based movement
 * - Collision detection
 * - Basic game loop (requestAnimationFrame)
 * - Keyboard input handler
 *
 * Designed as a clean base for expansion (items, enemies, UI, etc.)
 ********************************************************************/

/***********************
 * 1. CANVAS SETUP
 ***********************/
const canvas = document.createElement("canvas");
document.body.appendChild(canvas);

const ctx = canvas.getContext("2d");

// Canvas size
canvas.width = 800;
canvas.height = 600;

/***********************
 * 2. GAME CONFIG
 ***********************/
const CONFIG = {
    cols: 25,          // maze width (cells)
    rows: 18,          // maze height (cells)
    cellSize: 30,      // pixel size of one cell
    playerSpeed: 4
};

/***********************
 * 3. GAME STATE
 ***********************/
const game = {
    grid: [],
    player: {
        x: 0,
        y: 0
    },
    start: { x: 0, y: 0 },
    goal: { x: 0, y: 0 }
};

/***********************
 * 4. CELL OBJECT
 ***********************/
function Cell(x, y) {
    this.x = x;
    this.y = y;

    // walls: top, right, bottom, left
    this.walls = [true, true, true, true];

    this.visited = false;
}

/***********************
 * 5. GRID INIT
 ***********************/
function initGrid() {
    game.grid = [];

    for (let y = 0; y < CONFIG.rows; y++) {
        let row = [];
        for (let x = 0; x < CONFIG.cols; x++) {
            row.push(new Cell(x, y));
        }
        game.grid.push(row);
    }
}

/***********************
 * 6. HELPERS
 ***********************/
function getCell(x, y) {
    if (
        x < 0 || y < 0 ||
        x >= CONFIG.cols ||
        y >= CONFIG.rows
    ) return undefined;

    return game.grid[y][x];
}

function randomNeighbor(cell) {
    const neighbors = [];

    const top = getCell(cell.x, cell.y - 1);
    const right = getCell(cell.x + 1, cell.y);
    const bottom = getCell(cell.x, cell.y + 1);
    const left = getCell(cell.x - 1, cell.y);

    if (top && !top.visited) neighbors.push(top);
    if (right && !right.visited) neighbors.push(right);
    if (bottom && !bottom.visited) neighbors.push(bottom);
    if (left && !left.visited) neighbors.push(left);

    if (neighbors.length === 0) return undefined;

    return neighbors[Math.floor(Math.random() * neighbors.length)];
}

/***********************
 * 7. REMOVE WALLS
 ***********************/
function removeWalls(a, b) {
    let dx = a.x - b.x;
    let dy = a.y - b.y;

    if (dx === 1) {
        a.walls[3] = false;
        b.walls[1] = false;
    } else if (dx === -1) {
        a.walls[1] = false;
        b.walls[3] = false;
    }

    if (dy === 1) {
        a.walls[0] = false;
        b.walls[2] = false;
    } else if (dy === -1) {
        a.walls[2] = false;
        b.walls[0] = false;
    }
}

/***********************
 * 8. MAZE GENERATION (DFS)
 ***********************/
function generateMaze() {
    let stack = [];

    let current = game.grid[0][0];
    current.visited = true;

    do {
        let next = randomNeighbor(current);

        if (next) {
            next.visited = true;

            stack.push(current);

            removeWalls(current, next);

            current = next;
        } else if (stack.length > 0) {
            current = stack.pop();
        }

    } while (stack.length > 0);
}

/***********************
 * 9. PLAYER SETUP
 ***********************/
function initPlayer() {
    game.player.x = 0;
    game.player.y = 0;

    game.start = { x: 0, y: 0 };
    game.goal = { x: CONFIG.cols - 1, y: CONFIG.rows - 1 };
}

/***********************
 * 10. INPUT HANDLING
 ***********************/
const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key] = true;
});

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});

/***********************
 * 11. MOVEMENT LOGIC
 ***********************/
function canMove(x, y, dir) {
    const cell = getCell(x, y);
    if (!cell) return false;

    // dir: 0 top, 1 right, 2 bottom, 3 left
    return !cell.walls[dir];
}

function updatePlayer() {
    let x = game.player.x;
    let y = game.player.y;

    const cell = getCell(x, y);

    if (keys["ArrowUp"] && !cell.walls[0]) game.player.y -= 1;
    if (keys["ArrowRight"] && !cell.walls[1]) game.player.x += 1;
    if (keys["ArrowDown"] && !cell.walls[2]) game.player.y += 1;
    if (keys["ArrowLeft"] && !cell.walls[3]) game.player.x -= 1;
}

/***********************
 * 12. RENDERING
 ***********************/
function drawCell(cell) {
    const x = cell.x * CONFIG.cellSize;
    const y = cell.y * CONFIG.cellSize;

    ctx.strokeStyle = "black";
    ctx.lineWidth = 2;

    if (cell.walls[0]) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + CONFIG.cellSize, y);
        ctx.stroke();
    }

    if (cell.walls[1]) {
        ctx.beginPath();
        ctx.moveTo(x + CONFIG.cellSize, y);
        ctx.lineTo(x + CONFIG.cellSize, y + CONFIG.cellSize);
        ctx.stroke();
    }

    if (cell.walls[2]) {
        ctx.beginPath();
        ctx.moveTo(x + CONFIG.cellSize, y + CONFIG.cellSize);
        ctx.lineTo(x, y + CONFIG.cellSize);
        ctx.stroke();
    }

    if (cell.walls[3]) {
        ctx.beginPath();
        ctx.moveTo(x, y + CONFIG.cellSize);
        ctx.lineTo(x, y);
        ctx.stroke();
    }
}

function renderMaze() {
    for (let row of game.grid) {
        for (let cell of row) {
            drawCell(cell);
        }
    }
}

/***********************
 * 13. PLAYER DRAW
 ***********************/
function drawPlayer() {
    ctx.fillStyle = "red";
    ctx.fillRect(
        game.player.x * CONFIG.cellSize + 5,
        game.player.y * CONFIG.cellSize + 5,
        CONFIG.cellSize - 10,
        CONFIG.cellSize - 10
    );
}

/***********************
 * 14. GOAL DRAW
 ***********************/
function drawGoal() {
    ctx.fillStyle = "green";
    ctx.fillRect(
        game.goal.x * CONFIG.cellSize + 8,
        game.goal.y * CONFIG.cellSize + 8,
        CONFIG.cellSize - 16,
        CONFIG.cellSize - 16
    );
}

/***********************
 * 15. GAME LOOP
 ***********************/
function update() {
    updatePlayer();
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    renderMaze();
    drawGoal();
    drawPlayer();
}

function loop() {
    update();
    render();
    requestAnimationFrame(loop);
}

/***********************
 * 16. INIT GAME
 ***********************/
function init() {
    initGrid();
    generateMaze();
    initPlayer();

    loop();
}

init();

/********************************************************************
 * END OF ENGINE
 * ---------------------------------------------------------------
 * Következő lépésben erre rá lehet építeni:
 * - enemy AI
 * - inventory system
 * - fog of war
 * - pathfinding (A*)
 * - multiplayer sync
 ********************************************************************/