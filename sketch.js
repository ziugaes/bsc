/*
The Game Project
Part 6 - Adding Game Mechanics
CM1005 Introduction to Programming I
*/

var gameChar_x;
var gameChar_y;
var gameChar_world_x;
var floorPos_y;

var isLeft;
var isRight;
var isFalling;
var isPlummeting;

var scrollPos;

var trees_x;
var clouds;
var mountains;

var collectables;
var canyons;

var gameScore;
var flagpole;
var lives;

function setup()
{
    createCanvas(1024, 576);
    floorPos_y = height * 3 / 4;
    lives = 3;

    startGame();
}

function startGame()
{
    gameChar_x = 200;
    gameChar_y = floorPos_y;
    gameChar_world_x = gameChar_x;

    scrollPos = 0;
    gameScore = 0;

    isLeft = false;
    isRight = false;
    isFalling = false;
    isPlummeting = false;

    trees_x = [
        100, 350, 700, 1000,
        1350, 1700, 2050, 2400,
        2750, 3100
    ];

    clouds = [
        {x_pos: 150, y_pos: 100, size: 1},
        {x_pos: 500, y_pos: 150, size: 0.8},
        {x_pos: 900, y_pos: 85, size: 1.2},
        {x_pos: 1400, y_pos: 130, size: 0.9},
        {x_pos: 1900, y_pos: 95, size: 1.1},
        {x_pos: 2500, y_pos: 120, size: 1},
        {x_pos: 3200, y_pos: 90, size: 1}
    ];

    mountains = [
        {x_pos: 100, height: 190, width: 300},
        {x_pos: 550, height: 240, width: 380},
        {x_pos: 1100, height: 170, width: 320},
        {x_pos: 1700, height: 220, width: 370},
        {x_pos: 2200, height: 180, width: 300},
        {x_pos: 2800, height: 230, width: 400}
    ];

    collectables = [
        {x_pos: 400, y_pos: floorPos_y - 35, size: 30, isFound: false},
        {x_pos: 780, y_pos: floorPos_y - 35, size: 30, isFound: false},
        {x_pos: 1100, y_pos: floorPos_y - 35, size: 30, isFound: false},
        {x_pos: 1550, y_pos: floorPos_y - 35, size: 30, isFound: false},
        {x_pos: 1950, y_pos: floorPos_y - 35, size: 30, isFound: false},
        {x_pos: 2400, y_pos: floorPos_y - 35, size: 30, isFound: false},
        {x_pos: 2900, y_pos: floorPos_y - 35, size: 30, isFound: false}
    ];

    canyons = [
        {x_pos: 600, width: 80},
        {x_pos: 1250, width: 100},
        {x_pos: 1800, width: 90},
        {x_pos: 2600, width: 110}
    ];

    flagpole = {
        x_pos: 3400,
        isReached: false
    };
}

function draw()
{
    background(198, 225, 239);

    push();
    translate(scrollPos, 0);

    drawMountains();
    drawClouds();

    noStroke();
    fill(163, 195, 160);
    rect(-scrollPos, floorPos_y,
         width, height - floorPos_y);

    drawTrees();

    for (var i = 0; i < canyons.length; i++)
    {
        drawCanyon(canyons[i]);
    }

    for (var i = 0; i < collectables.length; i++)
    {
        drawCollectable(collectables[i]);
    }

    drawFlagpole();
    pop();

    drawGameCharacter();
    drawHUD();

    if (lives < 1)
    {
        drawEndMessage("Game over", "Press R to try again");
        return;
    }

    if (flagpole.isReached)
    {
        drawEndMessage("Level complete!", "Press R to play again");
        return;
    }

    updateMovement();

    gameChar_world_x = gameChar_x - scrollPos;

    for (var i = 0; i < canyons.length; i++)
    {
        checkCanyon(canyons[i]);
    }

    if (!isPlummeting)
    {
        for (var i = 0; i < collectables.length; i++)
        {
            checkCollectable(collectables[i]);
        }

        if (!flagpole.isReached)
        {
            checkFlagpole();
        }
    }

    updateGravity();
    checkPlayerDie();
}

// CHARACTER MOVEMENT

