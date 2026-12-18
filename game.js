// ==========================================
// NMBTC KEEP IT COOL
// AI DATA CENTER COOLING CHALLENGE
// REBUILT GAMEPLAY
// ==========================================

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const BLUE = 0x004EA8;
const WHITE = "#FFFFFF";
const FONT = "Verdana, sans-serif";

class KeepItCool extends Phaser.Scene {

  constructor() {
    super("KeepItCool");

    // These visual references must survive game resets.
    this.rackDisplays = [];
    this.rackBars = [];

    this.resetValues();
  }

  resetValues() {
    this.gameRunning = false;
    this.gameFinished = false;

    this.timeRemaining = 60;
    this.elapsedTime = 0;
    this.score = 0;

    this.pressure = 76;

    this.temperatures = [62, 66, 64];
    this.selectedRack = -1;

    this.pumpCooldown = 0;
    this.fanCooldown = 0;

    this.pumpBoost = 0;
    this.fanBoost = 0;

    this.hotspotRack = -1;
    this.hotspotRemaining = 0;
    this.hotspotTimer = 5;

    this.messageRemaining = 0;
    this.message = "";
  }

  // ==========================================
  // LOAD BACKGROUND
  // ==========================================

  preload() {
    // Use the exact existing uploaded filename.
    this.load.image(
      "dataCenter",
      "a_crisp_cinematic_isometric_3d_rendered_industria.png"
    );
  }

  // ==========================================
  // CREATE
  // ==========================================

  create() {

    this.background = this.add.image(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      "dataCenter"
    );

    this.background.setDisplaySize(
      GAME_WIDTH,
      GAME_HEIGHT
    );

    this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x07111d,
      0.34
    );

    this.createHeader();
    this.createRackDisplays();
    this.createPressureDisplay();
    this.createControls();
    this.createStartScreen();

