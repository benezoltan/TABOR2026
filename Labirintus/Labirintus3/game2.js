/********************************************************************
 * MAZE GAME ENGINE + ENEMY AI (PATROL + CHASE)
 ********************************************************************/

/***********************
 * 1. CANVAS SETUP
 ***********************/
const canvas = document.createElement("canvas");
document.body.appendChild(canvas);

const ctx = canvas.getContext("2d");

canvas.width = 800;
canvas.height = 600;

/***********************
 * 2. CONFIG
 ***********************/
const CONFIG = {
    cols: 25,
    rows: 18,
    cellSize: 30
};

/***********************
 * 3. GAME STATE
 ***********************/
const game = {
    grid: [],
    player: { x: 0, y: 0 },
    start: { x: 0, y: 0 },
    goal: { x: 0, y: 0 },
    enemies: []
};

/***********************
 * 4. CELL
 ***********************/
function Cell(x, y) {
    this.x = x;
    this.y = y;
    this.walls = [true, true, true, true];
    this.visited = false;
}

/***********************
 * 5. GRID
 ***********************/
function initGrid() {
    game.grid = [];

    for (let y = 0; y < CONFIG.rows; y++) {
        const row = [];
        for (let x = 0; x < CONFIG.cols; x++) {
            row.push(new Cell(x, y));
        }
        game.grid.push(row);
    }
}

function getCell(x, y) {
    if (x < 0 || y < 0 || x >= CONFIG.cols || y >= CONFIG.rows) return null;
    return game.grid[y][x];
}

/***********************
 * 6. MAZE GENERATION
 ***********************/
function randomNeighbor(cell) {
    const n = [];

    const top = getCell(cell.x, cell.y - 1);
    const right = getCell(cell.x + 1, cell.y);
    const bottom = getCell(cell.x, cell.y + 1);
    const left = getCell(cell.x - 1, cell.y);

    if (top && !top.visited) n.push(top);
    if (right && !right.visited) n.push(right);
    if (bottom && !bottom.visited) n.push(bottom);
    if (left && !left.visited) n.push(left);

    return n.length ? n[Math.floor(Math.random() * n.length)] : undefined;
}

function removeWalls(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;

    if (dx === 1) { a.walls[3] = false; b.walls[1] = false; }
    if (dx === -1) { a.walls[1] = false; b.walls[3] = false; }

    if (dy === 1) { a.walls[0] = false; b.walls[2] = false; }
    if (dy === -1) { a.walls[2] = false; b.walls[0] = false; }
}

function generateMaze() {
    const stack = [];
    let current = game.grid[0][0];
    current.visited = true;

    do {
        const next = randomNeighbor(current);

        if (next) {
            next.visited = true;
            stack.push(current);
            removeWalls(current, next);
            current = next;
        } else {
            current = stack.pop();
        }
    } while (stack.length > 0);
}

/***********************
 * 7. PLAYER
 ***********************/
function initPlayer() {
    game.player = { x: 0, y: 0 };
    game.goal = { x: CONFIG.cols - 1, y: CONFIG.rows - 1 };
}

/***********************
 * 8. INPUT
 ***********************/
const keys = {};

window.addEventListener("keydown", e => keys[e.key] = true);
window.addEventListener("keyup", e => keys[e.key] = false);

/***********************
 * 9. PLAYER MOVE
 ***********************/
function updatePlayer() {
    const cell = getCell(game.player.x, game.player.y);

    if (keys["ArrowUp"] && !cell.walls[0]) game.player.y--;
    if (keys["ArrowRight"] && !cell.walls[1]) game.player.x++;
    if (keys["ArrowDown"] && !cell.walls[2]) game.player.y++;
    if (keys["ArrowLeft"] && !cell.walls[3]) game.player.x--;
}

/***********************
 * 10. ENEMY INIT
 ***********************/
function initEnemies(count = 3) {
    game.enemies = [];

    for (let i = 0; i < count; i++) {
        game.enemies.push({
            x: CONFIG.cols - 1,
            y: CONFIG.rows - 1,
            state: "PATROL",
            path: [],
            cooldown: 0
        });
    }
}

/***********************
 * 11. NEIGHBORS (AI)
 ***********************/
function getNeighbors(cell) {
    const res = [];

    const { x, y } = cell;

    const top = getCell(x, y - 1);
    const right = getCell(x + 1, y);
    const bottom = getCell(x, y + 1);
    const left = getCell(x - 1, y);

    if (top && !cell.walls[0]) res.push(top);
    if (right && !cell.walls[1]) res.push(right);
    if (bottom && !cell.walls[2]) res.push(bottom);
    if (left && !cell.walls[3]) res.push(left);

    return res;
}

