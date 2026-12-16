const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const audioCtx = new AudioContext();

function playSound(frequency, duration, type) {
    const oscillator = audioCtx.createOscillator();
    const volume = audioCtx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = frequency;

    oscillator.connect(volume);
    volume.connect(audioCtx.destination);

    volume.gain.setValueAtTime(0.1, audioCtx.currentTime);
    volume.gain.exponentialRampToValueAtTime(
        0.001,
        audioCtx.currentTime + duration
    );

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

let stars =[];

for (let i = 0; i < 150; i++)
    stars.push({
x:Math.random() * canvas.width,
y: Math.random() * canvas.height,
size: Math.random() * 2 + 0.5,
brightness: Math.random() * 0.7 + 0.3,
speed: Math.random() * 0.7 + 0.3})



             let x = 450;
        let y = 300;
     let speed = 3;
                let difficulty = 1
                let currentZone = 0;
                let levelDuration = 60;
                let levelStartTime = 0;
                let bonusScore = 0;
                let rewardMessage ="";
                let rewardEndTime = 0;
                let allZonesCleared = false;
                let shieldActive = false
                let nextShieldTime = 0;
            ;
        let shieldEndTime = 0;
        let shield = {
            x: 400,
            y: 100,

            radius: 20,
            speed: 1
        }
let lives = 3;
         let gameOver = false;
         let gameStarted = false;
         canvas.style.display = "block";
         canvas.style.margin = "auto";
      let startTime = Date.now();
     let score = 0;
let highScore = Number(localStorage.getItem("highScore")) || 0;


let asteroids = [];
for (let i = 0; i < 5; i++) {
    asteroids.push({
        x: 20 + Math.random() * (canvas.width - 40),
            y: -Math.random() * 600,
        radius: 20,
        speed: 1 + Math.random() * 1.2
    });
}
  function drawPlayer() {
    const ship =[
       "000010000",
        "000111000",
        "000121000",
        "001121100",
        "001222100",
        "011111110",
        "113111311",
        "110111011",
        "000303000",
      "000404000"
    ];
    const colors = {
        1: "#ffffff",
        2: "#00eaff",
        3: "#ff4545",
        4: "#ffad33"

    };
    let pixel = 3;
    for (let row = 0; row < ship.length; row++) {
        for (let col = 0; col < ship[row].length; col++) {
            let block = ship[row][col];

            if (block!== "0" ) {
                ctx.fillStyle = colors[block];

                ctx.fillRect(
                    x + (col - 4.5) * pixel,
                    y + (row - 5) * pixel,
                    pixel,
                    pixel
                );
            }
        }
    }
}

const keys = {};
window.addEventListener("keydown", function(event) {
    keys[event.key.toLowerCase()] = true;
});

window.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", function() {
    for (let key in keys) {
        keys[key] = false;
    }
});

function movePlayer() {
    if (gameOver) return;

         if (keys["w"]) y -= speed;
    if (keys["s"]) y += speed;
            if (keys["a"]) x -= speed;
    if (keys["d"]) x += speed;

    x = Math.max(15, Math.min(canvas.width - 15, x));
    y = Math.max(20, Math.min(canvas.height - 15, y));
}


function gameLoop() {
  if (!gameStarted) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
drawEnvironment();
    drawSstars();
    
        movePlayer();
        increaseDifficulty();

    moveAsteroid();
    updateShield();
        checkCollision();
         drawAsteroid();
        drawShield();

              drawPlayer();
              if (shieldActive) {
                ctx.strokeStyle ="cyan";
                ctx.lineWidth = 3;
                ctx.shadowColor = "cyan";
                ctx.shadowBlur = 20;

                ctx.beginPath();
                ctx.arc(x, y, 32, 0, Math.PI * 2);
                ctx.stroke();

                ctx.restore();
              }
       drawLives();
           drawScore();
           if (Date.now() < rewardEndTime) {
    ctx.save();

    ctx.fillStyle = "gold";
    ctx.font = "bold 28px monospace";
    ctx.textAlign = "center";

    ctx.fillText(
        rewardMessage,
        canvas.width / 2,
        120
    );

    ctx.restore();
}
let passed = Math.floor(
    (Date.now() - startTime) / 1000
);

let remaining = Math.max(
    0,
    levelDuration - (passed - levelStartTime)
);

ctx.fillStyle = "cyan";
ctx.font = "18px monospace";
ctx.textAlign = "left";

ctx.fillText(
    "Level: " + (currentZone + 1),
    20, 60
);

ctx.fillText(
    allZonesCleared
        ? "All zones cleared!"
        : "Next zone: " + remaining + "s",
    20, 90
);
           ctx.fillStyle = "#b8c5ff";
ctx.font = "16px monospace";
ctx.textAlign = "center";

ctx.fillText(
    zones[currentZone].name,
    canvas.width / 2,
    canvas.height - 20
);
    if (score > highScore) {
        highScore = score
        localStorage.setItem("highScore",highScore);


    }

    if (gameOver) {
              ctx.fillStyle = "red";
        ctx.font = "50px monospace";
        ctx.textAlign = "center";

        ctx.fillText(
            "GAME OVER",

            canvas.width / 2,
            canvas.height / 2
        );
        return;
    }
  
    requestAnimationFrame(gameLoop);
    ctx.fillStyle = "gold";
    ctx.font = "20px monospace";
           ctx.textAlign = "center"
    ctx.fillText(
              "best: " + highScore,
        canvas.width / 2,
        30
      
    );

}

