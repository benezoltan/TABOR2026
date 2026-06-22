const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const tile=32;
const map=[
[1,1,1,1,1,1,1,1,1,1],
[1,0,0,0,0,0,0,0,0,1],
[1,0,1,1,1,1,1,1,0,1],
[1,0,0,0,0,0,0,1,0,1],
[1,1,1,1,1,1,0,1,0,1],
[1,0,0,0,0,1,0,1,0,1],
[1,0,1,1,0,1,0,1,0,1],
[1,0,0,1,0,0,0,0,0,1],
[1,0,0,0,0,1,1,1,2,1],
[1,1,1,1,1,1,1,1,1,1]];
let player={x:1,y:1,color:'red'};
let enemy={x:5,y:1,dir:1,color:'orange'};
document.addEventListener('keydown',move);

function move(e){
 let nx=player.x, ny=player.y;
 if(e.key==='ArrowUp')ny--;
 if(e.key==='ArrowDown')ny++;
 if(e.key==='ArrowLeft')nx--;
 if(e.key==='ArrowRight')nx++;
 if(map[ny][nx]!==1){player.x=nx;player.y=ny;}
 checkWin();checkLose();draw();
}
function moveEnemy(){
 let ny=enemy.y+enemy.dir;
 if(map[ny][enemy.x]===1){enemy.dir*=-1;return;}
 enemy.y=ny;
 checkLose();draw();
}
function checkWin(){
 if(map[player.y][player.x]===2){
  alert('Nyertél!');
  player.x=1;player.y=1;
 }
}
function checkLose(){
 if(player.x===enemy.x&&player.y===enemy.y){
  alert('Elkapott az őr!');
  player.x=1;player.y=1;
 }
}
function draw(){
 ctx.fillStyle='#111';
 ctx.fillRect(0,0,canvas.width,canvas.height);
 for(let y=0;y<map.length;y++){
  for(let x=0;x<map[y].length;x++){
   if(map[y][x]===1){ctx.fillStyle='#888';ctx.fillRect(x*tile,y*tile,tile,tile);}
   if(map[y][x]===2){ctx.fillStyle='lime';ctx.fillRect(x*tile,y*tile,tile,tile);}
  }
 }
 ctx.fillStyle=enemy.color;
 ctx.fillRect(enemy.x*tile,enemy.y*tile,tile,tile);
 ctx.fillStyle=player.color;
 ctx.fillRect(player.x*tile,player.y*tile,tile,tile);
}
setInterval(moveEnemy,300);
draw();