function updateMovement()
{
    if (isPlummeting)
    {
        return;
    }

    if (isLeft && gameChar_world_x > 0)
    {
        if (gameChar_x > width * 0.4 || scrollPos >= 0)
        {
            gameChar_x -= 5;
        }
        else
        {
            scrollPos += 5;
        }
    }

    if (isRight)
    {
        if (gameChar_x < width * 0.6)
        {
            gameChar_x += 5;
        }
        else
        {
            scrollPos -= 5;
        }
    }
}

function updateGravity()
{
    if (isPlummeting)
    {
        gameChar_y += 8;
        isFalling = true;
    }
    else if (gameChar_y < floorPos_y)
    {
        gameChar_y += 3;

        if (gameChar_y >= floorPos_y)
        {
            gameChar_y = floorPos_y;
            isFalling = false;
        }
        else
        {
            isFalling = true;
        }
    }
    else
    {
        isFalling = false;
    }
}

// BACKGROUND

function drawClouds()
{
    for (var i = 0; i < clouds.length; i++)
    {
        push();

        translate(clouds[i].x_pos, clouds[i].y_pos);
        scale(clouds[i].size);

        noStroke();
        fill(255, 250, 247, 220);

        ellipse(-28, 0, 55, 35);
        ellipse(0, -12, 70, 45);
        ellipse(30, 0, 55, 35);
        ellipse(0, 8, 100, 28);

        pop();
    }
}

function drawMountains()
{
    for (var i = 0; i < mountains.length; i++)
    {
        var m = mountains[i];

        noStroke();
        fill(174, 195, 190);

        triangle(
            m.x_pos,
            floorPos_y,
            m.x_pos + m.width / 2,
            floorPos_y - m.height,
            m.x_pos + m.width,
            floorPos_y
        );

        fill(232, 239, 233);

        triangle(
            m.x_pos + m.width * 0.38,
            floorPos_y - m.height * 0.76,
            m.x_pos + m.width / 2,
            floorPos_y - m.height,
            m.x_pos + m.width * 0.62,
            floorPos_y - m.height * 0.76
        );
    }
}

function drawTrees()
{
    for (var i = 0; i < trees_x.length; i++)
    {
        push();
        translate(trees_x[i], floorPos_y);

        noStroke();

        fill(150, 119, 101);
        rect(-7, -68, 14, 68, 4);

        fill(119, 161, 133);
        ellipse(0, -95, 65, 75);

        fill(139, 179, 146);
        ellipse(-20, -75, 43, 48);
        ellipse(20, -75, 43, 48);

        fill(161, 195, 164);
        ellipse(0, -115, 38, 38);

        pop();
    }
}

// COLLECTABLES

function drawCollectable(t_collectable)
{
    if (t_collectable.isFound)
    {
        return;
    }

    push();

    translate(
        t_collectable.x_pos,
        t_collectable.y_pos
    );

    noStroke();

    fill(255, 235, 202, 110);
    ellipse(0, 0, t_collectable.size + 16);

    fill(246, 166, 184);

    beginShape();

    for (var i = 0; i < 10; i++)
    {
        var angle = -HALF_PI + i * PI / 5;
        var radius;

        if (i % 2 == 0)
        {
            radius = t_collectable.size / 2;
        }
        else
        {
            radius = t_collectable.size / 4;
        }

        vertex(
            cos(angle) * radius,
            sin(angle) * radius
        );
    }

    endShape(CLOSE);

    fill(255, 248, 238);
    ellipse(-3, -4, 4, 4);

    pop();
}

function checkCollectable(t_collectable)
{
    if (
        !t_collectable.isFound &&
        dist(
            gameChar_world_x,
            gameChar_y - 40,
            t_collectable.x_pos,
            t_collectable.y_pos
        ) < 35
    )
    {
        t_collectable.isFound = true;
        gameScore += 1;
    }
}

// CANYONS

function drawCanyon(t_canyon)
{
    noStroke();
    fill(117, 139, 125);

    rect(
        t_canyon.x_pos,
        floorPos_y,
        t_canyon.width,
        height - floorPos_y
    );
}

function checkCanyon(t_canyon)
{
    if (
        gameChar_world_x > t_canyon.x_pos &&
        gameChar_world_x < t_canyon.x_pos + t_canyon.width &&
        gameChar_y >= floorPos_y &&
        !isPlummeting
    )
    {
        isPlummeting = true;
        isLeft = false;
        isRight = false;
    }
}