function drawAsteroid() {
    asteroids.forEach(function(asteroid) {

        if (!asteroid.points) {
            createRockShape(asteroid);
        }

        ctx.save();

        ctx.translate(asteroid.x, asteroid.y);

        let r = asteroid.radius;

        let gradient = ctx.createRadialGradient(
            -r * 0.4, -r * 0.4, 0,
            0, 0, r
        );

        gradient.addColorStop(0, "#b9aea0");
        gradient.addColorStop(0.5, "#786e65");
        gradient.addColorStop(1, "#342f30");

        ctx.rotate(asteroid.rotation);
        ctx.beginPath();

        for (let i = 0; i < 12; i++) {
            let angle = i * Math.PI * 2 / 12;
            let radius = r * asteroid.points[i];

            let px = Math.cos(angle) * radius;
            let py = Math.sin(angle) * radius;

            if (i === 0) {
                ctx.moveTo(px, py);
            } else {
                ctx.lineTo(px, py);
            }
        }

        ctx.closePath();

        ctx.fillStyle = gradient;
        ctx.fill();

        ctx.strokeStyle = "#292529";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Surface craters
        ctx.fillStyle = "#00000055";

        ctx.beginPath();
        ctx.arc(-r * 0.3, -r * 0.2,
            r * 0.22, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(r * 0.3, r * 0.25,
            r * 0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(r * 0.2, -r * 0.4,
            r * 0.1, 0, Math.PI * 2);
        ctx.fill();

        asteroid.rotation += asteroid.spin;

        ctx.restore();
    });
}
    asteroids.forEach(function(asteroid) {
        ctx.fillStyle = "gray";
                 ctx.beginPath();
        ctx.arc(asteroid.x, asteroid.y,
            asteroid.radius, 0, Math.PI * 2);
        ctx.fill();
    });


function moveAsteroid() {
    asteroids.forEach(function(asteroid) {

        asteroid.y += asteroid.speed;

        if (asteroid.y > canvas.height + asteroid.radius) {
                 asteroid.y = -asteroid.radius;

            asteroid.x = asteroid.radius +
                Math.random() * (canvas.width - asteroid.radius * 2);
        }

    }) 
}
function checkCollision() {
    if (shieldActive) return;
    asteroids.forEach(function(asteroid) {

        if (gameOver) return;

        let dx = x - asteroid.x;
        let dy = y - asteroid.y;

        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < asteroid.radius * 0.88 + 12) {
            lives--;
            explosionSound();

            asteroid.y = -asteroid.radius;
            asteroid.x = 20 + Math.random() * (canvas.width - 40);

            if (lives <= 0) {
                gameOver = true;
                gameOverSound();
            }
        }
    });
}
function drawLives() {
    ctx.fillStyle = "white";
    ctx.font = "20px monospace";
    ctx.textAlign = "left";
    ctx.fillText("Lives: " + lives, 20, 30);
}

function drawScore() {
    let seconds = Math.floor((Date.now() - startTime) / 1000);

    score = seconds * 10 + bonusScore;

    ctx.fillStyle = "white";
    ctx.font = "20px monospace";
    ctx.textAlign = "right";

    ctx.fillText("Score: " + score, canvas.width - 20, 30);
    ctx.fillText("Time: " + seconds + "s", canvas.width - 20, 60);
}
gameOver = false

startTime = Date.now();

asteroids.forEach(function(asteroid) {
    asteroid.x =20 + Math.random() * (canvas.width -  
        40);
        asteroid.y = -Math.random() * 600;
    });
    
let countdown = 3;
document.getElementById("startButton")
.addEventListener("click", function() {
    gameStarted = true;
    canvas.style.display = "block";
    canvas.style.margin = "auto";
    document.getElementById("intro").style.display = "none";
    audioCtx.resume();
    startCountdown();
    audioCtx.resume();
   
}, { once: true });

                 function startCountdown(){
                    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();

    ctx.textAlign = "center";
         ctx.font = "bold 80px monospace";

            if (countdown > 0) {
                playSound(440, 0.2, "sine");

              ctx.fillStyle = "white";
  
               ctx.fillText(
             countdown,
                   canvas.width / 2,
              canvas.height / 2 - 80
         );



countdown--;
setTimeout(startCountdown, 1000);


    } else {
        
    playSound(880, 0.5, "sine");
    ctx.fillStyle = "lime";
        ctx.fillStyle = "lime"



               ctx.fillText(
               "GO!",
            canvas.width / 2,
                   canvas.height / 2 - 80
        );

          setTimeout(function() {
                  startTime = Date.now();
            gameLoop();
        }      , 500);
        }
}



function increaseDifficulty() {
                      let seconds = Math.floor((Date.now() - startTime) / 1000);
          


       let newDifficulty = Math.floor(seconds / 30) + 1;

    if (newDifficulty > difficulty && difficulty < 15) {
        difficulty++;

        if (difficulty % 2 === 0) {
            asteroids.push({
                x: 20 + Math.random() * (canvas.width - 40),
                y: -30,
                   radius: 14 + Math.random() * 16,
                             speed: 1 + Math.random() * 1.2
            });       
        }

                    asteroids.forEach(function(asteroid) {
            asteroid.speed = Math.min(asteroid.speed + 0.15, 5);
             });
    }
}
  
function drawShield() {
    ctx.save();

    ctx.shadowColor = "cyan";
          ctx.shadowBlur = 25;

                     ctx.fillStyle = "cyan";
             ctx.beginPath();
            ctx.arc(shield.x, shield.y,
        shield.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "black";
             ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
          ctx.fillText("S", shield.x, shield.y + 7);

    ctx.restore();
}



     function updateShield() {
        const now = Date.now();
        if (Date.now() >= shieldEndTime)
        {shieldActive = false}
           if (Date.now() < nextShieldTime) return;
   
    shield.y += shield.speed;
          let distance = Math.hypot(x - shield.x, y - shield.y);
          if(distance < shield.radius + 15) {
            shieldActive = true;
            shieldEndTime = Date.now() + 5000;

            shield.y = -shield.radius;
            shield.x = 25 + Math.random() * (canvas.width - 50);

            nextShieldTime = Date.now() + 10000;}
          if (shield.y > canvas.height + shield.radius) {
            shield.y = -shield.radius;
            shield.x = 25 + Math.random() * (canvas.width - 50);
            nextShieldTime = Date.now() + 10000
          }

          }
        


function drawSstars() {
    ctx.save();

    stars.forEach(function(star) {
        ctx.globalAlpha = star.brightness;
        ctx.fillStyle = "white";

        ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
        );
        star.y += star.speed;

        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }

    });
    ctx.restore();

}
const zones = [
    { name: "DEEP SPACE", color: "#10152e"},
{ name: "CRIMSON NEBULA", color: "#501326"},
    { name: "FROZEN GALAXY", color: "#123c59" },
    { name: "ELECTRIC STORM", color: "#39165c" },
    { name: "SATURN'S RINGS", color: "#50351b" },
    { name: "BLACK HOLE", color: "#170c29" },
    { name: "ALIEN TERRITORY", color: "#10432e" },
    { name: "SOLAR STORM", color: "#65230e" },
    { name: "DARK SECTOR", color: "#080810" },
    { name: "FINAL FRONTIER", color: "#48101a" }

];
function drawEnvironment() {
    let seconds = Math.floor((Date.now() - startTime) / 1000);

   let elapsed = seconds - levelStartTime;

if (elapsed >= levelDuration && !allZonesCleared) {
    let reward = (currentZone + 1) * 100;

    bonusScore += reward;

    rewardMessage = zones[currentZone].name
        + " CLEARED! +" + reward;

    rewardEndTime = Date.now() + 3000;

    if (currentZone < zones.length - 1) {
        currentZone++;
        levelStartTime = seconds;
        levelDuration = Math.round(
            60 * Math.pow(1.5, currentZone)
        );
    } else {
        allZonesCleared = true;
    }
}

    let zone = zones[currentZone];

    let gradient = ctx.createRadialGradient(
        300, 200, 20,
        300, 200, 650
    );

    gradient.addColorStop(0, zone.color);
    gradient.addColorStop(1, "#020208");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}
function createRockShape(asteroid) {
    asteroid.points = [];
    asteroid.rotation = Math.random() * Math.PI * 2;
    asteroid.spin = (Math.random() - 0.5) * 0.025;

    for (let i = 0; i < 12; i++) {
        asteroid.points.push(
            0.78 + Math.random() * 0.22
        );
    }
}

function explosionSound() {
    const buffer = audioCtx.createBuffer(
        1, audioCtx.sampleRate * 0.4, audioCtx.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1)
            * Math.pow(1 - i / data.length, 3);
    }

    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;

    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 500;

    noise.connect(filter);
    filter.connect(audioCtx.destination);
    noise.start();
}
   


function gameOverSound() {
    playSound(400, 0.4, "triangle");
    setTimeout(() => playSound(300, 0.4, "triangle"), 200);
    setTimeout(() => playSound(200, 0.4, "triangle"), 400);
    setTimeout(() => playSound(100, 0.8, "triangle"), 600);
}