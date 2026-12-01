let myH1 = document.createElement("H1");
//myH1.innerHTML = "Hello World!";
document.body.prepend(myH1); 

const BOX = 32;

const MIN_X = 1, MAX_X = 17;
const MIN_Y = 3, MAX_Y = 17;

// 6. Font used for all text in the game
const GAME_FONT = "Impact, 'Arial Black', sans-serif";

let myCanvas = document.getElementById("myCanvas");
let ctx = myCanvas.getContext("2d");

let myBackground = new Image();
myBackground.src = "ground.png";

// 4 + 5. Several food pictures; a random one is chosen every time food appears.
//         The first food is now an apple instead of the carrot.
const FOOD_FILES = ["apple.png", "cherry.png", "grapes.png", "banana.png", "carrot.png"];
const foodImages = FOOD_FILES.map((file) => {
    let img = new Image();
    img.src = file;
    return img;
});

// 7. Picture for the snake's head (drawn facing right)
let headImage = new Image();
headImage.src = "head.png";

let snake_coord = [];
snake_coord[0] = {
    x: 9 * BOX,
    y: 10 * BOX
};

let food_coord;
let currentFood = foodImages[0]; // 5. game starts with the apple

function randomFoodPosition() {
    let pos;
    do {
        pos = {
            x: BOX * (Math.floor(17 * Math.random()) + 1),
            y: BOX * (Math.floor(15 * Math.random()) + 3)
        };
    } while (snake_coord.some((part) => part.x === pos.x && part.y === pos.y)); // never on the snake
    return pos;
}
food_coord = randomFoodPosition();

let snakeX = 0, snakeY = 0;
let newHead;
let dir = "";
let lastMovedDir = ""; // direction actually used on the last step (stops quick double-key U-turns)
let score = 0;
let gameOver = false;

document.addEventListener("keydown", (e) => {
    let key = e.key.toLowerCase();
    if ((key === "w" || key === "arrowup") && lastMovedDir != "down") dir = "up";
    if ((key === "s" || key === "arrowdown") && lastMovedDir != "up") dir = "down";
    if ((key === "a" || key === "arrowleft") && lastMovedDir != "right") dir = "left";
    if ((key === "d" || key === "arrowright") && lastMovedDir != "left") dir = "right";
});

// 8. Angle of the head picture for each direction (picture faces right by default)
function headAngle() {
    if (dir === "down") return Math.PI / 2;
    if (dir === "left") return Math.PI;
    if (dir === "up") return -Math.PI / 2;
    return 0; // right, or not moving yet
}

function draw() {
    ctx.drawImage(myBackground, 0, 0);
    ctx.drawImage(currentFood, food_coord.x, food_coord.y, BOX, BOX);

    // 3. "Score:" and the points in different colours
    ctx.font = "50px " + GAME_FONT;
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    let label = "Score: ";
    ctx.fillStyle = "white";
    ctx.fillText(label, 6 * BOX, 2 * BOX);
    ctx.fillStyle = "gold";
    ctx.fillText(score, 6 * BOX + ctx.measureText(label).width, 2 * BOX);

    // Body
    ctx.fillStyle = "rgba(109, 16, 216, 1)";
    for (let i = 1; i < snake_coord.length; i++) {
        ctx.fillRect(snake_coord[i].x, snake_coord[i].y, BOX, BOX);
    }

    // 7 + 8. Head as a picture, rotated to face the direction of travel
    let head = snake_coord[0];
    ctx.save();
    ctx.translate(head.x + BOX / 2, head.y + BOX / 2);
    ctx.rotate(headAngle());
    ctx.drawImage(headImage, -BOX / 2, -BOX / 2, BOX, BOX);
    ctx.restore();

    // 10. GAME OVER text on the field
    if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(MIN_X * BOX, MIN_Y * BOX, (MAX_X - MIN_X + 1) * BOX, (MAX_Y - MIN_Y + 1) * BOX);

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "80px " + GAME_FONT;
        ctx.fillStyle = "red";
        ctx.fillText("GAME OVER", myCanvas.width / 2, 9.5 * BOX);
        ctx.font = "30px " + GAME_FONT;
        ctx.fillStyle = "white";
        ctx.fillText("Final score: " + score, myCanvas.width / 2, 12 * BOX);
    }
}

function myGame() {
    if (dir === "") { // not moving yet, just draw
        draw();
        return;
    }

    snakeX = snake_coord[0].x;
    snakeY = snake_coord[0].y;

    if (dir === "right") snakeX += BOX;
    if (dir === "left") snakeX -= BOX;
    if (dir === "up") snakeY -= BOX;
    if (dir === "down") snakeY += BOX;
    lastMovedDir = dir;

    // 2. Pass through the border and come out of the opposite wall
    if (snakeX < MIN_X * BOX) snakeX = MAX_X * BOX;
    if (snakeX > MAX_X * BOX) snakeX = MIN_X * BOX;
    if (snakeY < MIN_Y * BOX) snakeY = MAX_Y * BOX;
    if (snakeY > MAX_Y * BOX) snakeY = MIN_Y * BOX;

    if (snakeX === food_coord.x && snakeY === food_coord.y) {
        score++;
        // 4. New food gets a random picture
        currentFood = foodImages[Math.floor(Math.random() * foodImages.length)];
    } else {
        snake_coord.pop();
    }

    newHead = {
        x: snakeX,
        y: snakeY
    };

    // 9. The snake can bite (eat) itself — that ends the game
    let bitItself = snake_coord.some((part) => part.x === newHead.x && part.y === newHead.y);

    snake_coord.unshift(newHead);

    if (snakeX === food_coord.x && snakeY === food_coord.y) {
        food_coord = randomFoodPosition();
    }

    if (bitItself) {
        gameOver = true;
        clearInterval(game);
        console.log("Game Over!!!");
    }

    draw();
}

let game = setInterval(myGame, 100);