// FLAGPOLE

function drawFlagpole()
{
    push();

    translate(flagpole.x_pos, floorPos_y);

    stroke(148, 127, 116);
    strokeWeight(5);
    line(0, 0, 0, -200);

    noStroke();
    fill(248, 225, 181);
    ellipse(0, -202, 13, 13);

    var flagY;

    if (flagpole.isReached)
    {
        flagY = -195;
    }
    else
    {
        flagY = -48;
    }

    fill(240, 164, 177);

    beginShape();
    vertex(3, flagY);
    vertex(65, flagY);
    vertex(52, flagY + 20);
    vertex(65, flagY + 40);
    vertex(3, flagY + 40);
    endShape(CLOSE);

    drawHeart(28, flagY + 19, 0.65, 255, 248, 238);

    pop();
}

function checkFlagpole()
{
    var d = abs(gameChar_world_x - flagpole.x_pos);

    if (d < 15 && !isPlummeting)
    {
        flagpole.isReached = true;
        isLeft = false;
        isRight = false;
    }
}

// PLAYER LIVES

function checkPlayerDie()
{
    if (gameChar_y > height)
    {
        lives -= 1;

        if (lives > 0)
        {
            startGame();
        }
        else
        {
            isLeft = false;
            isRight = false;
        }
    }
}

// GAME INTERFACE

function drawHUD()
{
    push();

    noStroke();
    fill(255, 249, 239, 230);
    rect(20, 20, 150, 48, 12);

    fill(105, 76, 67);
    textAlign(LEFT, CENTER);
    textSize(17);
    textStyle(BOLD);

    text("Score: " + gameScore, 37, 44);

    fill(255, 249, 239, 230);
    rect(width - 180, 20, 160, 48, 12);

    fill(105, 76, 67);
    textSize(13);
    text("Lives", width - 165, 44);

    for (var i = 0; i < lives; i++)
    {
        drawHeart(
            width - 105 + i * 29,
            43,
            0.8,
            240, 150, 174
        );
    }

    fill(105, 76, 67, 180);
    textStyle(NORMAL);
    textSize(12);
    textAlign(CENTER, CENTER);

    text(
        "Arrow keys to move  |  Space to jump",
        width / 2,
        35
    );

    pop();
}

function drawHeart(x, y, size, r, g, b)
{
    push();

    translate(x, y);
    scale(size);

    noStroke();
    fill(r, g, b);

    beginShape();
    vertex(0, 12);

    bezierVertex(-5, 7, -15, 1, -12, -6);
    bezierVertex(-10, -13, -2, -12, 0, -6);
    bezierVertex(2, -12, 10, -13, 12, -6);
    bezierVertex(15, 1, 5, 7, 0, 12);

    endShape(CLOSE);

    pop();
}

function drawEndMessage(message, instruction)
{
    push();

    noStroke();
    fill(55, 65, 65, 95);
    rect(0, 0, width, height);

    fill(255, 249, 239);
    rect(
        width / 2 - 200,
        height / 2 - 100,
        400,
        200,
        20
    );

    fill(105, 76, 67);
    textAlign(CENTER, CENTER);
    textStyle(BOLD);
    textSize(32);

    text(message, width / 2, height / 2 - 40);

    textStyle(NORMAL);
    textSize(18);

    text(
        "Final score: " + gameScore,
        width / 2,
        height / 2 + 5
    );

    fill(150, 119, 101);
    textSize(14);

    text(instruction, width / 2, height / 2 + 55);

    pop();
}

// GAME CHARACTER

function drawGameCharacter()
{
    push();

    translate(gameChar_x, gameChar_y);

    drawCharacterBody();
    drawCharacterHead();

    pop();
}