/***********************
 * 12. BFS PATHFINDING
 ***********************/
function bfs(start, goal) {
    const queue = [start];
    const visited = new Set();
    const parent = new Map();

    const key = c => `${c.x},${c.y}`;
    visited.add(key(start));

    while (queue.length) {
        const cur = queue.shift();

        if (cur.x === goal.x && cur.y === goal.y) {
            const path = [];
            let p = cur;

            while (p) {
                path.push(p);
                p = parent.get(key(p));
            }

            return path.reverse();
        }

        for (const n of getNeighbors(cur)) {
            const k = key(n);

            if (!visited.has(k)) {
                visited.add(k);
                parent.set(k, cur);
                queue.push(n);
            }
        }
    }

    return [];
}

/***********************
 * 13. DISTANCE / VISION
 ***********************/
function dist(a, b) {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function canSee(enemy) {
    return dist(enemy, game.player) < 6;
}

/***********************
 * 14. ENEMY AI UPDATE
 ***********************/
function updateEnemies() {
    for (const e of game.enemies) {

        if (e.cooldown > 0) {
            e.cooldown--;
            continue;
        }

        const eCell = getCell(e.x, e.y);
        const pCell = getCell(game.player.x, game.player.y);

        // STATE SWITCH
        if (canSee(e)) {
            e.state = "CHASE";
            e.path = bfs(eCell, pCell);
        } else if (e.state === "CHASE") {
            e.state = "PATROL";
            e.path = [];
        }

        // CHASE
        if (e.state === "CHASE" && e.path.length > 1) {
            e.path.shift();
            const next = e.path[0];

            e.x = next.x;
            e.y = next.y;
        }

        // PATROL
        else {
            const n = getNeighbors(eCell);

            if (n.length) {
                const next = n[Math.floor(Math.random() * n.length)];
                e.x = next.x;
                e.y = next.y;
            }
        }

        e.cooldown = 8;
    }
}

/***********************
 * 15. RENDER
 ***********************/
function drawCell(c) {
    const x = c.x * CONFIG.cellSize;
    const y = c.y * CONFIG.cellSize;

    ctx.strokeStyle = "black";

    if (c.walls[0]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + CONFIG.cellSize, y); ctx.stroke(); }
    if (c.walls[1]) { ctx.beginPath(); ctx.moveTo(x + CONFIG.cellSize, y); ctx.lineTo(x + CONFIG.cellSize, y + CONFIG.cellSize); ctx.stroke(); }
    if (c.walls[2]) { ctx.beginPath(); ctx.moveTo(x + CONFIG.cellSize, y + CONFIG.cellSize); ctx.lineTo(x, y + CONFIG.cellSize); ctx.stroke(); }
    if (c.walls[3]) { ctx.beginPath(); ctx.moveTo(x, y + CONFIG.cellSize); ctx.lineTo(x, y); ctx.stroke(); }
}

function renderMaze() {
    for (const row of game.grid) {
        for (const c of row) drawCell(c);
    }
}

function drawPlayer() {
    ctx.fillStyle = "red";
    ctx.fillRect(
        game.player.x * CONFIG.cellSize + 6,
        game.player.y * CONFIG.cellSize + 6,
        CONFIG.cellSize - 12,
        CONFIG.cellSize - 12
    );
}

function drawGoal() {
    ctx.fillStyle = "green";
    ctx.fillRect(
        game.goal.x * CONFIG.cellSize + 8,
        game.goal.y * CONFIG.cellSize + 8,
        CONFIG.cellSize - 16,
        CONFIG.cellSize - 16
    );
}

function drawEnemies() {
    ctx.fillStyle = "blue";

    for (const e of game.enemies) {
        ctx.fillRect(
            e.x * CONFIG.cellSize + 6,
            e.y * CONFIG.cellSize + 6,
            CONFIG.cellSize - 12,
            CONFIG.cellSize - 12
        );
    }
}

/***********************
 * 16. LOOP
 ***********************/
function update() {
    updatePlayer();
    updateEnemies();
}

function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    renderMaze();
    drawGoal();
    drawPlayer();
    drawEnemies();
}

function loop() {
    update();
    render();
    requestAnimationFrame(loop);
}

/***********************
 * 17. INIT
 ***********************/
function init() {
    initGrid();
    generateMaze();
    initPlayer();
    initEnemies(4);

    loop();
}

init();