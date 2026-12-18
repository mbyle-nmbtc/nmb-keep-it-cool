
// ==========================================
// NMB KEEP IT COOL
// Stage 1 - Isometric Data Center Gameplay
// ==========================================

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const BLUE = 0x004EA8;
const BLUE_HEX = "#004EA8";
const WHITE = "#FFFFFF";
const LIGHT_BLUE = "#58AAFF";
const DARK = "#101820";
const FONT = "Verdana, sans-serif";

class KeepItCool extends Phaser.Scene {

  constructor() {
    super("KeepItCool");
  }
  preload() {
    this.load.image(
      "dataCenter",
      "a_crisp_cinematic_isometric_3d_rendered_industria.png"
    );
  }
  create() {
    this.gameState = "start";
    this.timeRemaining = 60;
    this.score = 0;
    this.elapsed = 0;
    this.pumpActive = false;
    this.fansActive = false;
    this.rackTemperatures = [62, 68, 64];
    this.pressure = 72;
    this.lastSecond = 0;
    this.lastScoreUpdate = 0;

    this.createBackground();
    this.createHeader();
    this.createRackDisplays();
    this.createPressureDisplay();
    this.createControls();
    this.createStartScreen();
    this.createGameOverScreen();

    this.showStartScreen();
  }

  createBackground() {
    this.background = this.add.image(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      "dataCenter"
    );

    this.background.setDisplaySize(GAME_WIDTH, GAME_HEIGHT);
    this.background.setDepth(0);

    // Darken the environment slightly for readable interface elements.
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x07111e,
      0.13
    ).setDepth(1);
  }

  createHeader() {
    this.add.rectangle(
      GAME_WIDTH / 2,
      75,
      GAME_WIDTH,
      150,
      0x07111e,
      0.91
    ).setDepth(2);

    this.add.rectangle(
      GAME_WIDTH / 2,
      149,
      GAME_WIDTH,
      3,
      BLUE
    ).setDepth(3);

    this.add.text(65, 35, "NMB", {
      fontFamily: FONT,
      fontSize: "64px",
      fontStyle: "bold",
      color: WHITE
    }).setDepth(4);

    this.add.rectangle(360, 75, 3, 95, BLUE).setDepth(4);

    this.add.text(420, 25, "KEEP IT COOL", {
      fontFamily: FONT,
      fontSize: "55px",
      fontStyle: "bold",
      color: WHITE
    }).setDepth(4);

    this.add.text(425, 91, "KEEP THE AI DATA CENTER RUNNING", {
      fontFamily: FONT,
      fontSize: "19px",
      color: "#C5D5E5",
      letterSpacing: 2
    }).setDepth(4);

    this.timerText = this.add.text(1430, 36, "60", {
      fontFamily: FONT,
      fontSize: "60px",
      fontStyle: "bold",
      color: WHITE
    }).setOrigin(0.5, 0).setDepth(4);

    this.add.text(1430, 103, "SECONDS", {
      fontFamily: FONT,
      fontSize: "16px",
      color: LIGHT_BLUE
    }).setOrigin(0.5).setDepth(4);

    this.add.rectangle(1555, 75, 2, 90, 0x55718e).setDepth(4);

    this.add.text(1690, 43, "SCORE", {
      fontFamily: FONT,
      fontSize: "19px",
      fontStyle: "bold",
      color: LIGHT_BLUE
    }).setOrigin(0.5).setDepth(4);

    this.scoreText = this.add.text(1690, 76, "0", {
      fontFamily: FONT,
      fontSize: "43px",
      fontStyle: "bold",
      color: WHITE
    }).setOrigin(0.5).setDepth(4);
  }

  createRackDisplays() {
    // Positions are aligned over the three central server racks.
    this.rackPositions = [
      { x: 690, y: 390 },
      { x: 970, y: 425 },
      { x: 1245, y: 475 }
    ];

    this.rackUI = [];

    this.rackPositions.forEach((position, index) => {
      const panel = this.add.container(position.x, position.y)
        .setDepth(8);

      const background = this.add.rectangle(
        0, 0, 174, 82, 0x071a30, 0.94
      );

      background.setStrokeStyle(3, BLUE, 1);

      const label = this.add.text(0, -25, `RACK 0${index + 1}`, {
        fontFamily: FONT,
        fontSize: "14px",
        fontStyle: "bold",
        color: "#B9D8F5"
      }).setOrigin(0.5);

      const temperature = this.add.text(0, 5, "62°C", {
        fontFamily: FONT,
        fontSize: "31px",
        fontStyle: "bold",
        color: LIGHT_BLUE
      }).setOrigin(0.5);

      const barBackground = this.add.rectangle(
        0, 34, 130, 7, 0x43566b
      );

      const bar = this.add.rectangle(
        -65, 34, 65, 7, BLUE
      ).setOrigin(0, 0.5);

      panel.add([
        background,
        label,
        temperature,
        barBackground,
        bar
      ]);

      this.rackUI.push({
        panel,
        background,
        temperature,
        bar
      });
    });
  }

  createPressureDisplay() {
    this.pressurePanel = this.add.container(1540, 790)
      .setDepth(10);

    const panel = this.add.rectangle(
      0, 0, 300, 130, 0x071a30, 0.94
    );
    panel.setStrokeStyle(3, BLUE, 1);

    const title = this.add.text(-125, -42, "CDU PRESSURE", {
      fontFamily: FONT,
      fontSize: "16px",
      fontStyle: "bold",
      color: "#C5D5E5"
    });

    this.pressureValue = this.add.text(-125, -4, "72 PSI", {
      fontFamily: FONT,
      fontSize: "39px",
      fontStyle: "bold",
      color: LIGHT_BLUE
    });

    this.pressureStatus = this.add.text(-125, 43, "SYSTEM NORMAL", {
      fontFamily: FONT,
      fontSize: "13px",
      fontStyle: "bold",
      color: "#64D99B"
    });

    this.pressurePanel.add([
      panel,
      title,
      this.pressureValue,
      this.pressureStatus
    ]);
  }

  createControls() {
    this.pumpButton = this.createButton(
      820,
      910,
      300,
      112,
      "ACTIVATE CDU PUMP",
      "waves"
    );

    this.fanButton = this.createButton(
      1150,
      910,
      300,
      112,
      "ACTIVATE COOLING FANS",
      "fan"
    );

    this.pumpButton.on("pointerdown", () => {
      if (this.gameState !== "playing") return;
      this.activatePump();
    });

    this.fanButton.on("pointerdown", () => {
      if (this.gameState !== "playing") return;
      this.activateFans();
    });

    this.controlHint = this.add.text(
      GAME_WIDTH / 2,
      1000,
      "ACTIVATE COOLING SYSTEMS TO KEEP SERVER TEMPERATURES UNDER CONTROL",
      {
        fontFamily: FONT,
        fontSize: "16px",
        fontStyle: "bold",
        color: WHITE,
        align: "center",
        letterSpacing: 1
      }
    ).setOrigin(0.5).setDepth(12);
  }

  createButton(x, y, width, height, label, type) {
    const container = this.add.container(x, y).setDepth(12);

    const shadow = this.add.rectangle(
      0, 6, width, height, 0x000000, 0.5
    ).setOrigin(0.5);

    const background = this.add.rectangle(
      0, 0, width, height, BLUE, 1
    ).setOrigin(0.5);

    background.setStrokeStyle(3, 0x63B4FF, 1);

    const icon = this.add.text(
      0, -25,
      type === "waves" ? "≋" : "✣",
      {
        fontFamily: FONT,
        fontSize: "37px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    const text = this.add.text(0, 25, label, {
      fontFamily: FONT,
      fontSize: "18px",
      fontStyle: "bold",
      color: WHITE,
      align: "center",
      wordWrap: { width: width - 20 }
    }).setOrigin(0.5);

    container.add([shadow, background, icon, text]);

    container.setSize(width, height);
    container.setInteractive(
      new Phaser.Geom.Rectangle(
        -width / 2,
        -height / 2,
        width,
        height
      ),
      Phaser.Geom.Rectangle.Contains
    );

    container.background = background;
    container.label = text;

    container.on("pointerover", () => {
      if (this.gameState === "playing") {
        background.setFillStyle(0x086BC4);
      }
    });

    container.on("pointerout", () => {
      background.setFillStyle(BLUE);
    });

    container.on("pointerdown", () => {
      background.setFillStyle(0x003B78);
    });

    container.on("pointerup", () => {
      background.setFillStyle(BLUE);
    });

    return container;
  }

  createStartScreen() {
    this.startOverlay = this.add.container(0, 0).setDepth(30);

    const shade = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x06101d,
      0.78
    );

    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      520,
      760,
      410,
      0x0D2035,
      0.97
    );
    panel.setStrokeStyle(3, BLUE);

    const title = this.add.text(
      GAME_WIDTH / 2,
      365,
      "KEEP IT COOL",
      {
        fontFamily: FONT,
        fontSize: "66px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    const subtitle = this.add.text(
      GAME_WIDTH / 2,
      450,
      "THE AI DATA CENTER NEEDS YOU",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: LIGHT_BLUE
      }
    ).setOrigin(0.5);

    const instructions = this.add.text(
      GAME_WIDTH / 2,
      535,
      "Server temperatures are rising!\n\nActivate the CDU pump and cooling fans\nto keep the data center running.",
      {
        fontFamily: FONT,
        fontSize: "20px",
        color: WHITE,
        align: "center",
        lineSpacing: 10
      }
    ).setOrigin(0.5);

    const startButton = this.add.rectangle(
      GAME_WIDTH / 2,
      690,
      320,
      82,
      BLUE
    ).setInteractive({ useHandCursor: true });

    startButton.setStrokeStyle(2, 0x69B7FF);

    const startText = this.add.text(
      GAME_WIDTH / 2,
      690,
      "START GAME",
      {
        fontFamily: FONT,
        fontSize: "25px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    startButton.on("pointerover", () => {
      startButton.setFillStyle(0x086BC4);
    });

    startButton.on("pointerout", () => {
      startButton.setFillStyle(BLUE);
    });

    startButton.on("pointerdown", () => {
      this.startGame();
    });

    this.startOverlay.add([
      shade,
      panel,
      title,
      subtitle,
      instructions,
      startButton,
      startText
    ]);
  }

  createGameOverScreen() {
    this.gameOverOverlay = this.add.container(0, 0)
      .setDepth(40);

    const shade = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x06101d,
      0.85
    );

    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      520,
      720,
      420,
      0x0D2035,
      0.98
    );
    panel.setStrokeStyle(3, BLUE);

    this.gameOverTitle = this.add.text(
      GAME_WIDTH / 2,
      380,
      "TIME'S UP",
      {
        fontFamily: FONT,
        fontSize: "58px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    this.finalScoreText = this.add.text(
      GAME_WIDTH / 2,
      495,
      "FINAL SCORE: 0",
      {
        fontFamily: FONT,
        fontSize: "31px",
        fontStyle: "bold",
        color: LIGHT_BLUE
      }
    ).setOrigin(0.5);

    const message = this.add.text(
      GAME_WIDTH / 2,
      565,
      "Thanks for keeping the data center cool!",
      {
        fontFamily: FONT,
        fontSize: "18px",
        color: WHITE
      }
    ).setOrigin(0.5);

    const replayButton = this.add.rectangle(
      GAME_WIDTH / 2,
      690,
      320,
      82,
      BLUE
    ).setInteractive({ useHandCursor: true });

    replayButton.setStrokeStyle(2, 0x69B7FF);

    const replayText = this.add.text(
      GAME_WIDTH / 2,
      690,
      "PLAY AGAIN",
      {
        fontFamily: FONT,
        fontSize: "25px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    replayButton.on("pointerover", () => {
      replayButton.setFillStyle(0x086BC4);
    });

    replayButton.on("pointerout", () => {
      replayButton.setFillStyle(BLUE);
    });

    replayButton.on("pointerdown", () => {
      this.resetGame();
    });

    this.gameOverOverlay.add([
      shade,
      panel,
      this.gameOverTitle,
      this.finalScoreText,
      message,
      replayButton,
      replayText
    ]);

    this.gameOverOverlay.setVisible(false);
  }

  showStartScreen() {
    this.startOverlay.setVisible(true);
    this.gameOverOverlay.setVisible(false);
    this.setGameplayVisible(false);
  }

  setGameplayVisible(visible) {
    this.rackUI.forEach(item => item.panel.setVisible(visible));
    this.pressurePanel.setVisible(visible);
    this.pumpButton.setVisible(visible);
    this.fanButton.setVisible(visible);
    this.controlHint.setVisible(visible);
  }

  startGame() {
    this.startOverlay.setVisible(false);
    this.gameOverOverlay.setVisible(false);

    this.gameState = "playing";
    this.timeRemaining = 60;
    this.score = 0;
    this.elapsed = 0;
    this.lastSecond = 0;
    this.lastScoreUpdate = 0;
    this.pumpActive = false;
    this.fansActive = false;
    this.rackTemperatures = [62, 68, 64];
    this.pressure = 72;

    this.setGameplayVisible(true);
    this.updateDisplay();
  }

  resetGame() {
    this.startGame();
  }

  activatePump() {
    this.pumpActive = true;
    this.pressure = Math.min(95, this.pressure + 5);

    // CDU pump reduces temperature across all racks.
    this.rackTemperatures = this.rackTemperatures.map(
      temp => Math.max(35, temp - 5)
    );

    this.score += 10;
    this.updateDisplay();

    this.tweens.add({
      targets: this.pumpButton,
      scaleX: 0.95,
      scaleY: 0.95,
      duration: 100,
      yoyo: true
    });
  }

  activateFans() {
    this.fansActive = true;

    // Cooling fans provide additional rack cooling.
    this.rackTemperatures = this.rackTemperatures.map(
      temp => Math.max(35, temp - 3)
    );

    this.pressure = Math.max(55, this.pressure - 1);
    this.score += 10;
    this.updateDisplay();

    this.tweens.add({
      targets: this.fanButton,
      scaleX: 0.95,
      scaleY: 0.95,
      duration: 100,
      yoyo: true
    });
  }

  updateDisplay() {
    this.rackTemperatures.forEach((temp, index) => {
      const item = this.rackUI[index];

      item.temperature.setText(`${Math.round(temp)}°C`);

      let color = LIGHT_BLUE;
      let barColor = BLUE;

      if (temp >= 80) {
        color = "#FFB454";
        barColor = 0xFF9D32;
      }

      if (temp >= 90) {
        color = "#FF6666";
        barColor = 0xFF3333;
      }

      item.temperature.setColor(color);
      item.bar.setFillStyle(barColor);

      const barWidth = Phaser.Math.Clamp(
        (temp / 100) * 130,
        0,
        130
      );

      item.bar.width = barWidth;
    });

    this.pressureValue.setText(`${Math.round(this.pressure)} PSI`);

    if (this.pressure < 55) {
      this.pressureStatus.setText("LOW PRESSURE");
      this.pressureStatus.setColor("#FFB454");
    } else if (this.pressure > 90) {
      this.pressureStatus.setText("HIGH PRESSURE");
      this.pressureStatus.setColor("#FFB454");
    } else {
      this.pressureStatus.setText("SYSTEM NORMAL");
      this.pressureStatus.setColor("#64D99B");
    }

    this.scoreText.setText(this.score);
    this.timerText.setText(Math.ceil(this.timeRemaining));
  }

  update(time, delta) {
    if (this.gameState !== "playing") return;

    const dt = delta / 1000;

    this.elapsed += dt;
    this.timeRemaining -= dt;

    // Heat gradually builds in all server racks.
    this.rackTemperatures = this.rackTemperatures.map(temp => {
      let increase = 0.55;

      if (temp >= 80) increase = 0.75;

      return Math.min(110, temp + increase * dt);
    });

    // Pressure slowly drifts during operation.
    this.pressure += Math.sin(this.elapsed * 0.8) * 0.035;

    // Cooling controls remain active briefly after each tap.
    // The player must keep using them throughout the round.
    if (this.elapsed - this.lastScoreUpdate >= 1) {
      this.lastScoreUpdate = this.elapsed;

      const averageTemp =
        this.rackTemperatures.reduce((a, b) => a + b, 0) /
        this.rackTemperatures.length;

      if (averageTemp < 75) {
        this.score += 2;
      }
    }

    if (this.timeRemaining <= 0) {
      this.timeRemaining = 0;
      this.endGame();
      return;
    }

    // Overheating any rack ends the round.
    if (this.rackTemperatures.some(temp => temp >= 100)) {
      this.endGame(true);
      return;
    }

    this.updateDisplay();
  }

  endGame(overheated = false) {
    this.gameState = "over";
    this.setGameplayVisible(false);

    this.gameOverTitle.setText(
      overheated ? "SYSTEM OVERHEATED" : "DATA CENTER SAVED!"
    );

    this.finalScoreText.setText(`FINAL SCORE: ${this.score}`);

    this.gameOverOverlay.setVisible(true);
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: DARK,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  input: {
    activePointers: 3
  },
  scene: {
    preload: function() {
      this.load.image(
        "dataCenter",
        "a_crisp_cinematic_isometric_3d_rendered_industria.png"
      );
    },
    create: function() {
      KeepItCool.prototype.create.call(this);
    },
    update: function(time, delta) {
      KeepItCool.prototype.update.call(this, time, delta);
    }
  }
};

// Use a real Phaser Scene instance.
class KeepItCoolScene extends KeepItCool {}

const finalConfig = {
  ...config,
  scene: KeepItCoolScene
};

const game = new Phaser.Game(finalConfig);
