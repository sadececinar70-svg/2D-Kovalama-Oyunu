/* ==============================
        OYUN AYARLARI
=============================== */
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let score = 0;
let level = 1;

/* Oyuncu */
const player = { x:100, y:100, size:30, color:"lime", speed:3, vx:0, vy:0 };

/* Düşman */
const enemy = { x:700, y:400, size:30, color:"red", speed:2, vx:0, vy:0 };

/* Engeller */
const obstacles = [
    { x:150, y:200, w:200, h:40 },
    { x:450, y:350, w:250, h:40 },
    { x:300, y:100, w:40, h:200 },
    { x:650, y:150, w:150, h:40 }
];

/* Puan Topu */
let orb = { x:400, y:300, size:15, color:"cyan" };

/* Klavye */
const keys = { ArrowUp:false, ArrowDown:false, ArrowLeft:false, ArrowRight:false, w:false, a:false, s:false, d:false };
document.addEventListener("keydown", e => keys[e.key] = true);
document.addEventListener("keyup", e => keys[e.key] = false);

/* ==============================
         MOBİL JOYSTICK
=============================== */
const base = document.getElementById("joystick-base");
const stick = document.getElementById("joystick-stick");
let joyActive=false, joyX=0, joyY=0;

base.addEventListener("pointerdown", startJoystick);
base.addEventListener("pointermove", moveJoystick);
base.addEventListener("pointerup", endJoystick);
base.addEventListener("pointercancel", endJoystick);

function startJoystick(e){ joyActive=true; moveJoystick(e); }
function moveJoystick(e){
    if(!joyActive) return;
    const rect=base.getBoundingClientRect();
    const bx=rect.left+rect.width/2, by=rect.top+rect.height/2;
    let dx=e.clientX-bx, dy=e.clientY-by;
    const dist=Math.sqrt(dx*dx+dy*dy), max=50;
    if(dist>max){ dx=dx/dist*max; dy=dy/dist*max; }
    stick.style.left=35+dx+"px"; stick.style.top=35+dy+"px";
    joyX=dx/max; joyY=dy/max;
}
function endJoystick(){ joyActive=false; stick.style.left="35px"; stick.style.top="35px"; joyX=0; joyY=0; }

/* ==============================
      ÇARPIŞMA KONTROLÜ
=============================== */
function rectCollision(ax, ay, aw, ah, bx, by, bw, bh){
    return ax<bx+bw && ax+aw>bx && ay<by+bh && ay+ah>by;
}

/* ==============================
          TOPU YENİ NOKTAYA KOY
=============================== */
function respawnOrb(){
    orb.x = Math.random()*(canvas.width-100)+50;
    orb.y = Math.random()*(canvas.height-100)+50;
}

/* ==============================
          OYUNCU HAREKETİ
=============================== */
function updatePlayer(){
    let vx=0, vy=0;
    if(keys["ArrowUp"]||keys["w"]) vy-=1;
    if(keys["ArrowDown"]||keys["s"]) vy+=1;
    if(keys["ArrowLeft"]||keys["a"]) vx-=1;
    if(keys["ArrowRight"]||keys["d"]) vx+=1;
    vx+=joyX; vy+=joyY;
    const len=Math.sqrt(vx*vx+vy*vy);
    if(len!==0){ vx/=len; vy/=len; }
    player.vx=vx*player.speed; player.vy=vy*player.speed;
    player.x+=player.vx; player.y+=player.vy;

    obstacles.forEach(o=>{
        if(rectCollision(player.x, player.y, player.size, player.size, o.x, o.y, o.w, o.h)){
            player.x-=player.vx; player.y-=player.vy;
        }
    });
}

/* ==============================
         DÜŞMAN HAREKETİ
=============================== */
function updateEnemy(){
    let dx = player.x - enemy.x;
    let dy = player.y - enemy.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist!==0){ dx/=dist; dy/=dist; }

    enemy.vx=dx*enemy.speed; enemy.vy=dy*enemy.speed;
    enemy.x+=enemy.vx; enemy.y+=enemy.vy;

    let blocked=false;
    obstacles.forEach(o=>{
        if(rectCollision(enemy.x, enemy.y, enemy.size, enemy.size, o.x, o.y, o.w, o.h)){
            blocked=true;
        }
    });

    if(blocked){
        enemy.x-=enemy.vx; enemy.y-=enemy.vy;
        enemy.x+=(-enemy.vy)*0.5; enemy.y+=(enemy.vx)*0.5;
    }
}

/* ==============================
             PUAN TOPU
=============================== */
function checkOrbPickup(){
    if(rectCollision(player.x, player.y, player.size, player.size, orb.x-orb.size/2, orb.y-orb.size/2, orb.size, orb.size)){
        score++;
        document.getElementById("scoreboard").innerText="Skor: "+score;
        player.speed+=0.2;

        if(score%5===0){
            level++;
            enemy.speed+=0.3;
            document.getElementById("level").innerText="Level: "+level;
        }
        respawnOrb();
    }
}

/* ==============================
             OYUN BİTTİ
=============================== */
function checkGameOver(){
    if(rectCollision(player.x, player.y, player.size, player.size, enemy.x, enemy.y, enemy.size, enemy.size)){
        alert("Yakaladın! Skorun: "+score+"\nLevel: "+level);
        location.reload();
    }
}

/* ==============================
               ÇİZİM
=============================== */
function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // engeller
    ctx.fillStyle="#444"; obstacles.forEach(o=>ctx.fillRect(o.x,o.y,o.w,o.h));
    // orb
    ctx.fillStyle=orb.color; ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.size/2,0,Math.PI*2); ctx.fill();
    // player
    ctx.fillStyle=player.color; ctx.fillRect(player.x, player.y, player.size, player.size);
    // enemy
    ctx.fillStyle=enemy.color; ctx.fillRect(enemy.x, enemy.y, enemy.size, enemy.size);
}

/* ==============================
           ANA OYUN DÖNGÜSÜ
=============================== */
function gameLoop(){
    updatePlayer();
    updateEnemy();
    checkOrbPickup();
    checkGameOver();
    draw();
    requestAnimationFrame(gameLoop);
}
gameLoop();
