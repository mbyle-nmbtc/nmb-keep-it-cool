
// ==========================================
// NMBTC - KEEP IT COOL
// Single Button Pressure Control Challenge
// Phaser 3.90.0
// ==========================================

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const BLUE = 0x004EA8;
const BLUE_LIGHT = 0x2679CF;
const DARK = 0x101820;
const WHITE = 0xFFFFFF;
const GREEN = 0x39C879;
const YELLOW = 0xF4C542;
const RED = 0xE94B4B;

const FONT = "Verdana, sans-serif";
const GAME_DURATION = 60;

class KeepItCool extends Phaser.Scene {

  constructor() {
    super("KeepItCool");
  }

  preload() {
    this.load.image(
      "datacenter",
      "a_crisp_cinematic_isometric_3d_rendered_industria.png"
    );
  }

  create() {
    this.createBackground();
    this.createHeader();
    this.showStartScreen();

    this.input.on("pointerup", () => {
      this.setButtonHeld(false);
    });

    this.input.on("pointerupoutside", () => {
      this.setButtonHeld(false);
    });

    this.game.events.on("blur", () => {
      this.setButtonHeld(false);
    });
  }

  // ==========================================
  // BACKGROUND
  // ==========================================

  createBackground() {
    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      DARK
    );

    if (this.textures.exists("datacenter")) {
      const bg = this.add.image(
        GAME_WIDTH / 2,
        GAME_HEIGHT / 2,
        "datacenter"
      );

      const scale = Math.max(
        GAME_WIDTH / bg.width,
        GAME_HEIGHT / bg.height
      );

      bg.setScale(scale);
      bg.setDepth(0);
    }

    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x07111D,
      0.58
    ).setDepth(1);
  }

  // ==========================================
  // HEADER
  // ==========================================

  createHeader() {
    this.add.text(70, 38, "NMBTC", {
      fontFamily: FONT,
      fontSize: "34px",
      fontStyle: "bold",
      color: "#FFFFFF"
    }).setDepth(10);

    this.add.rectangle(70, 92, 1780, 2, BLUE)
      .setOrigin(0, 0.5)
      .setDepth(10);

    this.add.text(70, 118, "KEEP IT COOL", {
      fontFamily: FONT,
      fontSize: "25px",
      fontStyle: "bold",
      color: "#FFFFFF",
      letterSpacing: 3
    }).setDepth(10);

    this.add.text(1850, 121, "AI DATA CENTER COOLING CHALLENGE", {
      fontFamily: FONT,
      fontSize: "17px",
      color: "#B9C8D8",
      letterSpacing: 1
    }).setOrigin(1, 0).setDepth(10);
  }

  // ==========================================
  // START SCREEN
  // ==========================================

  showStartScreen() {
    this.startOverlay = this.add.container(0, 0).setDepth(30);

    const panel = this.add.rectangle(
      960, 565, 900, 610, 0x101B28, 0.96
    ).setStrokeStyle(3, BLUE);

    const title = this.add.text(960, 330, "KEEP IT COOL", {
      fontFamily: FONT,
      fontSize: "58px",
      fontStyle: "bold",
      color: "#FFFFFF"
    }).setOrigin(0.5);

    const subtitle = this.add.text(
      960, 410,
      "MAINTAIN THE PERFECT PRESSURE",
      {
        fontFamily: FONT,
        fontSize: "23px",
        color: "#65A9F2",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    const instructions = this.add.text(
      960, 515,
      "Your cooling system is under pressure.\n\n" +
      "HOLD the button to increase pressure.\n" +
      "RELEASE to let pressure decrease.\n\n" +
      "Keep the gauge inside the GREEN zone\n" +
      "for 60 seconds without losing control.",
      {
        fontFamily: FONT,
        fontSize: "23px",
        color: "#FFFFFF",
        align: "center",
        lineSpacing: 13
      }
    ).setOrigin(0.5);

    const safeZone = this.add.text(
      960, 700,
      "OPERATING RANGE: 65–75 PSI",
      {
        fontFamily: FONT,
        fontSize: "21px",
        fontStyle: "bold",
        color: "#39C879"
      }
    ).setOrigin(0.5);

    const startButton = this.add.rectangle(
      960, 825, 390, 88, BLUE
    ).setInteractive({ useHandCursor: true });

    const startLabel = this.add.text(
      960, 825, "START CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "25px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    startButton.on("pointerover", () => {
      startButton.setFillStyle(BLUE_LIGHT);
    });

    startButton.on("pointerout", () => {
      startButton.setFillStyle(BLUE);
    });

    startButton.on("pointerdown", () => {
      this.startOverlay.destroy();
      this.startGame();
    });

    this.startOverlay.add([
      panel,
      title,
      subtitle,
      instructions,
      safeZone,
      startButton,
      startLabel
    ]);
  }

  // ==========================================
  // GAME SETUP
  // ==========================================

  startGame() {
    this.gameActive = true;
    this.buttonHeld = false;

    this.elapsed = 0;
    this.remaining = GAME_DURATION;

    this.pressure = 70;
    this.outOfRangeTime = 0;
    this.timeInRange = 0;

    this.pressureHistory = 0;
    this.disturbance = 0;
    this.disturbanceTimer = 0;

    this.createGameInterface();
    this.updateGameInterface();
  }

  // ==========================================
  // GAME INTERFACE
  // ==========================================

  createGameInterface() {
    this.gameUI = this.add.container(0, 0).setDepth(15);

    // Main information panel

    const panel = this.add.rectangle(
      960, 565, 1180, 770, 0x101B28, 0.91
    ).setStrokeStyle(2, 0x476078);

    // Timer

    this.timerLabel = this.add.text(
      960, 205, "60",
      {
        fontFamily: FONT,
        fontSize: "76px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    this.add.text(960, 285, "SECONDS REMAINING", {
      fontFamily: FONT,
      fontSize: "17px",
      color: "#AFC1D3",
      letterSpacing: 2
    }).setOrigin(0.5);

    // Pressure reading

    this.pressureLabel = this.add.text(
      960, 385, "70.0",
      {
        fontFamily: FONT,
        fontSize: "100px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    this.add.text(960, 475, "PSI", {
      fontFamily: FONT,
      fontSize: "24px",
      color: "#AFC1D3",
      letterSpacing: 3
    }).setOrigin(0.5);

    // Gauge

    this.gaugeGraphics = this.add.graphics();

    this.gaugeX = 410;
    this.gaugeY = 545;
    this.gaugeWidth = 1100;
    this.gaugeHeight = 34;

    // Gauge labels

    this.gaugeMinLabel = this.add.text(
      this.gaugeX, 595, "0 PSI",
      {
        fontFamily: FONT,
        fontSize: "17px",
        color: "#AFC1D3"
      }
    );

    this.gaugeMaxLabel = this.add.text(
      this.gaugeX + this.gaugeWidth, 595, "100 PSI",
      {
        fontFamily: FONT,
        fontSize: "17px",
        color: "#AFC1D3"
      }
    ).setOrigin(1, 0);

    // Operating range label

    this.add.text(
      960, 650, "OPTIMAL OPERATING RANGE: 65–75 PSI",
      {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: "#39C879",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    // Status message

    this.statusLabel = this.add.text(
      960, 710, "SYSTEM PRESSURE STABLE",
      {
        fontFamily: FONT,
        fontSize: "21px",
        fontStyle: "bold",
        color: "#39C879",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    // Warning progress bar

    this.warningGraphics = this.add.graphics();

    // Main button

    this.createControlButton();

    // Instruction

    this.instructionLabel = this.add.text(
      960, 990,
      "HOLD TO INCREASE PRESSURE  •  RELEASE TO DECREASE",
      {
        fontFamily: FONT,
        fontSize: "19px",
        color: "#FFFFFF",
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.gameUI.add([
      panel,
      this.timerLabel,
      this.pressureLabel,
      this.gaugeGraphics,
      this.gaugeMinLabel,
      this.gaugeMaxLabel,
      this.statusLabel,
      this.warningGraphics,
      this.instructionLabel
    ]);
  }

  // ==========================================
  // CONTROL BUTTON
  // ==========================================

  createControlButton() {
    this.buttonContainer = this.add.container(960, 865);

    this.buttonShadow = this.add.rectangle(
      0, 10, 440, 110, 0x000000, 0.35
    );

    this.controlButton = this.add.rectangle(
      0, 0, 440, 110, BLUE
    ).setInteractive({ useHandCursor: true });

    this.buttonLabel = this.add.text(
      0, 0, "PRESS & HOLD",
      {
        fontFamily: FONT,
        fontSize: "30px",
        fontStyle: "bold",
        color: "#FFFFFF",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    this.buttonContainer.add([
      this.buttonShadow,
      this.controlButton,
      this.buttonLabel
    ]);

    this.controlButton.on("pointerdown", () => {
      if (!this.gameActive) return;
      this.setButtonHeld(true);
    });

    this.controlButton.on("pointerover", () => {
      if (!this.buttonHeld) {
        this.controlButton.setFillStyle(BLUE_LIGHT);
      }
    });

    this.controlButton.on("pointerout", () => {
      if (!this.buttonHeld) {
        this.controlButton.setFillStyle(BLUE);
      }
    });
  }

  setButtonHeld(held) {
    if (!this.gameActive) return;

    this.buttonHeld = held;

    if (held) {
      this.controlButton.setFillStyle(0x2679CF);
      this.buttonLabel.setText("INCREASING PRESSURE");
      this.buttonContainer.setY(870);
    } else {
      this.controlButton.setFillStyle(BLUE);
      this.buttonLabel.setText("PRESS & HOLD");
      this.buttonContainer.setY(865);
    }
  }

  // ==========================================
  // GAME UPDATE
  // ==========================================

  update(time, delta) {
    if (!this.gameActive) return;

    const dt = Math.min(delta / 1000, 0.05);

    this.elapsed += dt;
    this.remaining = Math.max(0, GAME_DURATION - this.elapsed);

    this.updatePressure(dt);
    this.checkPressureRange(dt);
    this.updateGameInterface();

    if (this.remaining <= 0) {
      this.finishGame(true);
    }
  }

  // ==========================================
  // PRESSURE SIMULATION
  // ==========================================

  updatePressure(dt) {
    const progress = this.elapsed / GAME_DURATION;

    // Player control:
    // Holding increases pressure.
    // Releasing allows pressure to fall.

    const pumpRate = this.buttonHeld ? 11.5 : -7.5;

    // Pressure disturbances gradually become stronger.

    const difficulty = 1 + progress * 1.25;

    const waveOne =
      Math.sin(this.elapsed * 0.55) * 2.0 * difficulty;

    const waveTwo =
      Math.sin(this.elapsed * 1.35) * 1.1 * difficulty;

    const waveThree =
      Math.sin(this.elapsed * 2.1) * 0.55 * difficulty;

    // Occasional pressure surges and drops.

    this.disturbanceTimer -= dt;

    if (this.disturbanceTimer <= 0) {
      this.disturbanceTimer = Phaser.Math.FloatBetween(
        3.5,
        Math.max(2.0, 6.5 - progress * 3)
      );

      const intensity = 1 + progress * 1.5;

      this.disturbance = Phaser.Math.FloatBetween(
        -1,
        1
      ) * 3.2 * intensity;
    }

    this.disturbance *= Math.pow(0.35, dt);

    const environmentalChange =
      waveOne + waveTwo + waveThree + this.disturbance;

    this.pressure += (
      pumpRate + environmentalChange
    ) * dt;

    this.pressure = Phaser.Math.Clamp(
      this.pressure,
      0,
      100
    );
  }

  // ==========================================
  // SAFE ZONE / FAILURE
  // ==========================================

  checkPressureRange(dt) {
    const inRange =
      this.pressure >= 65 &&
      this.pressure <= 75;

    if (inRange) {
      this.outOfRangeTime = 0;
      this.timeInRange += dt;

      this.statusLabel.setText("SYSTEM PRESSURE STABLE");
      this.statusLabel.setColor("#39C879");

      return;
    }

    this.outOfRangeTime += dt;

    if (this.pressure < 65) {
      this.statusLabel.setText("PRESSURE TOO LOW");
    } else {
      this.statusLabel.setText("PRESSURE TOO HIGH");
    }

    this.statusLabel.setColor("#F4C542");

    if (this.outOfRangeTime >= 2.5) {
      this.finishGame(false);
    }
  }

  // ==========================================
  // UPDATE DISPLAY
  // ==========================================

  updateGameInterface() {
    this.timerLabel.setText(
      Math.ceil(this.remaining).toString()
    );

    this.pressureLabel.setText(
      this.pressure.toFixed(1)
    );

    const inRange =
      this.pressure >= 65 &&
      this.pressure <= 75;

    if (inRange) {
      this.pressureLabel.setColor("#39C879");
    } else if (
      this.pressure < 62 ||
      this.pressure > 78
    ) {
      this.pressureLabel.setColor("#E94B4B");
    } else {
      this.pressureLabel.setColor("#F4C542");
    }

    this.drawGauge();
    this.drawWarningBar();
  }

  // ==========================================
  // GAUGE
  // ==========================================

  drawGauge() {
    const g = this.gaugeGraphics;

    g.clear();

    const x = this.gaugeX;
    const y = this.gaugeY;
    const w = this.gaugeWidth;
    const h = this.gaugeHeight;

    // Gauge background

    g.fillStyle(0x394958, 1);
    g.fillRoundedRect(x, y, w, h, 12);

    // Danger zones

    g.fillStyle(RED, 1);
    g.fillRoundedRect(x, y, w * 0.65, h, 12);

    g.fillStyle(RED, 1);
    g.fillRoundedRect(
      x + w * 0.75,
      y,
      w * 0.25,
      h,
      12
    );

    // Yellow warning zones

    g.fillStyle(YELLOW, 1);
    g.fillRect(x + w * 0.60, y, w * 0.05, h);

    g.fillStyle(YELLOW, 1);
    g.fillRect(x + w * 0.75, y, w * 0.05, h);

    // Green operating zone

    g.fillStyle(GREEN, 1);
    g.fillRect(
      x + w * 0.65,
      y,
      w * 0.10,
      h
    );

    // Current pressure marker

    const markerX = x + (this.pressure / 100) * w;

    g.fillStyle(WHITE, 1);
    g.fillTriangle(
      markerX,
      y - 18,
      markerX - 13,
      y - 38,
      markerX + 13,
      y - 38
    );

    g.lineStyle(4, WHITE, 1);
    g.strokeLineShape(
      new Phaser.Geom.Line(
        markerX,
        y - 15,
        markerX,
        y + h + 12
      )
    );

    // Gauge outline

    g.lineStyle(2, 0xFFFFFF, 0.5);
    g.strokeRoundedRect(x, y, w, h, 12);
  }

  // ==========================================
  // WARNING BAR
  // ==========================================

  drawWarningBar() {
    const g = this.warningGraphics;

    g.clear();

    const maxTime = 2.5;
    const progress = Phaser.Math.Clamp(
      this.outOfRangeTime / maxTime,
      0,
      1
    );

    const x = 660;
    const y = 755;
    const w = 600;
    const h = 12;

    g.fillStyle(0x394958, 1);
    g.fillRoundedRect(x, y, w, h, 6);

    if (progress > 0) {
      g.fillStyle(
        progress > 0.65 ? RED : YELLOW,
        1
      );

      g.fillRoundedRect(
        x,
        y,
        w * progress,
        h,
        6
      );
    }
  }

  // ==========================================
  // END GAME
  // ==========================================

  finishGame(success) {
    if (!this.gameActive) return;

    this.gameActive = false;
    this.buttonHeld = false;

    const survived = Math.floor(this.elapsed);

    this.endOverlay = this.add.container(0, 0)
      .setDepth(50);

    const panel = this.add.rectangle(
      960, 565, 900, 600, 0x101B28, 0.98
    ).setStrokeStyle(
      3,
      success ? GREEN : RED
    );

    const title = this.add.text(
      960, 355,
      success ? "SYSTEM STABILIZED" : "SYSTEM FAILURE",
      {
        fontFamily: FONT,
        fontSize: success ? "43px" : "48px",
        fontStyle: "bold",
        color: success ? "#39C879" : "#E94B4B"
      }
    ).setOrigin(0.5);

    const subtitle = this.add.text(
      960, 445,
      success
        ? "You maintained optimal cooling pressure."
        : "Pressure remained outside the operating range.",
      {
        fontFamily: FONT,
        fontSize: "21px",
        color: "#FFFFFF",
        align: "center"
      }
    ).setOrigin(0.5);

    const timeLabel = this.add.text(
      960, 555,
      `${survived} SECONDS`,
      {
        fontFamily: FONT,
        fontSize: "54px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    const timeDescription = this.add.text(
      960, 620,
      "TIME SURVIVED",
      {
        fontFamily: FONT,
        fontSize: "17px",
        color: "#AFC1D3",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    const accuracy = Math.round(
      (this.timeInRange / Math.max(this.elapsed, 1)) * 100
    );

    const accuracyLabel = this.add.text(
      960, 685,
      `TIME IN OPTIMAL RANGE: ${accuracy}%`,
      {
        fontFamily: FONT,
        fontSize: "19px",
        color: "#39C879"
      }
    ).setOrigin(0.5);

    const restartButton = this.add.rectangle(
      960, 805, 390, 85, BLUE
    ).setInteractive({ useHandCursor: true });

    const restartLabel = this.add.text(
      960, 805, "PLAY AGAIN",
      {
        fontFamily: FONT,
        fontSize: "25px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    restartButton.on("pointerover", () => {
      restartButton.setFillStyle(BLUE_LIGHT);
    });

    restartButton.on("pointerout", () => {
      restartButton.setFillStyle(BLUE);
    });

    restartButton.on("pointerdown", () => {
      this.endOverlay.destroy();

      if (this.gameUI) {
        this.gameUI.destroy(true);
      }

      if (this.buttonContainer) {
        this.buttonContainer.destroy(true);
      }

      this.startGame();
    });

    this.endOverlay.add([
      panel,
      title,
      subtitle,
      timeLabel,
      timeDescription,
      accuracyLabel,
      restartButton,
      restartLabel
    ]);
  }
}

// ==========================================
// PHASER CONFIG
// ==========================================

const config = {
  type: Phaser.AUTO,
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  parent: "game",
  backgroundColor: "#101820",

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  input: {
    activePointers: 3
  },

  scene: [KeepItCool]
};

const game = new Phaser.Game(config);