function drawCharacterBody()
{
    var step = 0;

    if ((isLeft || isRight) && !isFalling)
    {
        step = sin(frameCount * 0.2) * 5;
    }

    if (isFalling)
    {
        step = 5;
    }

    // Legs
    stroke(115, 88, 80);
    strokeWeight(5);
    strokeCap(ROUND);

    line(-8, -15, -9 + step, -5);
    line(8, -15, 9 - step, -5);

    // Shoes
    noStroke();
    fill(248, 238, 222);

    ellipse(-9 + step, -2, 13, 7);
    ellipse(9 - step, -2, 13, 7);

    // Arms
    stroke(247, 213, 191);
    strokeWeight(6);

    if (isFalling)
    {
        line(-13, -35, -22, -43);
        line(13, -35, 22, -43);
    }
    else if (isLeft)
    {
        line(-13, -35, -21, -27);
        line(13, -35, 8, -24);
    }
    else if (isRight)
    {
        line(-13, -35, -8, -24);
        line(13, -35, 21, -27);
    }
    else
    {
        line(-13, -35, -19, -23);
        line(13, -35, 19, -23);
    }

    // Pink dress
    noStroke();
    fill(240, 164, 177);

    rect(-13, -43, 26, 22, 7);
    quad(-13, -28, 13, -28, 19, -12, -19, -12);

    // Collar
    fill(255, 249, 239);
    ellipse(-5, -41, 11, 7);
    ellipse(5, -41, 11, 7);
}

function drawCharacterHead()
{
    noStroke();

    // Downward tapered pigtails
    fill(105, 76, 67);

    beginShape();
    vertex(-17, -67);
    bezierVertex(-26, -69, -30, -65, -29, -57);
    bezierVertex(-29, -49, -26, -41, -22, -34);
    bezierVertex(-21, -42, -20, -53, -17, -67);
    endShape(CLOSE);

    beginShape();
    vertex(17, -67);
    bezierVertex(26, -69, 30, -65, 29, -57);
    bezierVertex(29, -49, 26, -41, 22, -34);
    bezierVertex(21, -42, 20, -53, 17, -67);
    endShape(CLOSE);

    // Hair ties
    fill(244, 174, 190);
    ellipse(-20, -66, 7, 7);
    ellipse(20, -66, 7, 7);

    // Hair
    fill(105, 76, 67);
    ellipse(0, -65, 39, 28);

    // Bunny ears
    drawBunnyEar(-10, -88, -0.16);
    drawBunnyEar(10, -88, 0.16);

    // Face
    fill(250, 222, 202);
    ellipse(0, -55, 36, 37);

    // Hairline
    fill(105, 76, 67);
    arc(0, -68, 37, 18, PI, TWO_PI);

    // Headband
    noFill();
    stroke(255, 245, 225);
    strokeWeight(3);

    arc(
        0, -57, 40, 42,
        PI + 0.28,
        TWO_PI - 0.28
    );

    // Eyes
    noStroke();
    fill(62, 48, 46);

    ellipse(-7, -55, 4.5, 5);
    ellipse(7, -55, 4.5, 5);

    // Blush
    fill(244, 174, 176, 135);

    ellipse(-12, -49, 9, 5);
    ellipse(12, -49, 9, 5);

    // Mouth
    stroke(110, 76, 73);
    strokeWeight(1.4);

    line(-2.5, -47, 2.5, -47);
}

function drawBunnyEar(x, y, angle)
{
    push();

    translate(x, y);
    rotate(angle);

    noStroke();

    fill(255, 248, 238);
    ellipse(0, 0, 14, 27);

    fill(244, 183, 193);
    ellipse(0, 0, 7, 19);

    pop();
}

// KEYBOARD CONTROLS

function keyPressed()
{
    if (lives < 1 || flagpole.isReached)
    {
        if (key == 'r' || key == 'R')
        {
            lives = 3;
            startGame();
        }

        return false;
    }

    if (isPlummeting)
    {
        return false;
    }

    if (keyCode == LEFT_ARROW)
    {
        isLeft = true;
    }

    if (keyCode == RIGHT_ARROW)
    {
        isRight = true;
    }

    if (
        key == ' ' &&
        !isFalling &&
        gameChar_y >= floorPos_y
    )
    {
        gameChar_y -= 100;
        isFalling = true;
    }

    if (
        keyCode == LEFT_ARROW ||
        keyCode == RIGHT_ARROW ||
        keyCode == 32
    )
    {
        return false;
    }
}

function keyReleased()
{
    if (keyCode == LEFT_ARROW)
    {
        isLeft = false;
    }

    if (keyCode == RIGHT_ARROW)
    {
        isRight = false;
    }
}