    this.updateInterface();
  }

  // ==========================================
  // GAME LOOP
  // ==========================================

  update(time, delta) {
    if (!this.gameRunning || this.gameFinished) return;

    const dt = Math.min(delta / 1000, 0.05);

    this.elapsedTime += dt;
    this.timeRemaining -= dt;

    this.pumpCooldown = Math.max(0, this.pumpCooldown - dt);
    this.fanCooldown = Math.max(0, this.fanCooldown - dt);
    this.pumpBoost = Math.max(0, this.pumpBoost - dt);
    this.fanBoost = Math.max(0, this.fanBoost - dt);

    // The loop steadily loses pressure.
    // Low pressure makes every rack heat faster.
    this.pressure = Math.max(
      15,
      this.pressure - 0.58 * dt
    );

    const progress = Phaser.Math.Clamp(
      this.elapsedTime / 60,
      0,
      1
    );

    const baseHeatRate = 0.72 + progress * 0.48;

    let passiveCooling = this.pressure >= 65
      ? 0.20
      : (this.pressure >= 45 ? 0.08 : 0);

    if (this.pressure < 45) passiveCooling -= 0.10;

    const pumpCooling = this.pumpBoost > 0 ? 0.62 : 0;

    // ------------------------------------------
    // RANDOM HOTSPOT EVENTS
    // ------------------------------------------

    if (this.hotspotRack === -1) {

      this.hotspotTimer -= dt;

      if (this.hotspotTimer <= 0) {

        this.hotspotRack = Phaser.Math.Between(0, 2);
        this.hotspotRemaining = 7;

        this.showMessage(
          "HOTSPOT! SELECT RACK 0" +
          (this.hotspotRack + 1) +
          " AND COOL IT NOW!"
        );
      }

    } else {

      this.hotspotRemaining -= dt;

      if (this.hotspotRemaining <= 0) {

        this.hotspotRack = -1;

        const interval = Phaser.Math.Linear(
          8,
          3.5,
          progress
        );

        this.hotspotTimer = Phaser.Math.FloatBetween(
          interval * 0.75,
          interval * 1.25
        );

        this.showMessage(
          "HOTSPOT CLEARED — CHECK ALL RACKS"
        );
      }
    }

    // ------------------------------------------
    // UPDATE SERVER RACK TEMPERATURES
    // ------------------------------------------

    this.temperatures = this.temperatures.map(
      (temp, i) => {

        let heat = baseHeatRate;

        if (this.pressure < 45) heat += 0.30;
        if (this.pressure < 30) heat += 0.25;

        if (i === this.hotspotRack) {
          heat += 1.05;
        }

        let cooling = passiveCooling + pumpCooling;

        if (i === this.selectedRack && this.fanBoost > 0) {
          cooling += 1.05;
        }

        return temp + (heat - cooling) * dt;
      }
    );

    // ------------------------------------------
    // SCORE
    // ------------------------------------------

    if (this.temperatures.every(t => t < 80)) {
      this.score += 18 * dt;
    } else {
      this.score += 5 * dt;
    }

    this.updateInterface();

    // ------------------------------------------
    // CHECK FOR OVERHEATING
    // ------------------------------------------

    if (this.temperatures.some(temp => temp >= 100)) {
      this.endGame(false);
      return;
    }

    // ------------------------------------------
    // MESSAGE TIMER
    // ------------------------------------------

    if (this.messageRemaining > 0) {

      this.messageRemaining -= dt;

      if (this.messageRemaining <= 0) {

        this.messageText.setText(
          this.selectedRack === -1
            ? "STEP 1: SELECT A SERVER RACK TO ENABLE CONTROLS"
            : "RACK 0" +
              (this.selectedRack + 1) +
              " SELECTED — CHOOSE A COOLING ACTION"
        );

        this.messageText.setColor("#8FC2F1");
      }
    }

    // ------------------------------------------
    // WIN CONDITION
    // ------------------------------------------

    if (this.timeRemaining <= 0) {

      this.timeRemaining = 0;
      this.endGame(true);
    }
  }

  // ==========================================
  // HEADER
  // ==========================================

  createHeader() {

    this.add.rectangle(
      GAME_WIDTH / 2,
      66,
      GAME_WIDTH,
      132,
      0x07111d,
      0.90
    );

    this.add.rectangle(
      0,
      130,
      GAME_WIDTH,
      3,
      BLUE,
      1
    ).setOrigin(0, 0.5);

    this.add.text(
      72,
      37,
      "NMBTC",
      {
        fontFamily: FONT,
        fontSize: "46px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.add.text(
      76,
      91,
      "PRECISION COMPONENTS",
      {
        fontFamily: FONT,
        fontSize: "15px",
        color: "#AAB8C7",
        letterSpacing: 2
      }
    );

    this.add.text(
      960,
      43,
      "KEEP IT COOL",
      {
        fontFamily: FONT,
        fontSize: "36px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5, 0);

    this.add.text(
      960,
      91,
      "AI DATA CENTER COOLING CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "16px",
        color: "#B8C8D8",
        letterSpacing: 2
      }
    ).setOrigin(0.5, 0);

    this.timerText = this.add.text(
      1770,
      42,
      "60",
      {
        fontFamily: FONT,
        fontSize: "48px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(1, 0);

    this.add.text(
      1770,
      96,
      "SECONDS LEFT",
      {
        fontFamily: FONT,
        fontSize: "14px",
        color: "#B8C8D8"
      }
    ).setOrigin(1, 0);
  }

  // ==========================================
  // SERVER RACK DISPLAYS
  // ==========================================

  createRackDisplays() {

    const names = [
      "SERVER RACK 01",
      "SERVER RACK 02",
      "SERVER RACK 03"
    ];

    this.add.text(
      55,
      765,
      "STEP 1  /  SELECT A SERVER RACK",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: WHITE,
        letterSpacing: 1
      }
    );

    const startX = 55;
    const cardY = 805;
    const cardWidth = 330;
    const cardHeight = 190;
    const gap = 16;

    names.forEach((name, i) => {

      const x = startX + i * (cardWidth + gap);

      const panel = this.add.rectangle(
        x + cardWidth / 2,
        cardY + cardHeight / 2,
        cardWidth,
        cardHeight,
        0x07111d,
        0.95
      );

      panel.setStrokeStyle(
        3,
        i === this.selectedRack ? BLUE : 0x52718f,
        1
      );

      panel.setInteractive({
        useHandCursor: true
      });

      panel.on("pointerdown", () => {

        if (!this.gameRunning || this.gameFinished) return;

        this.selectRack(i);
      });

      this.add.text(
        x + 20,
        cardY + 22,
        name,
        {
          fontFamily: FONT,
          fontSize: "17px",
          fontStyle: "bold",
          color: WHITE
        }
      );

      const tempText = this.add.text(
        x + cardWidth - 20,
        cardY + 17,
        "62°C",
        {
          fontFamily: FONT,
          fontSize: "29px",
          fontStyle: "bold",
          color: WHITE
        }
      ).setOrigin(1, 0);

      const barBackground = this.add.rectangle(
        x + 20,
        cardY + 95,
        cardWidth - 40,
        17,
        0x26384b
      ).setOrigin(0, 0.5);

      const bar = this.add.rectangle(
        x + 20,
        cardY + 95,
        1,
        17,
        BLUE
      ).setOrigin(0, 0.5);

      const statusText = this.add.text(
        x + 20,
        cardY + 130,
        "TEMPERATURE NORMAL",
        {
          fontFamily: FONT,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#AFC5D8"
        }
      );

      const selectionText = this.add.text(
        x + cardWidth - 20,
        cardY + 162,
        i === this.selectedRack
          ? "SELECTED — READY"
          : "TAP TO SELECT",
        {
          fontFamily: FONT,
          fontSize: "10px",
          color: "#8FC2F1"
        }
      ).setOrigin(1, 0);

      this.rackDisplays.push({
        panel,
        tempText,
        statusText,
        selectionText
      });

      this.rackBars.push({
        bar,
        maxWidth: cardWidth - 40
      });
    });
  }

  // ==========================================
  // SELECT A RACK
  // ==========================================

  selectRack(index) {

    this.selectedRack = index;

    if (this.controlHint) {
      this.controlHint.setText(
        "RACK 0" +
        (index + 1) +
        " SELECTED — CHOOSE A COOLING ACTION"
      );
    }

    const rackNumber = index + 1;

    this.showMessage(
      "SERVER RACK 0" + rackNumber + " SELECTED"
    );

    this.updateInterface();
  }

  // ==========================================
  // PRESSURE DISPLAY
  // ==========================================

  createPressureDisplay() {

    const x = 1510;
    const y = 805;
    const width = 355;
    const height = 190;

    const panel = this.add.rectangle(
      x + width / 2,
      y + height / 2,
      width,
      height,
      0x07111d,
      0.95
    );

    panel.setStrokeStyle(2, 0x52718f, 0.8);

    this.add.text(
      x + 22,
      y + 22,
      "CDU COOLING LOOP",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.pressureText = this.add.text(
      x + 22,
      y + 62,
      "76 PSI",
      {
        fontFamily: FONT,
        fontSize: "36px",
        fontStyle: "bold",
        color: WHITE
      }
    );

    this.pressureStatus = this.add.text(
      x + width - 22,
      y + 80,
      "NORMAL PRESSURE",
      {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#AFC5D8"
      }
    ).setOrigin(1, 0.5);

    this.pressureBarBackground = this.add.rectangle(
      x + 22,
      y + 140,
      width - 44,
      17,
      0x26384b
    ).setOrigin(0, 0.5);

    this.pressureBar = this.add.rectangle(
      x + 22,
      y + 140,
      1,
      17,
      BLUE
    ).setOrigin(0, 0.5);

    this.pressureBarMaxWidth = width - 44;
  }

  // ==========================================
  // CONTROL CONSOLE
  // ==========================================

  createControls() {

    this.add.text(
      1300,
      745,
      "STEP 2  /  COOLING SYSTEM CONTROLS",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: WHITE,
        letterSpacing: 1
      }
    ).setOrigin(0.5);

    this.controlHint = this.add.text(
      1300,
      785,
      "SELECT A SERVER RACK TO UNLOCK BOTH CONTROLS",
      {
        fontFamily: FONT,
        fontSize: "12px",
        color: "#B8C8D8",
        align: "center"
      }
    ).setOrigin(0.5);

    this.pumpButton = this.createButton(
      1300,
      865,
      360,
      86,
      "RESTORE COOLANT FLOW",
      "REBUILD PRESSURE FOR ALL 3 RACKS",
      () => this.activatePump()
    );

    this.fanButton = this.createButton(
      1300,
      970,
      360,
      86,
      "BOOST RACK COOLING",
      "RAPIDLY COOL THE SELECTED RACK",
      () => this.activateFans()
    );

    this.messageText = this.add.text(
      1300,
      1050,
      "STEP 1: SELECT A SERVER RACK TO ENABLE CONTROLS",
      {
        fontFamily: FONT,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#8FC2F1",
        align: "center"
      }
    ).setOrigin(0.5);
  }

  // ==========================================
  // BUTTON CREATION
  // ==========================================

  createButton(x, y, width, height, title, subtitle, callback) {

    const shadow = this.add.rectangle(
      x,
      y + 5,
      width,
      height,
      0x000000,
      0.4
    ).setDepth(19);

    const background = this.add.rectangle(
      x,
      y,
      width,
      height,
      BLUE,
      1
    ).setDepth(20);

    background.setStrokeStyle(
      2,
      0x78A9DC,
      1
    );

    // Controls remain visibly locked until a rack is selected.
    background.disableInteractive();

    const titleText = this.add.text(
      x,
      y - 10,
      title,
      {
        fontFamily: FONT,
        fontSize: "19px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5).setDepth(21);

    const subtitleText = this.add.text(
      x,
      y + 19,
      subtitle,
      {
        fontFamily: FONT,
        fontSize: "11px",
        color: "#D8E9FA"
      }
    ).setOrigin(0.5).setDepth(21);

    background.on("pointerdown", () => {

      if (
        !this.gameRunning ||
        this.gameFinished ||
        this.selectedRack < 0
      ) return;

      callback();
    });

    background.on("pointerover", () => {

      if (!this.gameRunning) return;

      background.setFillStyle(
        0x1768BB,
        1
      );
    });

    background.on("pointerout", () => {
      this.updateInterface();
    });

    return {
      shadow,
      background,
      titleText,
      subtitleText
    };
  }

  // ==========================================
  // RESTORE COOLANT FLOW
  // ==========================================

  activatePump() {

    if (this.selectedRack < 0 || this.pumpCooldown > 0) return;

    this.pressure = Math.min(
      100,
      this.pressure + 34
    );

    // Improves cooling across all racks.
    this.pumpBoost = 8;

    this.pumpCooldown = 8;

    this.score += 100;

    this.showMessage(
      "COOLANT FLOW RESTORED — ALL RACKS COOL MORE EFFECTIVELY"
    );

    this.updateInterface();
  }

  // ==========================================
  // BOOST RACK COOLING
  // ==========================================

  activateFans() {

    if (this.selectedRack < 0 || this.fanCooldown > 0) return;

    const rack = this.selectedRack;

    // Strong immediate cooling on selected rack.
    this.temperatures[rack] = Math.max(
      35,
      this.temperatures[rack] - 13
    );

    // Sustained additional cooling.
    this.fanBoost = 6;

    this.fanCooldown = 6;

    this.score += 75;

    this.showMessage(
      "RACK 0" +
      (rack + 1) +
      " RAPID COOLING ACTIVATED"
    );

    this.updateInterface();
  }

  // ==========================================
  // BUTTON STATE
  // ==========================================

  updateButtonState(button, cooldown, title, subtitle) {

    if (!button) return;

    const locked =
      this.selectedRack < 0 ||
      !this.gameRunning ||
      this.gameFinished;

    if (locked) {

      button.background.disableInteractive();
      button.background.setFillStyle(0x263746, 1);
      button.background.setAlpha(0.72);

      button.titleText.setText(title);
      button.titleText.setAlpha(0.65);

      button.subtitleText.setText(
        "SELECT A RACK TO UNLOCK"
      );

      button.subtitleText.setAlpha(0.65);

      return;
    }

    button.background.setAlpha(1);
    button.titleText.setAlpha(1);
    button.subtitleText.setAlpha(1);

    if (cooldown > 0) {

      button.background.disableInteractive();

      button.background.setFillStyle(
        0x34485C,
        1
      );

      button.titleText.setText(title);

      button.subtitleText.setText(
        "READY IN " + cooldown.toFixed(1) + " SEC"
      );

    } else {

      button.background.setInteractive({
        useHandCursor: true
      });

      button.background.setFillStyle(BLUE, 1);

      button.titleText.setText(title);
      button.subtitleText.setText(subtitle);
    }
  }

  // ==========================================
  // STATUS MESSAGE
  // ==========================================

  showMessage(message) {

    this.message = message;
    this.messageRemaining = 3;

    this.messageText.setText(message);
    this.messageText.setColor("#FFFFFF");
  }

  // ==========================================
  // UPDATE INTERFACE
  // ==========================================

  updateInterface() {

    // Timer.
    this.timerText.setText(
      Math.ceil(this.timeRemaining).toString()
    );

    this.timerText.setColor(
      this.timeRemaining <= 10
        ? "#FF7777"
        : WHITE
    );

    // Rack displays.
    this.temperatures.forEach((temp, i) => {

      const display = this.rackDisplays[i];

      display.tempText.setText(
        Math.round(temp) + "°C"
      );

      const percentage = Phaser.Math.Clamp(
        temp / 100,
        0,
        1
      );

      this.rackBars[i].bar.width =
        this.rackBars[i].maxWidth * percentage;

      // Critical.
      if (temp >= 90) {

        display.tempText.setColor("#FF7777");

        display.statusText.setText(
          "CRITICAL TEMPERATURE"
        );

        display.statusText.setColor("#FF7777");

        this.rackBars[i].bar.setFillStyle(
          0xD94B4B
        );

      // Warning.
      } else if (temp >= 80) {

        display.tempText.setColor("#FFD27A");

        display.statusText.setText(
          "TEMPERATURE RISING"
        );

        display.statusText.setColor("#FFD27A");

        this.rackBars[i].bar.setFillStyle(
          0xD69B35
        );

      // Normal.
      } else {

        display.tempText.setColor(WHITE);

        display.statusText.setText(
          "TEMPERATURE NORMAL"
        );

        display.statusText.setColor("#AFC5D8");

        this.rackBars[i].bar.setFillStyle(
          BLUE
        );
      }

      // Hotspot warning.
      if (i === this.hotspotRack) {

        display.statusText.setText(
          "HOTSPOT DETECTED!"
        );

        display.statusText.setColor("#FF7777");

        display.tempText.setColor("#FF7777");

        this.rackBars[i].bar.setFillStyle(
          0xD94B4B
        );
      }

      // Selection highlight.
      if (i === this.selectedRack) {

        display.panel.setStrokeStyle(
          5,
          BLUE,
          1
        );

        display.selectionText.setText(
          "SELECTED — READY"
        );

        display.selectionText.setColor(
          "#8FC2F1"
        );

      } else {

        display.panel.setStrokeStyle(
          2,
          0x52718f,
          0.8
        );

        display.selectionText.setText(
          "TAP TO SELECT"
        );

        display.selectionText.setColor(
          "#AFC5D8"
        );
      }
    });

    // Pressure display.
    this.pressureText.setText(
      Math.round(this.pressure) + " PSI"
    );

    this.pressureBar.width =
      this.pressureBarMaxWidth *
      Phaser.Math.Clamp(
        this.pressure / 100,
        0,
        1
      );

    if (this.pressure < 45) {

      this.pressureStatus.setText(
        "LOW PRESSURE"
      );

      this.pressureStatus.setColor(
        "#FF7777"
      );

      this.pressureBar.setFillStyle(
        0xD94B4B
      );

    } else if (this.pressure < 65) {

      this.pressureStatus.setText(
        "PRESSURE DROPPING"
      );

      this.pressureStatus.setColor(
        "#FFD27A"
      );

      this.pressureBar.setFillStyle(
        0xD69B35
      );

    } else {

      this.pressureStatus.setText(
        "NORMAL PRESSURE"
      );

      this.pressureStatus.setColor(
        "#AFC5D8"
      );

      this.pressureBar.setFillStyle(
        BLUE
      );
    }

    // Buttons.
    if (this.pumpButton) {

      this.updateButtonState(
        this.pumpButton,
        this.pumpCooldown,
        "RESTORE COOLANT FLOW",
        "REBUILD PRESSURE FOR ALL 3 RACKS"
      );
    }

    if (this.fanButton) {

      this.updateButtonState(
        this.fanButton,
        this.fanCooldown,
        "BOOST RACK COOLING",
        "RAPIDLY COOL THE SELECTED RACK"
      );
    }
  }

  // ==========================================
  // START SCREEN
  // ==========================================

  createStartScreen() {

    this.startOverlay = this.add.container(
      0,
      0
    ).setDepth(100);

    const shade = this.add.rectangle(
      960,
      540,
      1920,
      1080,
      0x06101b,
      0.91
    );

    const panel = this.add.rectangle(
      960,
      540,
      920,
      760,
      0x101E2C,
      0.99
    );

    panel.setStrokeStyle(3, BLUE, 1);

    // BRAND
    const logo = this.add.text(
      960,
      235,
      "NMBTC",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: "#AFC5D8",
        letterSpacing: 4
      }
    ).setOrigin(0.5);

    // MAIN TITLE
    const title = this.add.text(
      960,
      295,
      "KEEP IT COOL",
      {
        fontFamily: FONT,
        fontSize: "55px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    const subtitle = this.add.text(
      960,
      355,
      "AI DATA CENTER COOLING CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "16px",
        color: "#8FC2F1",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    // DIVIDER
    const divider = this.add.rectangle(
      960,
      405,
      680,
      2,
      BLUE,
      1
    );

    // INSTRUCTIONS HEADING
    const instructionsHeading = this.add.text(
      620,
      445,
      "HOW TO PLAY",
      {
        fontFamily: FONT,
        fontSize: "21px",
        fontStyle: "bold",
        color: WHITE,
        letterSpacing: 1
      }
    ).setOrigin(0, 0.5);

    // INSTRUCTIONS
    const instructions = this.add.text(
      620,
      490,
      "01   SELECT a server rack. This unlocks both cooling controls.\n\n" +
      "02   BOOST RACK COOLING to rapidly lower that rack's temperature.\n\n" +
      "03   RESTORE COOLANT FLOW to rebuild pressure and improve cooling across all racks.\n\n" +
      "04   React quickly to hotspots and low pressure before a rack reaches 100°C.",
      {
        fontFamily: FONT,
        fontSize: "15px",
        color: "#D5E1EC",
        lineSpacing: 4,
        wordWrap: {
          width: 680
        }
      }
    ).setOrigin(0, 0);

    // OBJECTIVE
    const objectivePanel = this.add.rectangle(
      960,
      720,
      680,
      62,
      0x153657,
      1
    );

    objectivePanel.setStrokeStyle(
      1,
      BLUE,
      1
    );

    const objective = this.add.text(
      960,
      720,
      "KEEP ALL THREE SERVER RACKS BELOW 100°C",
      {
        fontFamily: FONT,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#FFFFFF"
      }
    ).setOrigin(0.5);

    // START BUTTON
    const startButton = this.add.rectangle(
      960,
      820,
      360,
      76,
      BLUE,
      1
    );

    startButton.setStrokeStyle(
      2,
      0x78A9DC,
      1
    );

    startButton.setInteractive({
      useHandCursor: true
    });

    const startText = this.add.text(
      960,
      820,
      "START CHALLENGE",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    startButton.on("pointerover", () => {
      startButton.setFillStyle(0x1768BB, 1);
    });

    startButton.on("pointerout", () => {
      startButton.setFillStyle(BLUE, 1);
    });

    startButton.on("pointerdown", () => {
      this.startGame();
    });

    this.startOverlay.add([
      shade,
      panel,
      logo,
      title,
      subtitle,
      divider,
      instructionsHeading,
      instructions,
      objectivePanel,
      objective,
      startButton,
      startText
    ]);
  }

  // ==========================================
  // START GAME
  // ==========================================

  startGame() {

    if (this.gameRunning) return;

    if (this.startOverlay) {
      this.startOverlay.destroy();
      this.startOverlay = null;
    }

    // Reset gameplay values without destroying rack displays.
    this.resetValues();

    this.gameRunning = true;

    this.updateInterface();

    this.messageText.setText(
      "STEP 1: SELECT A SERVER RACK TO ENABLE CONTROLS"
    );
  }

  // ==========================================
  // END SCREEN
  // ==========================================

  endGame(won) {

    this.gameRunning = false;
    this.gameFinished = true;

    const finalScore = Math.floor(this.score);

    const overlay = this.add.container(
      0,
      0
    ).setDepth(200);

    const shade = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      GAME_WIDTH,
      GAME_HEIGHT,
      0x06101b,
      0.88
    );

    const panel = this.add.rectangle(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2,
      820,
      600,
      0x101E2C,
      0.99
    );

    panel.setStrokeStyle(
      3,
      won ? BLUE : 0xB94A4A,
      1
    );

    const logo = this.add.text(
      GAME_WIDTH / 2,
      280,
      "NMBTC",
      {
        fontFamily: FONT,
        fontSize: "22px",
        fontStyle: "bold",
        color: "#AFC5D8",
        letterSpacing: 3
      }
    ).setOrigin(0.5);

    const title = this.add.text(
      GAME_WIDTH / 2,
      355,
      won ? "DATA CENTER SAVED!" : "SYSTEM OVERHEATED",
      {
        fontFamily: FONT,
        fontSize: won ? "43px" : "40px",
        fontStyle: "bold",
        color: WHITE,
        align: "center"
      }
    ).setOrigin(0.5);

    const result = this.add.text(
      GAME_WIDTH / 2,
      425,
      won
        ? "You kept the cooling system running."
        : "A server rack reached its critical temperature.",
      {
        fontFamily: FONT,
        fontSize: "18px",
        color: "#C5D4E2",
        align: "center"
      }
    ).setOrigin(0.5);

    const scoreLabel = this.add.text(
      GAME_WIDTH / 2,
      510,
      "FINAL SCORE",
      {
        fontFamily: FONT,
        fontSize: "17px",
        color: "#AFC5D8",
        letterSpacing: 2
      }
    ).setOrigin(0.5);

    const scoreText = this.add.text(
      GAME_WIDTH / 2,
      575,
      finalScore.toLocaleString(),
      {
        fontFamily: FONT,
        fontSize: "64px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    const button = this.add.rectangle(
      GAME_WIDTH / 2,
      715,
      350,
      78,
      BLUE,
      1
    );

    button.setStrokeStyle(
      2,
      0x78A9DC,
      1
    );

    button.setInteractive({
      useHandCursor: true
    });

    const buttonText = this.add.text(
      GAME_WIDTH / 2,
      715,
      "PLAY AGAIN",
      {
        fontFamily: FONT,
        fontSize: "23px",
        fontStyle: "bold",
        color: WHITE
      }
    ).setOrigin(0.5);

    button.on("pointerover", () => {
      button.setFillStyle(
        0x1768BB,
        1
      );
    });

    button.on("pointerout", () => {
      button.setFillStyle(
        BLUE,
        1
      );
    });

    button.on("pointerdown", () => {

      overlay.destroy();

      this.resetValues();

      this.gameFinished = false;
      this.gameRunning = false;

      this.updateInterface();

      this.createStartScreen();
    });

    overlay.add([
      shade,
      panel,
      logo,
      title,
      result,
      scoreLabel,
      scoreText,
      button,
      buttonText
    ]);
  }
}

// ==========================================
// PHASER CONFIGURATION
// ==========================================

const config = {
  type: Phaser.AUTO,

  parent: "game",

  width: GAME_WIDTH,
  height: GAME_HEIGHT,

  backgroundColor: "#101820",

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  input: {
    activePointers: 3
  },

  scene: KeepItCool
};

const game = new Phaser.Game(config);
