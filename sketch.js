/*
The Game Project
Part 6 - Adding Game Mechanics
CM1005 Introduction to Programming I
*/

var gameChar_x;
var gameChar_y;
var verticalSpeed;
var walkSpeed = 3.5;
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
    floorPos_y = height * 3 / 4 + 35;
    lives = 3;

    startGame();
}

function startGame()
{
    gameChar_x = 200;
    gameChar_y = floorPos_y;
    verticalSpeed = 0;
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

    // Scenery follows world travel even before the gameplay camera starts scrolling.
    var sceneryOffset = scrollPos + 200 - gameChar_x;
    push();
    translate(sceneryOffset * 0.05, 0);
    drawClouds();
    pop();

    drawDistantRidge(sceneryOffset);

    push();
    translate(sceneryOffset * 0.18, 0);
    drawMountains();
    pop();

    push();
    translate(sceneryOffset * 0.32, 0);
    drawTrees();
    pop();

    noStroke();
    fill(163, 195, 160);
    rect(0, floorPos_y, width, height - floorPos_y);

    push();
    translate(scrollPos, 0);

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
    drawForeground(sceneryOffset);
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
    updateGravity();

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
            gameChar_x -= walkSpeed;
        }
        else
        {
            scrollPos += walkSpeed;
        }
    }

    if (isRight)
    {
        if (gameChar_x < width * 0.6)
        {
            gameChar_x += walkSpeed;
        }
        else
        {
            scrollPos -= walkSpeed;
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
    else if (isFalling)
    {
        gameChar_y += verticalSpeed;
        verticalSpeed += 0.8;

        if (gameChar_y >= floorPos_y)
        {
            gameChar_y = floorPos_y;
            verticalSpeed = 0;
            isFalling = false;
        }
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

function drawDistantRidge(sceneryOffset)
{
    var offset = sceneryOffset * 0.1 % 360;

    noStroke();
    fill(182, 207, 211);
    for (var x = offset - 360; x < width; x += 360)
    {
        beginShape();
        vertex(x, floorPos_y);
        vertex(x, 335);
        vertex(x + 58, 289);
        vertex(x + 124, 311);
        vertex(x + 211, 250);
        vertex(x + 265, 277);
        vertex(x + 360, 335);
        vertex(x + 360, floorPos_y);
        endShape(CLOSE);
    }
}

function drawForeground(sceneryOffset)
{
    var offset = sceneryOffset * 0.66 % 184;
    var ground = floorPos_y + 10;

    noStroke();
    for (var x = offset - 48; x < width + 48; x += 184)
    {
        drawGrassTuft(x, ground, 1);
        drawGrassTuft(x + 103, ground + 3, 0.62);
    }
}

function drawGrassTuft(x, y, size)
{
    push();
    translate(x, y);
    scale(size);
    fill(18, 27, 26);

    beginShape();
    vertex(-15, 0);
    bezierVertex(-20, -15, -24, -24, -31, -30);
    bezierVertex(-15, -27, -8, -17, -5, -9);
    bezierVertex(-10, -27, -11, -39, -8, -48);
    bezierVertex(1, -36, 5, -23, 5, -10);
    bezierVertex(11, -25, 19, -31, 28, -34);
    bezierVertex(19, -21, 16, -8, 13, 0);
    endShape(CLOSE);
    pop();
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
    scale(1.22);
    if (isLeft)
    {
        scale(-1, 1);
    }

    var stride = 0;
    var lift = 0;
    if (isFalling)
    {
        stride = 7;
        lift = 5;
    }
    else if (isLeft || isRight)
    {
        stride = sin(frameCount * 0.19) * 8;
        lift = cos(frameCount * 0.19) * 5;
    }

    drawCharacterLeg(-4, -stride - 1.8, max(0, -lift), true);
    drawCharacterLeg(4, stride + 1.2, max(0, lift), false);

    noStroke();
    fill("#3f4551");
    beginShape();
    vertex(-7, -34);
    vertex(7, -34);
    bezierVertex(7.4, -30, 9, -26, 10.6, -23.7);
    bezierVertex(5.2, -22.6, -4.8, -22.6, -10, -24.2);
    bezierVertex(-8.6, -27.2, -8, -30.6, -7, -34);
    endShape(CLOSE);
    // Boxy cobalt cardigan with a small V neckline.
    fill(233, 155, 134);
    rect(0, -55, 5, 10, 1);
    fill(44, 77, 164);
    beginShape();
    vertex(-10, -45);
    bezierVertex(-7, -49, -2, -49, 1, -47);
    vertex(4, -42);
    vertex(7, -47);
    vertex(9, -44);
    vertex(10, -30);
    vertex(-10, -30);
    endShape(CLOSE);
    fill(33, 57, 125);
    rect(4, -41, 1.5, 10);
    fill(195, 205, 230);
    circle(5, -38, 1.2);
    circle(5, -34, 1.2);

    // Sleeve and hand share the same wrist position.
    var elbowX = -9 - stride * 0.14;
    var wristX = elbowX + 1.5 - stride * 0.27;
    var wristY = isFalling ? -29 : -24;

    fill(233, 155, 134);
    ellipse(wristX + 0.4, wristY + 1.5, 3.2, 4.5);
    fill(38, 67, 145);
    beginShape();
    vertex(-10, -43);
    bezierVertex(-10, -46, -6, -47, -5, -43);
    bezierVertex(-5, -39, elbowX + 2, -36, elbowX + 2, -34);
    bezierVertex(elbowX + 2, -31, wristX + 2, wristY - 3, wristX + 1.8, wristY);
    vertex(wristX - 1.5, wristY + 0.4);
    bezierVertex(wristX - 2, wristY - 3, elbowX - 2, -31, elbowX - 2, -34);
    bezierVertex(elbowX - 2, -37, -10, -40, -10, -43);
    endShape(CLOSE);

    // Only the strap is visible from this angle.
    noFill();
    stroke(37, 58, 115);
    strokeWeight(1);
    bezier(2, -46, 3, -43, 4, -39, 5, -35);

    noStroke();
    fill(39, 35, 47);
    // Sleek, tucked bob with a blunt edge at the jaw.
    beginShape();
    vertex(-10, -53);
    bezierVertex(-10, -59, -12, -66, -7, -70);
    bezierVertex(-3, -74, 6, -73, 10, -67);
    vertex(7, -54);
    vertex(-1, -51);
    endShape(CLOSE);

    fill(233, 155, 134);
    rect(-3, -67, 13, 16, 3, 6, 7, 6);
    fill(39, 35, 47);
    beginShape();
    vertex(-9, -55);
    bezierVertex(-11, -67, -5, -72, 3, -70);
    bezierVertex(6, -70, 8, -68, 9, -67);
    bezierVertex(4, -68, 1, -65, -2, -61);
    vertex(-4, -54);
    endShape(CLOSE);
    circle(6, -60, 1.6);

    pop();
}

function drawCharacterLeg(hip, stride, lift, isFarLeg)
{
    var kneeX = hip + stride * 0.55 + 1.4 + lift * 0.38;
    var ankleX = hip + stride;
    var ankleY = -5 - lift;
    var kneeY = -16 - lift * 0.48;

    noStroke();
    fill(isFarLeg ? "#c78878" : "#e6a18a");
    beginShape();
    vertex(hip - 2.9, -29);
    bezierVertex(hip - 2.7, -24, kneeX - 2.6, kneeY - 3, kneeX - 2.1, kneeY);
    bezierVertex(kneeX - 2.5, kneeY + 3, ankleX - 1.2, ankleY - 3, ankleX - 1.5, ankleY);
    vertex(ankleX + 1.6, ankleY);
    bezierVertex(ankleX + 1.5, ankleY - 3, kneeX + 2.5, kneeY + 3, kneeX + 2.1, kneeY);
    bezierVertex(kneeX + 2.4, kneeY - 4, hip + 2.8, -25, hip + 2.9, -29);
    endShape(CLOSE);

    fill(isFarLeg ? "#d6d1c8" : "#f8f1e7");
    rect(ankleX - 1.9, ankleY - 2, 3.8, 4);
    fill(isFarLeg ? "#3d404b" : "#292c35");
    beginShape();
    vertex(ankleX - 2.3, ankleY + 4);
    vertex(ankleX - 2.1, ankleY + 0.6);
    vertex(ankleX + 2, ankleY + 0.6);
    bezierVertex(ankleX + 3.2, ankleY + 2, ankleX + 6.8, ankleY + 1.5, ankleX + 7.2, ankleY + 4);
    endShape(CLOSE);
    fill(isFarLeg ? "#b0ada9" : "#f8f1e7");
    rect(ankleX - 2.3, ankleY + 4, 9.5, 1, 0.5);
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
        verticalSpeed = -13.5;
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
