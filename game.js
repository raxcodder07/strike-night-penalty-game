(() => {
  const KITS = [
    { id: "BRA", name: "Brazil", primary: "#facc15", secondary: "#15803d", shorts: "#1d4ed8", socks: "#f8fafc", keeper: "#0284c7" },
    { id: "FRA", name: "France", primary: "#1d4ed8", secondary: "#dc2626", shorts: "#f8fafc", socks: "#dc2626", keeper: "#ea580c" },
    { id: "ARG", name: "Argentina", primary: "#38bdf8", secondary: "#f8fafc", shorts: "#0f172a", socks: "#f8fafc", keeper: "#16a34a" },
    { id: "ENG", name: "England", primary: "#f1f5f9", secondary: "#1e3a8a", shorts: "#1e293b", socks: "#f1f5f9", keeper: "#ca8a04" },
    { id: "ESP", name: "Spain", primary: "#dc2626", secondary: "#facc15", shorts: "#1e3a8a", socks: "#dc2626", keeper: "#7e22ce" },
    { id: "JPN", name: "Japan", primary: "#312e81", secondary: "#22d3ee", shorts: "#0f172a", socks: "#312e81", keeper: "#db2777" }
  ];

  const DIFFICULTIES = {
    amateur: { reactionDelay: 0.25, readAccuracy: 0.48, diveSpeed: 6.2, aiPowerMin: 0.54, aiPowerMax: 0.74 },
    pro: { reactionDelay: 0.14, readAccuracy: 0.7, diveSpeed: 7.9, aiPowerMin: 0.62, aiPowerMax: 0.84 },
    legend: { reactionDelay: 0.07, readAccuracy: 0.87, diveSpeed: 9.6, aiPowerMin: 0.7, aiPowerMax: 0.92 }
  };

  const GOAL = {
    halfW: 3.66,
    height: 2.44,
    lineZ: 11.0,
    depth: 2.2,
    postRadius: 0.068
  };

  const STORAGE_KEY = "strike_night_records_v1";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const audio = new window.StadiumAudio();

  // DOM References
  const hudTop = document.getElementById("hudTop");
  const shootoutBoard = document.getElementById("shootoutBoard");
  const soloBoard = document.getElementById("soloBoard");
  const hudBottom = document.getElementById("hudBottom");
  const startOverlay = document.getElementById("startOverlay");
  const resultOverlay = document.getElementById("resultOverlay");

  const modePills = document.getElementById("modePills");
  const weatherPills = document.getElementById("weatherPills");
  const diffPills = document.getElementById("diffPills");
  const homeKitGrid = document.getElementById("homeKitGrid");
  const awayKitGrid = document.getElementById("awayKitGrid");
  const homeColLabel = document.getElementById("homeColLabel");
  const awayColLabel = document.getElementById("awayColLabel");
  const kickoffBtn = document.getElementById("kickoffBtn");
  const rematchBtn = document.getElementById("rematchBtn");
  const changeTeamsBtn = document.getElementById("changeTeamsBtn");
  const menuBtn = document.getElementById("menuBtn");
  const feintBtn = document.getElementById("feintBtn");
  const soundToggle = document.getElementById("soundToggle");
  const soundIconOn = document.getElementById("soundIconOn");
  const soundIconOff = document.getElementById("soundIconOff");

  const homeSwatch = document.getElementById("homeSwatch");
  const awaySwatch = document.getElementById("awaySwatch");
  const homeCode = document.getElementById("homeCode");
  const awayCode = document.getElementById("awayCode");
  const homeScoreEl = document.getElementById("homeScore");
  const awayScoreEl = document.getElementById("awayScore");
  const homeDotsEl = document.getElementById("homeDots");
  const awayDotsEl = document.getElementById("awayDots");
  const roundLabel = document.getElementById("roundLabel");
  const roleBadge = document.getElementById("roleBadge");

  const soloSwatch = document.getElementById("soloSwatch");
  const soloCode = document.getElementById("soloCode");
  const soloDots = document.getElementById("soloDots");
  const livesWrap = document.getElementById("livesWrap");
  const soloShotLabel = document.getElementById("soloShotLabel");
  const soloModeBadge = document.getElementById("soloModeBadge");
  const soloGoalsEl = document.getElementById("soloGoals");
  const soloStreakEl = document.getElementById("soloStreak");
  const soloScoreEl = document.getElementById("soloScore");

  const replayBug = document.getElementById("replayBug");
  const skipReplayBtn = document.getElementById("skipReplayBtn");
  const hawkeyeCard = document.getElementById("hawkeyeCard");
  const hawkeyeCanvas = document.getElementById("hawkeyeCanvas");
  const hawkeyeCtx = hawkeyeCanvas.getContext("2d");
  const hawkeyeVerdict = document.getElementById("hawkeyeVerdict");

  const controlTip = document.getElementById("controlTip");
  const teleSpeed = document.getElementById("teleSpeed");
  const teleCurve = document.getElementById("teleCurve");
  const teleSpin = document.getElementById("teleSpin");
  const calloutBanner = document.getElementById("calloutBanner");
  const calloutSub = document.getElementById("calloutSub");
  const calloutTitle = document.getElementById("calloutTitle");

  const recBestScore = document.getElementById("recBestScore");
  const recBestStreak = document.getElementById("recBestStreak");
  const recTopSpeed = document.getElementById("recTopSpeed");
  const recGoals = document.getElementById("recGoals");

  const finalScoreline = document.getElementById("finalScoreline");
  const finalHomeSwatch = document.getElementById("finalHomeSwatch");
  const finalAwaySwatch = document.getElementById("finalAwaySwatch");
  const finalHomeName = document.getElementById("finalHomeName");
  const finalAwayName = document.getElementById("finalAwayName");
  const finalHomeScore = document.getElementById("finalHomeScore");
  const finalAwayScore = document.getElementById("finalAwayScore");
  const finalAwayTeam = document.getElementById("finalAwayTeam");
  const resultHeadline = document.getElementById("resultHeadline");
  const resultTag = document.getElementById("resultTag");
  const resultStats = document.getElementById("resultStats");

  // Persistent Career Records
  let records = { bestScore: 0, bestStreak: 0, topSpeed: 0, totalGoals: 0 };
  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        records = { ...records, ...parsed };
      }
    } catch {}
    renderRecords();
  }
  function saveRecords() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {}
    renderRecords();
  }
  function renderRecords() {
    recBestScore.textContent = String(records.bestScore);
    recBestStreak.textContent = `${records.bestStreak}x`;
    recTopSpeed.textContent = `${records.topSpeed} km/h`;
    recGoals.textContent = String(records.totalGoals);
  }
  loadRecords();

  // Viewport & HiDPI
  let viewW = window.innerWidth;
  let viewH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Procedural Grass Grain Pattern
  const turfTex = document.createElement("canvas");
  turfTex.width = 256;
  turfTex.height = 256;
  const tctx = turfTex.getContext("2d");
  for (let i = 0; i < 4200; i++) {
    const gx = Math.random() * 256;
    const gy = Math.random() * 256;
    const len = 2 + Math.random() * 4;
    tctx.strokeStyle =
      i % 3 === 0
        ? "rgba(74, 222, 128, 0.08)"
        : i % 3 === 1
        ? "rgba(5, 46, 22, 0.14)"
        : "rgba(187, 247, 208, 0.05)";
    tctx.lineWidth = 1;
    tctx.beginPath();
    tctx.moveTo(gx, gy);
    tctx.lineTo(gx + (Math.random() - 0.5) * 1.5, gy - len);
    tctx.stroke();
  }
  const turfPattern = ctx.createPattern(turfTex, "repeat");

  // Selection & Match State
  let selectedMode = "solo"; // solo | endless | freekick | shootout | twoplayer
  let selectedWeather = "night"; // night | rain | dusk
  let selectedHome = KITS[0];
  let selectedAway = KITS[1];
  let selectedDiff = "pro";

  const match = {
    active: false,
    mode: "solo",
    weather: "night",
    round: 1,
    turn: "player", // player | cpu | p1 | p2
    phase: "MENU", // MENU | AIM | RUNUP | FLIGHT | REPLAY | RESOLVE | OVER
    homeKicks: [],
    awayKicks: [],
    homeScore: 0,
    awayScore: 0,
    soloPoints: 0,
    soloStreak: 0,
    bestStreak: 0,
    bestSpeedKmh: 0,
    lives: 3,
    savesMade: 0,
    topBinsHits: 0,
    ballStartX: 0,
    ballStartZ: 0
  };

  // Full 3D Camera (Supports Yaw & Pitch for Replay + Free-Kicks)
  const cam = {
    x: 0,
    y: 1.92,
    z: -5.35,
    yaw: 0,
    pitch: -0.05,
    shake: 0,
    targetX: 0,
    targetY: 1.92,
    targetZ: -5.35,
    lookX: 0,
    lookY: 1.1,
    lookZ: GOAL.lineZ
  };

  function aimCameraAt(cx, cy, cz, tx, ty, tz) {
    const vx = tx - cx;
    const vy = ty - cy;
    const vz = tz - cz;
    const horiz = Math.hypot(vx, vz);
    return {
      yaw: -Math.atan2(vx, vz),
      pitch: Math.atan2(vy, Math.max(0.1, horiz))
    };
  }

  // Freehand Swipe State
  const swipe = {
    active: false,
    pointerId: null,
    points: [],
    preview: null,
    hoverX: 0,
    hoverY: 1.2
  };

  // 2P Secret Keeper Lock
  const p2Secret = {
    locked: false,
    diveX: 0,
    diveY: 1.1
  };

  // Ball Physics State
  const ball = {
    x: 0,
    y: 0.115,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    radius: 0.115,
    spinX: 0,
    spinY: 0,
    spinZ: 0,
    rotX: 0.3,
    rotY: 0.2,
    rotZ: 0,
    curveAcc: 0,
    topspinDip: 0,
    knuckle: 0,
    isPanenka: false,
    trail: [],
    crossedGoalLine: false,
    hitPost: false,
    saved: false,
    caught: false,
    inNet: false,
    flightTime: 0,
    crossX: 0,
    crossY: 1.2,
    closeCall: false
  };

  // Goalkeeper State
  const keeper = {
    x: 0,
    y: 0,
    z: 10.72,
    targetX: 0,
    targetY: 0,
    diving: false,
    diveType: "IDLE",
    diveTimer: 0,
    diveDir: 0,
    diveAngle: 0,
    armExtend: 0,
    legKick: 0,
    reachRadius: 0.78,
    idlePhase: 0,
    shuffleTarget: 0
  };

  // Striker State (with Stutter-Step Feint)
  const striker = {
    active: false,
    progress: 0,
    startX: -1.5,
    startZ: -3.5,
    x: -1.5,
    z: -3.5,
    leanAngle: 0,
    kickSwing: 0,
    feintArmed: false,
    feintPaused: false,
    feintPausedOnce: false,
    feintTimer: 0,
    kicked: false,
    pendingShot: null
  };

  // 4-Man Jumping Wall for Free-Kick Mode
  const wall = {
    active: false,
    z: -2.0,
    centerX: 0,
    jumpY: 0,
    jumping: false,
    players: [-1.05, -0.35, 0.35, 1.05],
    hit: false
  };

  // Endless Corner Target Rings
  const targetRing = {
    active: false,
    x: 2.75,
    y: 1.85,
    radius: 0.54,
    hit: false
  };

  // TV Action Replay Recorder
  const replay = {
    active: false,
    frames: [],
    index: 0,
    timer: 0,
    camMode: "sideline", // sideline | behind
    onFinish: null
  };

  // Rain Particles
  const rainDrops = Array.from({ length: 165 }, () => ({
    x: Math.random() * viewW,
    y: Math.random() * viewH,
    len: 14 + Math.random() * 14,
    speed: 780 + Math.random() * 340
  }));

  const aiPlan = {
    decided: false,
    reactionLeft: 0,
    diveX: 0,
    diveY: 0.9,
    shotTimer: 0,
    shotPrepared: false
  };

  const crowd = Array.from({ length: 720 }, (_, i) => ({
    nx: ((i * 97) % 200) / 100 - 1,
    row: Math.floor(i / 90),
    phase: Math.random() * Math.PI * 2,
    speed: 1.5 + Math.random() * 2.5,
    skin: ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"][i % 5],
    teamColor: i % 4 === 0 ? "away" : "home",
    scarf: i % 9 === 0,
    flashTimer: Math.random() * 14
  }));

  const particles = [];
  const netVertices = [];
  const NET_COLS = 16;
  const NET_ROWS = 8;

  function initNet() {
    netVertices.length = 0;
    for (let r = 0; r <= NET_ROWS; r++) {
      const row = [];
      for (let c = 0; c <= NET_COLS; c++) {
        const u = c / NET_COLS;
        const v = r / NET_ROWS;
        row.push({
          rx: -GOAL.halfW + u * GOAL.halfW * 2,
          ry: v * GOAL.height,
          rz: GOAL.lineZ + GOAL.depth,
          ox: 0,
          oy: 0,
          oz: 0,
          vx: 0,
          vy: 0,
          vz: 0
        });
      }
      netVertices.push(row);
    }
  }
  initNet();

  function impulseNet(wx, wy, strength) {
    for (let r = 0; r <= NET_ROWS; r++) {
      for (let c = 0; c <= NET_COLS; c++) {
        const v = netVertices[r][c];
        const dx = v.rx - wx;
        const dy = v.ry - wy;
        const dist = Math.hypot(dx, dy);
        if (dist < 2.4) {
          const factor = (1 - dist / 2.4) * strength;
          v.vz += factor * 0.92;
          v.vx += (dx >= 0 ? 1 : -1) * factor * 0.22;
          v.vy += (dy >= 0 ? 1 : -1) * factor * 0.16;
        }
      }
    }
  }

  function updateNet(dt) {
    const stiffness = 48;
    const damping = Math.pow(0.05, dt);
    for (let r = 0; r <= NET_ROWS; r++) {
      for (let c = 0; c <= NET_COLS; c++) {
        const v = netVertices[r][c];
        const isEdge = r === NET_ROWS || c === 0 || c === NET_COLS;
        const anchorBoost = isEdge ? 4.2 : 1.0;
        v.vx += -v.ox * stiffness * anchorBoost * dt;
        v.vy += -v.oy * stiffness * anchorBoost * dt;
        v.vz += -v.oz * stiffness * anchorBoost * dt;
        v.vx *= damping;
        v.vy *= damping;
        v.vz *= damping;
        v.ox += v.vx * dt;
        v.oy += v.vy * dt;
        v.oz += v.vz * dt;
      }
    }
  }

  // UI Listeners for Mode, Weather, Kits, AI
  modePills.querySelectorAll(".mode-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      modePills.querySelectorAll(".mode-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedMode = pill.dataset.mode || "solo";
      if (selectedMode === "twoplayer") {
        homeColLabel.textContent = "PLAYER 1 KIT";
        awayColLabel.textContent = "PLAYER 2 KIT";
      } else if (selectedMode === "shootout") {
        homeColLabel.textContent = "YOUR KIT";
        awayColLabel.textContent = "OPPONENT KIT";
      } else {
        homeColLabel.textContent = "YOUR KIT";
        awayColLabel.textContent = "KEEPER TEAM";
      }
    });
  });

  weatherPills.querySelectorAll(".diff-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      weatherPills.querySelectorAll(".diff-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedWeather = pill.dataset.weather || "night";
      match.weather = selectedWeather;
    });
  });

  diffPills.querySelectorAll(".diff-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      diffPills.querySelectorAll(".diff-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      selectedDiff = pill.dataset.diff || "pro";
    });
  });

  function renderKitSelectors() {
    homeKitGrid.innerHTML = "";
    awayKitGrid.innerHTML = "";

    KITS.forEach((kit) => {
      const hBtn = document.createElement("button");
      hBtn.type = "button";
      hBtn.className = `kit-btn${kit.id === selectedHome.id ? " selected" : ""}`;
      hBtn.innerHTML = `<span class="kit-chip" style="background:linear-gradient(135deg, ${kit.primary}, ${kit.secondary})"></span><span>${kit.name}</span>`;
      hBtn.addEventListener("click", () => {
        selectedHome = kit;
        if (selectedAway.id === kit.id) selectedAway = KITS.find((k) => k.id !== kit.id) || KITS[1];
        renderKitSelectors();
      });
      homeKitGrid.appendChild(hBtn);

      const aBtn = document.createElement("button");
      aBtn.type = "button";
      aBtn.className = `kit-btn${kit.id === selectedAway.id ? " selected" : ""}`;
      aBtn.innerHTML = `<span class="kit-chip" style="background:linear-gradient(135deg, ${kit.primary}, ${kit.secondary})"></span><span>${kit.name}</span>`;
      aBtn.addEventListener("click", () => {
        selectedAway = kit;
        if (selectedHome.id === kit.id) selectedHome = KITS.find((k) => k.id !== kit.id) || KITS[0];
        renderKitSelectors();
      });
      awayKitGrid.appendChild(aBtn);
    });
  }
  renderKitSelectors();

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // Full 3D Yaw + Pitch Projection
  function project(wx, wy, wz) {
    const dx = wx - cam.x;
    const dy = wy - cam.y;
    const dz = wz - cam.z;

    const cosY = Math.cos(-cam.yaw);
    const sinY = Math.sin(-cam.yaw);
    const tx = dx * cosY - dz * sinY;
    const tz = dx * sinY + dz * cosY;

    const cosP = Math.cos(cam.pitch);
    const sinP = Math.sin(cam.pitch);
    const ry = dy * cosP - tz * sinP;
    const rz = dy * sinP + tz * cosP;

    if (rz <= 0.25) return null;

    const focal = Math.min(viewW * 0.9, viewH * 1.16);
    const scale = focal / rz;
    const shakeX = cam.shake ? (Math.random() - 0.5) * cam.shake : 0;
    const shakeY = cam.shake ? (Math.random() - 0.5) * cam.shake : 0;

    return {
      x: viewW * 0.5 + tx * scale + shakeX,
      y: viewH * 0.47 - ry * scale + shakeY,
      scale,
      z: rz
    };
  }

  function screenToGoalPlane(sx, sy) {
    const focal = Math.min(viewW * 0.9, viewH * 1.16);
    const rx = (sx - viewW * 0.5) / focal;
    const ry = -(sy - viewH * 0.47) / focal;
    const rz = 1;

    // Inverse X-pitch rotation
    const cosP = Math.cos(cam.pitch);
    const sinP = Math.sin(cam.pitch);
    const dy = ry * cosP + rz * sinP;
    const tz = -ry * sinP + rz * cosP;

    // Inverse Y-yaw rotation (forward used -cam.yaw)
    const cosY = Math.cos(cam.yaw);
    const sinY = Math.sin(cam.yaw);
    const wxDir = rx * cosY - tz * sinY;
    const wzDir = rx * sinY + tz * cosY;

    const t = wzDir > 0.05 ? (GOAL.lineZ - cam.z) / wzDir : GOAL.lineZ - cam.z;
    const wx = cam.x + t * wxDir;
    const wy = cam.y + t * dy;

    return {
      x: clamp(wx, -GOAL.halfW - 1.5, GOAL.halfW + 1.5),
      y: clamp(wy, 0.14, GOAL.height + 1.25)
    };
  }

  // Freehand Swipe Analysis (Path + Velocity + Panenka Chip Detection)
  function analyzeSwipePath(points) {
    if (points.length < 2) return null;

    const first = points[0];
    const last = points[points.length - 1];
    const totalDx = last.x - first.x;
    const totalDy = last.y - first.y;
    const chordLen = Math.hypot(totalDx, totalDy);

    if (chordLen < 24 || totalDy > -14) return null;

    let peakVel = 0;
    let weightedSum = 0;
    let weightTotal = 0;
    const endT = last.t;

    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      const dt = Math.max(4, b.t - a.t);
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const segVel = dist / dt;
      if (segVel > peakVel) peakVel = segVel;

      const recency = Math.max(0.15, 1 - (endT - b.t) / 180);
      weightedSum += segVel * recency;
      weightTotal += recency;
    }

    const avgTailVel = weightTotal > 0 ? weightedSum / weightTotal : 0.7;
    const combinedVel = avgTailVel * 0.55 + peakVel * 0.45;
    const lengthBoost = clamp((chordLen - 40) / 260, 0, 0.16);
    const rawPower = clamp((combinedVel - 0.18) / 2.15 + lengthBoost, 0.18, 1.0);

    const ballScreen = project(match.ballStartX, ball.radius, match.ballStartZ) || { x: viewW * 0.5, y: viewH * 0.78 };
    let goalAim;

    if (last.y < viewH * 0.58 && chordLen > 55) {
      goalAim = screenToGoalPlane(last.x, last.y);
    } else {
      const refPt = points[Math.max(0, points.length - 4)];
      const exitDx = last.x - refPt.x;
      const exitDy = last.y - refPt.y;
      const blendedDx = totalDx * 0.55 + exitDx * 1.4;
      const blendedDy = totalDy * 0.55 + exitDy * 1.4;
      const goalPlaneY = (project(0, GOAL.height * 0.5, GOAL.lineZ)?.y) || viewH * 0.43;
      const scaleRay = Math.abs(blendedDy) > 10 ? Math.abs((ballScreen.y - goalPlaneY) / blendedDy) : 1.8;
      const projX = ballScreen.x + blendedDx * clamp(scaleRay, 0.7, 2.2);
      const projY = ballScreen.y + blendedDy * clamp(scaleRay, 0.65, 1.75);
      goalAim = screenToGoalPlane(projX, projY);
    }

    let maxSignedDev = 0;
    const ux = totalDx / chordLen;
    const uy = totalDy / chordLen;
    const nx = -uy;
    const ny = ux;

    for (let i = 1; i < points.length - 1; i++) {
      const px = points[i].x - first.x;
      const py = points[i].y - first.y;
      const perp = px * nx + py * ny;
      if (Math.abs(perp) > Math.abs(maxSignedDev)) maxSignedDev = perp;
    }

    const curveNorm = clamp(-maxSignedDev / Math.max(36, chordLen * 0.24), -1, 1);

    // Panenka detection: soft centered lofted swipe (in penalty modes)
    const isPanenka =
      match.mode !== "freekick" &&
      rawPower < 0.46 &&
      Math.abs(goalAim.x) < 1.25 &&
      Math.abs(curveNorm) < 0.35;

    const finalTargetY = isPanenka ? Math.max(1.55, goalAim.y) : goalAim.y;
    const speedKmh = Math.round(70 + rawPower * 62);
    const spinRpm = isPanenka ? 420 : Math.round(Math.abs(curveNorm) * 880 + rawPower * 180);

    return {
      targetX: goalAim.x,
      targetY: finalTargetY,
      curve: curveNorm,
      power: rawPower,
      speedKmh,
      spinRpm,
      isPanenka
    };
  }

  // HUD Sync
  function updateScoreboardHUD() {
    const isSoloTrack = match.mode === "solo" || match.mode === "endless" || match.mode === "freekick";

    if (isSoloTrack) {
      shootoutBoard.hidden = true;
      soloBoard.hidden = false;

      soloSwatch.style.background = `linear-gradient(135deg, ${selectedHome.primary}, ${selectedHome.secondary})`;
      soloCode.textContent = selectedHome.id;
      soloGoalsEl.textContent = String(match.homeScore);
      soloStreakEl.textContent = `${match.soloStreak}x`;
      soloScoreEl.textContent = String(match.soloPoints);

      if (match.mode === "endless") {
        soloDots.hidden = true;
        livesWrap.hidden = false;
        livesWrap.innerHTML = "";
        for (let i = 0; i < 3; i++) {
          const heart = document.createElement("span");
          heart.className = `life-heart${i >= match.lives ? " lost" : ""}`;
          heart.textContent = "♥";
          heart.style.color = "#f43f5e";
          livesWrap.appendChild(heart);
        }
        soloShotLabel.textContent = `STREAK SHOT ${match.round}`;
        soloModeBadge.textContent = "ENDLESS TARGETS";
      } else {
        soloDots.hidden = false;
        livesWrap.hidden = true;
        const shotNum = Math.min(5, match.homeKicks.length + 1);
        soloShotLabel.textContent = `SHOT ${shotNum} / 5`;
        soloModeBadge.textContent = match.mode === "freekick" ? "FREE-KICK WALL" : "SOLO STRIKER";

        soloDots.innerHTML = "";
        for (let i = 0; i < 5; i++) {
          const dot = document.createElement("span");
          dot.className = "kick-dot";
          if (match.homeKicks[i] === true) dot.classList.add("scored");
          else if (match.homeKicks[i] === false) dot.classList.add("missed");
          else if (i === match.homeKicks.length) dot.classList.add("active");
          soloDots.appendChild(dot);
        }
      }

      feintBtn.hidden = match.mode === "freekick";
      controlTip.innerHTML =
        match.mode === "freekick"
          ? "<strong>Bend it!</strong> Swipe around or over the 4-man jumping wall"
          : match.mode === "endless"
          ? "Hit glowing <strong>Corner Rings (+250 &amp; ♥)</strong> • Press <strong>F</strong> to feint • Soft center lob = <strong>Panenka</strong>"
          : "<strong>Swipe / Draw</strong> toward goal • Press <strong>F</strong> for stutter feint • Soft center lob = <strong>Panenka</strong>";
      return;
    }

    // VS CPU or 2P Pass & Play
    shootoutBoard.hidden = false;
    soloBoard.hidden = true;

    homeSwatch.style.background = `linear-gradient(135deg, ${selectedHome.primary}, ${selectedHome.secondary})`;
    awaySwatch.style.background = `linear-gradient(135deg, ${selectedAway.primary}, ${selectedAway.secondary})`;
    homeCode.textContent = match.mode === "twoplayer" ? "P1" : selectedHome.id;
    awayCode.textContent = match.mode === "twoplayer" ? "P2" : selectedAway.id;
    homeScoreEl.textContent = String(match.homeScore);
    awayScoreEl.textContent = String(match.awayScore);

    const totalDots = Math.max(5, match.homeKicks.length, match.awayKicks.length);
    homeDotsEl.innerHTML = "";
    awayDotsEl.innerHTML = "";

    for (let i = 0; i < totalDots; i++) {
      const hDot = document.createElement("span");
      hDot.className = "kick-dot";
      if (match.homeKicks[i] === true) hDot.classList.add("scored");
      else if (match.homeKicks[i] === false) hDot.classList.add("missed");
      else if ((match.turn === "player" || match.turn === "p1") && i === match.homeKicks.length) hDot.classList.add("active");
      homeDotsEl.appendChild(hDot);

      const aDot = document.createElement("span");
      aDot.className = "kick-dot";
      if (match.awayKicks[i] === true) aDot.classList.add("scored");
      else if (match.awayKicks[i] === false) aDot.classList.add("missed");
      else if ((match.turn === "cpu" || match.turn === "p2") && i === match.awayKicks.length) aDot.classList.add("active");
      awayDotsEl.appendChild(aDot);
    }

    roundLabel.textContent = match.round > 5 ? `SUDDEN DEATH • ${match.round}` : `ROUND ${match.round} / 5`;

    if (match.mode === "twoplayer") {
      const isP1Shooting = match.turn === "p1";
      roleBadge.textContent = isP1Shooting ? "P1 STRIKER" : "P2 STRIKER";
      roleBadge.classList.remove("keeper");
      feintBtn.hidden = false;
      const defLabel = isP1Shooting ? "P2 Keeper" : "P1 Keeper";
      controlTip.innerHTML = `${defLabel}: secretly lock dive with <strong>A / W / D / S</strong> (or react live) • Striker: <strong>Swipe</strong> to shoot!`;
    } else if (match.turn === "player") {
      roleBadge.textContent = "STRIKER";
      roleBadge.classList.remove("keeper");
      feintBtn.hidden = false;
      controlTip.innerHTML =
        "<strong>Swipe / Draw</strong> toward goal • Press <strong>F</strong> for stutter feint • Soft center lob = <strong>Panenka</strong>";
    } else {
      roleBadge.textContent = "GOALKEEPER";
      roleBadge.classList.add("keeper");
      feintBtn.hidden = true;
      controlTip.innerHTML =
        "Read the run-up! <strong>Click / Tap</strong> in goal or press <strong>Arrows / WASD</strong> to dive";
    }
  }

  function updateTelemetryUI(shotData) {
    if (!shotData) {
      teleSpeed.textContent = "-- km/h";
      teleCurve.textContent = "READY";
      teleSpin.textContent = "-- rpm";
      return;
    }
    teleSpeed.textContent = `${shotData.speedKmh} km/h`;
    if (shotData.isPanenka) {
      teleCurve.textContent = "PANENKA";
    } else if (Math.abs(shotData.curve) < 0.1) {
      teleCurve.textContent = shotData.power > 0.85 ? "KNUCKLE" : "STRAIGHT";
    } else if (shotData.curve < 0) {
      teleCurve.textContent = `LEFT ${Math.round(Math.abs(shotData.curve) * 100)}%`;
    } else {
      teleCurve.textContent = `RIGHT ${Math.round(shotData.curve * 100)}%`;
    }
    teleSpin.textContent = `${shotData.spinRpm} rpm`;
  }

  function showCallout(title, sub, durationMs = 1450) {
    calloutTitle.textContent = title;
    calloutSub.textContent = sub;
    calloutBanner.hidden = false;
    clearTimeout(showCallout._timer);
    showCallout._timer = setTimeout(() => {
      calloutBanner.hidden = true;
    }, durationMs);
  }

  // Hawk-Eye Goal-Line Technology Graphic
  function showHawkeye(crossX, scored, subText) {
    hawkeyeCard.hidden = false;
    hawkeyeVerdict.textContent = scored ? "GOAL" : "NO GOAL";
    hawkeyeVerdict.classList.toggle("nogoal", !scored);

    const w = hawkeyeCanvas.width;
    const h = hawkeyeCanvas.height;
    hawkeyeCtx.clearRect(0, 0, w, h);

    hawkeyeCtx.fillStyle = "#062016";
    hawkeyeCtx.fillRect(0, 0, w, h);

    // White Goal Line (horizontal center)
    const lineY = 58;
    hawkeyeCtx.fillStyle = "#f8fafc";
    hawkeyeCtx.fillRect(16, lineY, w - 32, 6);

    // Goalposts
    hawkeyeCtx.fillStyle = "#cbd5e1";
    hawkeyeCtx.beginPath();
    hawkeyeCtx.arc(22, lineY + 3, 6, 0, Math.PI * 2);
    hawkeyeCtx.arc(w - 22, lineY + 3, 6, 0, Math.PI * 2);
    hawkeyeCtx.fill();

    // Ball Sphere relative to line
    const normX = clamp(crossX / GOAL.halfW, -1.1, 1.1);
    const bx = w * 0.5 + normX * (w * 0.34);
    const by = scored ? lineY - 12 : lineY + 11;

    hawkeyeCtx.fillStyle = scored ? "#22c55e" : "#f43f5e";
    hawkeyeCtx.beginPath();
    hawkeyeCtx.arc(bx, by, 10, 0, Math.PI * 2);
    hawkeyeCtx.fill();
    hawkeyeCtx.strokeStyle = "#ffffff";
    hawkeyeCtx.lineWidth = 2;
    hawkeyeCtx.stroke();

    hawkeyeCtx.fillStyle = "#94a3b8";
    hawkeyeCtx.font = "700 9px Inter, sans-serif";
    hawkeyeCtx.textAlign = "center";
    hawkeyeCtx.fillText(subText, w * 0.5, 16);
  }

  // Match Flow
  function startMatch() {
    audio.ensureContext();
    startOverlay.hidden = true;
    resultOverlay.hidden = true;
    replayBug.hidden = true;
    hawkeyeCard.hidden = true;
    hudTop.hidden = false;
    hudBottom.hidden = false;

    match.active = true;
    match.mode = selectedMode;
    match.weather = selectedWeather;
    match.round = 1;
    match.turn = match.mode === "twoplayer" ? "p1" : "player";
    match.homeKicks = [];
    match.awayKicks = [];
    match.homeScore = 0;
    match.awayScore = 0;
    match.soloPoints = 0;
    match.soloStreak = 0;
    match.bestStreak = 0;
    match.bestSpeedKmh = 0;
    match.lives = 3;
    match.savesMade = 0;
    match.topBinsHits = 0;

    audio.startAmbience(match.weather === "rain");
    updateTelemetryUI(null);
    setupNextKick();
  }

  function setupNextKick() {
    initNet();
    particles.length = 0;
    replay.active = false;
    replay.frames = [];
    replayBug.hidden = true;
    hawkeyeCard.hidden = true;

    if (match.mode === "freekick") {
      match.ballStartZ = -7.5 - Math.random() * 5.5; // 18.5m to 24m out
      match.ballStartX = (Math.random() * 2 - 1) * 3.0;
      wall.active = true;
      wall.z = match.ballStartZ + 9.15;
      wall.centerX = match.ballStartX * (GOAL.lineZ - wall.z) / (GOAL.lineZ - match.ballStartZ) * 0.65;
      wall.jumpY = 0;
      wall.jumping = false;
      wall.hit = false;
    } else {
      match.ballStartZ = 0;
      match.ballStartX = 0;
      wall.active = false;
    }

    if (match.mode === "endless") {
      targetRing.active = true;
      targetRing.hit = false;
      targetRing.x = Math.random() < 0.5 ? -2.72 : 2.72;
      targetRing.y = 1.75 + Math.random() * 0.28;
      targetRing.radius = Math.max(0.36, 0.58 - match.round * 0.02);
    } else {
      targetRing.active = false;
    }

    ball.x = match.ballStartX;
    ball.y = ball.radius;
    ball.z = match.ballStartZ;
    ball.vx = 0;
    ball.vy = 0;
    ball.vz = 0;
    ball.trail = [];
    ball.crossedGoalLine = false;
    ball.hitPost = false;
    ball.saved = false;
    ball.caught = false;
    ball.inNet = false;
    ball.flightTime = 0;
    ball.spinX = 0;
    ball.spinY = 0;
    ball.spinZ = 0;
    ball.knuckle = 0;
    ball.isPanenka = false;
    ball.closeCall = false;

    keeper.x = clamp(match.ballStartX * 0.25, -0.6, 0.6);
    keeper.y = 0;
    keeper.targetX = keeper.x;
    keeper.targetY = 0;
    keeper.diving = false;
    keeper.diveType = "IDLE";
    keeper.diveTimer = 0;
    keeper.diveDir = 0;
    keeper.diveAngle = 0;
    keeper.armExtend = 0;
    keeper.legKick = 0;
    keeper.shuffleTarget = keeper.x;

    striker.active = false;
    striker.progress = 0;
    striker.kicked = false;
    striker.leanAngle = 0;
    striker.kickSwing = 0;
    striker.feintArmed = false;
    striker.feintPaused = false;
    striker.feintPausedOnce = false;
    striker.feintTimer = 0;
    striker.pendingShot = null;
    striker.x = match.ballStartX - 1.35;
    striker.z = match.ballStartZ - 3.45;
    feintBtn.classList.remove("armed");

    p2Secret.locked = false;
    swipe.active = false;
    swipe.points = [];
    swipe.preview = null;

    cam.targetX = match.ballStartX * 0.65;
    cam.targetY = match.mode === "freekick" ? 2.15 : 1.92;
    cam.targetZ = match.ballStartZ - 5.35;
    cam.lookX = match.ballStartX * 0.2;
    cam.lookY = 1.1;
    cam.lookZ = GOAL.lineZ;
    cam.x = cam.targetX;
    cam.y = cam.targetY;
    cam.z = cam.targetZ;
    const angles = aimCameraAt(cam.x, cam.y, cam.z, cam.lookX, cam.lookY, cam.lookZ);
    cam.yaw = angles.yaw;
    cam.pitch = angles.pitch;
    cam.shake = 0;

    aiPlan.decided = false;
    aiPlan.shotPrepared = false;
    aiPlan.shotTimer = 0.72;

    match.phase = "AIM";
    updateScoreboardHUD();
    audio.whistle();

    if ((match.mode === "shootout" && match.round >= 5) || (match.mode === "endless" && match.lives === 1)) {
      audio.drumroll();
    }

    if (match.turn === "cpu") {
      prepareCpuKick();
    }
  }

  function prepareCpuKick() {
    const diff = DIFFICULTIES[selectedDiff];
    const targetX = (Math.random() * 2 - 1) * (GOAL.halfW - 0.35);
    const targetY = 0.32 + Math.random() * (GOAL.height - 0.62);
    const power = diff.aiPowerMin + Math.random() * (diff.aiPowerMax - diff.aiPowerMin);
    const curve = (Math.random() * 2 - 1) * 0.65;
    const speedKmh = Math.round(70 + power * 62);
    const spinRpm = Math.round(Math.abs(curve) * 880 + power * 180);

    striker.pendingShot = { targetX, targetY, power, curve, speedKmh, spinRpm, isPanenka: false, isPlayer: false };
    aiPlan.shotPrepared = true;
    aiPlan.shotTimer = 0.8;
  }

  function armFeint() {
    if (!match.active || match.phase !== "AIM" || match.turn === "cpu" || match.mode === "freekick") return;
    striker.feintArmed = !striker.feintArmed;
    feintBtn.classList.toggle("armed", striker.feintArmed);
  }
  feintBtn.addEventListener("click", armFeint);

  function triggerPlayerShot(shot) {
    if (match.phase !== "AIM") return;
    match.phase = "RUNUP";
    replay.frames = [];
    striker.active = true;
    striker.progress = 0;
    striker.kicked = false;
    striker.feintPaused = false;
    striker.feintPausedOnce = false;
    striker.feintTimer = 0;
    striker.startX = match.ballStartX + (shot.curve >= 0 ? -1.45 : 1.45);
    striker.startZ = match.ballStartZ - 3.45;
    striker.pendingShot = { ...shot, isPlayer: true };
    if (shot.speedKmh > match.bestSpeedKmh) match.bestSpeedKmh = shot.speedKmh;
    if (shot.speedKmh > records.topSpeed) {
      records.topSpeed = shot.speedKmh;
      saveRecords();
    }
    updateTelemetryUI(shot);
  }

  function launchBall(shot) {
    const { targetX, targetY, power, curve, isPanenka } = shot;
    const distZ = GOAL.lineZ - match.ballStartZ;
    const speed = isPanenka
      ? 12.6
      : match.mode === "freekick"
      ? 22.0 + power * 14.5
      : 19.5 + power * 16.5;
    const flightTime = distZ / speed;

    const overPowerLift = !isPanenka && power > 0.92 ? (power - 0.92) * 8.2 : 0;
    const curveAcc = isPanenka ? 0 : curve * 10.6;
    const isKnuckle = !isPanenka && Math.abs(curve) < 0.09 && power > 0.84;

    const dragBoost = 1 + 0.045 * flightTime;
    const vx = (((targetX - match.ballStartX) - 0.5 * curveAcc * flightTime * flightTime) / flightTime) * dragBoost;
    const vy = ((targetY + overPowerLift - ball.radius + 0.5 * 9.8 * flightTime * flightTime) / flightTime) * dragBoost;
    const vz = speed * dragBoost;

    ball.vx = vx;
    ball.vy = vy;
    ball.vz = vz;
    ball.curveAcc = curveAcc;
    ball.topspinDip = isPanenka ? 0 : Math.abs(curve) * 1.45;
    ball.knuckle = isKnuckle ? 1 : 0;
    ball.isPanenka = Boolean(isPanenka);
    ball.spinY = curve * 18;
    ball.spinX = isPanenka ? -14 : 11 + power * 12;
    ball.spinZ = curve * 8;

    cam.shake = isPanenka ? 2 : 5 + power * 8;
    cam.targetZ = match.ballStartZ - 3.6;
    cam.targetX = targetX * 0.2;

    if (wall.active) {
      wall.jumping = true;
    }

    spawnTurfSpray(ball.x, ball.z, 24);
    audio.kick(power);
    match.phase = "FLIGHT";

    // Keeper Decision
    if (match.mode === "twoplayer" && p2Secret.locked) {
      triggerKeeperDive(p2Secret.diveX, p2Secret.diveY);
    } else if (shot.isPlayer && match.mode !== "twoplayer") {
      const diff = DIFFICULTIES[selectedDiff];
      aiPlan.decided = false;

      // If striker used stutter feint, keeper reacts early in the wrong direction!
      if (striker.feintArmed) {
        aiPlan.reactionLeft = 0.02;
        aiPlan.diveX = targetX >= 0 ? -2.4 : 2.4;
        aiPlan.diveY = 0.85;
      } else {
        aiPlan.reactionLeft = diff.reactionDelay;
        const readsCorrectly = Math.random() < diff.readAccuracy;
        const guessedX = readsCorrectly
          ? clamp(targetX + (Math.random() - 0.5) * 0.9, -GOAL.halfW + 0.4, GOAL.halfW - 0.4)
          : (targetX >= 0 ? -1 : 1) * (1.35 + Math.random() * 1.8);
        aiPlan.diveX = guessedX;
        aiPlan.diveY = clamp(targetY, 0.35, 2.15);
      }
    } else if (!shot.isPlayer) {
      updateTelemetryUI(shot);
    }
  }

  function triggerKeeperDive(wx, wy) {
    if (keeper.diving) return;
    keeper.diving = true;
    keeper.diveTimer = 0;
    keeper.targetX = clamp(wx, -GOAL.halfW + 0.32, GOAL.halfW - 0.32);
    keeper.targetY = clamp(wy, 0.28, GOAL.height - 0.18);

    const dx = keeper.targetX - keeper.x;
    keeper.diveDir = Math.abs(dx) < 0.38 ? 0 : dx > 0 ? 1 : -1;

    if (keeper.diveDir === 0 && keeper.targetY > 1.45) {
      keeper.diveType = "PUNCH";
    } else if (keeper.targetY < 0.58 && Math.abs(dx) > 0.75) {
      keeper.diveType = Math.random() < 0.38 ? "FOOT_SAVE" : "DIVE_LOW";
    } else if (keeper.targetY > 1.35) {
      keeper.diveType = "DIVE_HIGH";
    } else {
      keeper.diveType = "DIVE_LOW";
    }
  }

  // Particles
  function spawnTurfSpray(wx, wz, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: wx + (Math.random() - 0.5) * 0.3,
        y: 0.04,
        z: wz + (Math.random() - 0.5) * 0.3,
        vx: (Math.random() - 0.5) * 3.4,
        vy: 1.6 + Math.random() * 3.2,
        vz: -0.4 + Math.random() * 2.8,
        life: 0.55 + Math.random() * 0.4,
        maxLife: 0.95,
        size: 3 + Math.random() * 3,
        color: i % 4 === 0 ? "#e2e8f0" : i % 3 === 0 ? "#78350f" : "#22c55e"
      });
    }
  }

  function spawnSparks(wx, wy, wz, count = 20) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x: wx,
        y: wy,
        z: wz,
        vx: (Math.random() - 0.5) * 6.5,
        vy: (Math.random() - 0.2) * 5.2,
        vz: (Math.random() - 0.5) * 5,
        life: 0.45 + Math.random() * 0.32,
        maxLife: 0.77,
        size: 3 + Math.random() * 2.5,
        color: Math.random() > 0.35 ? "#fde047" : "#fb923c"
      });
    }
  }

  function spawnConfetti(kit) {
    for (let i = 0; i < 75; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 9.5,
        y: 1.3 + Math.random() * 3.6,
        z: GOAL.lineZ - 1.2 + Math.random() * 3.4,
        vx: (Math.random() - 0.5) * 4.8,
        vy: 2.5 + Math.random() * 4.2,
        vz: (Math.random() - 0.5) * 3.2,
        life: 1.9 + Math.random() * 0.9,
        maxLife: 2.8,
        size: 5 + Math.random() * 4,
        color: i % 2 === 0 ? kit.primary : kit.secondary
      });
    }
  }

  // Record Replay Frame
  function recordReplayFrame() {
    if (replay.frames.length > 150) return;
    replay.frames.push({
      bx: ball.x,
      by: ball.y,
      bz: ball.z,
      brotX: ball.rotX,
      brotY: ball.rotY,
      brotZ: ball.rotZ,
      kx: keeper.x,
      ky: keeper.y,
      kz: keeper.z,
      kAngle: keeper.diveAngle,
      kType: keeper.diveType,
      kArm: keeper.armExtend,
      kLeg: keeper.legKick,
      sx: striker.x,
      sz: striker.z,
      sLean: striker.leanAngle,
      sSwing: striker.kickSwing,
      wx: wall.active ? wall.centerX : 0,
      wz: wall.z,
      wJump: wall.jumpY
    });
  }

  function startReplay(afterCallback) {
    if (replay.frames.length < 18) {
      afterCallback();
      return;
    }
    match.phase = "REPLAY";
    replay.active = true;
    replay.index = Math.max(0, replay.frames.length - 65);
    replay.timer = 0;
    replay.camMode = Math.random() < 0.6 ? "sideline" : "behind";
    replay.onFinish = afterCallback;
    replayBug.hidden = false;
  }

  function finishReplay() {
    if (!replay.active) return;
    replay.active = false;
    replayBug.hidden = true;
    hawkeyeCard.hidden = true;
    const cb = replay.onFinish;
    replay.onFinish = null;
    if (cb) cb();
  }
  skipReplayBtn.addEventListener("click", finishReplay);

  // Kick Resolution & Mode Advancement
  function resolveKick(scored, label, sublabel, shotMeta) {
    if (match.phase === "RESOLVE" || match.phase === "REPLAY" || match.phase === "OVER") return;
    match.phase = "RESOLVE";

    const isSoloTrack = match.mode === "solo" || match.mode === "endless" || match.mode === "freekick";

    if (isSoloTrack) {
      match.homeKicks.push(scored);
      if (scored) {
        match.homeScore++;
        match.soloStreak++;
        if (match.soloStreak > match.bestStreak) match.bestStreak = match.soloStreak;
        records.totalGoals++;

        const shot = shotMeta || striker.pendingShot || { curve: 0, speedKmh: 90 };
        let pts = 100;
        if (label === "TOP BINS!" || label === "FREE-KICK MAGIC!") pts += 100;
        if (shot.isPanenka) pts += 150;
        if (Math.abs(shot.curve) > 0.35) pts += 60;
        if (targetRing.hit) {
          pts += 250;
          if (match.lives < 3) match.lives++;
        }
        pts += Math.max(0, shot.speedKmh - 85);
        match.soloPoints += pts * match.soloStreak;

        if (match.soloPoints > records.bestScore) records.bestScore = match.soloPoints;
        if (match.soloStreak > records.bestStreak) records.bestStreak = match.soloStreak;
        saveRecords();
      } else {
        match.soloStreak = 0;
        if (match.mode === "endless") match.lives--;
      }
    } else {
      if (match.turn === "player" || match.turn === "p1") {
        match.homeKicks.push(scored);
        if (scored) {
          match.homeScore++;
          records.totalGoals++;
          saveRecords();
        }
      } else {
        match.awayKicks.push(scored);
        if (scored) match.awayScore++;
      }
    }

    updateScoreboardHUD();
    showCallout(label, sublabel);

    if (ball.closeCall || ball.hitPost || ball.saved) {
      showHawkeye(ball.crossX, scored, ball.hitPost ? "WOODWORK CHECK" : scored ? "OVER THE LINE" : "LINE CLEARANCE");
    }

    if (scored) {
      audio.crowdCheer();
      if (label === "TOP BINS!" || label === "PANENKA!" || label === "FREE-KICK MAGIC!" || targetRing.hit) {
        audio.stadiumHorn();
      }
      spawnConfetti(match.turn === "cpu" || match.turn === "p2" ? selectedAway : selectedHome);
    } else {
      audio.crowdGasp();
    }

    const advanceTurn = () => {
      if (!match.active) return;

      if (match.mode === "endless") {
        if (match.lives <= 0) {
          finishMatch("endless_over");
          return;
        }
        match.round++;
        setupNextKick();
        return;
      }

      if (match.mode === "solo" || match.mode === "freekick") {
        if (match.homeKicks.length >= 5) {
          finishMatch(match.homeScore >= 3 ? "home" : "solo_done");
          return;
        }
        match.round++;
        setupNextKick();
        return;
      }

      const hLen = match.homeKicks.length;
      const aLen = match.awayKicks.length;
      let winner = null;

      if (hLen <= 5 && aLen <= 5) {
        const hRem = 5 - hLen;
        const aRem = 5 - aLen;
        if (match.homeScore > match.awayScore + aRem) winner = "home";
        else if (match.awayScore > match.homeScore + hRem) winner = "away";
        else if (hLen === 5 && aLen === 5 && match.homeScore !== match.awayScore) {
          winner = match.homeScore > match.awayScore ? "home" : "away";
        }
      } else if (hLen === aLen && match.homeScore !== match.awayScore) {
        winner = match.homeScore > match.awayScore ? "home" : "away";
      }

      if (winner) {
        finishMatch(winner);
        return;
      }

      if (match.mode === "twoplayer") {
        if (match.turn === "p1") {
          match.turn = "p2";
        } else {
          match.turn = "p1";
          match.round++;
        }
      } else {
        if (match.turn === "player") {
          match.turn = "cpu";
        } else {
          match.turn = "player";
          match.round++;
        }
      }
      setupNextKick();
    };

    // Trigger dramatic slow-mo TV Action Replay after brief live reaction
    setTimeout(() => {
      if (!match.active) return;
      if (scored || ball.hitPost || ball.saved) {
        startReplay(advanceTurn);
      } else {
        advanceTurn();
      }
    }, 950);
  }

  function finishMatch(winner) {
    match.phase = "OVER";
    match.active = false;
    audio.stopAmbience();
    if (winner === "home") audio.stadiumHorn();

    finalHomeSwatch.style.background = `linear-gradient(135deg, ${selectedHome.primary}, ${selectedHome.secondary})`;
    finalHomeName.textContent = match.mode === "twoplayer" ? `P1 (${selectedHome.id})` : selectedHome.name.toUpperCase();

    if (match.mode === "solo" || match.mode === "endless" || match.mode === "freekick") {
      finalScoreline.classList.add("solo-summary");
      finalAwayTeam.hidden = true;
      finalHomeScore.textContent = match.mode === "endless" ? `${match.homeScore}G` : `${match.homeScore}/5`;
      finalAwayScore.textContent = `${match.soloPoints} PTS`;
      resultTag.textContent =
        match.mode === "endless"
          ? "ENDLESS SURVIVAL COMPLETE"
          : match.mode === "freekick"
          ? "FREE-KICK CHALLENGE COMPLETE"
          : "SINGLE PLAYER • COMPLETE";
      resultHeadline.textContent =
        match.homeScore >= 4 ? "WORLD CLASS!" : match.homeScore >= 2 ? "GREAT FINISHING!" : "KEEP TRAINING";
      resultStats.textContent = `Best streak: ${match.bestStreak}x  •  Top bins: ${match.topBinsHits}  •  Fastest strike: ${match.bestSpeedKmh} km/h`;
      resultOverlay.hidden = false;
      return;
    }

    finalScoreline.classList.remove("solo-summary");
    finalAwayTeam.hidden = false;
    finalAwaySwatch.style.background = `linear-gradient(135deg, ${selectedAway.primary}, ${selectedAway.secondary})`;
    finalAwayName.textContent = match.mode === "twoplayer" ? `P2 (${selectedAway.id})` : selectedAway.name.toUpperCase();
    finalHomeScore.textContent = String(match.homeScore);
    finalAwayScore.textContent = String(match.awayScore);

    if (winner === "home") {
      resultTag.textContent = match.round > 5 ? "SUDDEN DEATH VICTORY" : "FULL TIME • WINNERS";
      resultHeadline.textContent = match.mode === "twoplayer" ? "PLAYER 1 WINS!" : `${selectedHome.name.toUpperCase()} WIN!`;
    } else {
      resultTag.textContent = "FULL TIME • SHOOTOUT COMPLETE";
      resultHeadline.textContent = match.mode === "twoplayer" ? "PLAYER 2 WINS!" : `${selectedAway.name.toUpperCase()} WIN`;
    }

    resultStats.textContent = `Saves made: ${match.savesMade}  •  Top-corner strikes: ${match.topBinsHits}  •  Rounds: ${match.round}`;
    resultOverlay.hidden = false;
  }

  // Pointer & Keyboard Controls
  canvas.addEventListener("pointerdown", (e) => {
    if (!match.active) return;
    if (match.phase === "REPLAY") {
      finishReplay();
      return;
    }

    audio.ensureContext();
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const isStrikerTurn = match.turn === "player" || match.turn === "p1" || match.turn === "p2";

    if (isStrikerTurn && match.phase === "AIM") {
      swipe.active = true;
      swipe.pointerId = e.pointerId;
      swipe.points = [{ x: sx, y: sy, t: performance.now() }];
      swipe.preview = null;
      canvas.setPointerCapture?.(e.pointerId);
    } else if (
      (match.turn === "cpu" || match.mode === "twoplayer") &&
      (match.phase === "RUNUP" || match.phase === "FLIGHT")
    ) {
      const pt = screenToGoalPlane(sx, sy);
      triggerKeeperDive(pt.x, pt.y);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!match.active) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    if (match.phase === "AIM" && swipe.active && e.pointerId === swipe.pointerId) {
      const last = swipe.points[swipe.points.length - 1];
      if (!last || Math.hypot(sx - last.x, sy - last.y) >= 3) {
        swipe.points.push({ x: sx, y: sy, t: performance.now() });
        swipe.preview = analyzeSwipePath(swipe.points);
        if (swipe.preview) updateTelemetryUI(swipe.preview);
      }
    } else if (match.turn === "cpu" && (match.phase === "AIM" || match.phase === "RUNUP" || match.phase === "FLIGHT")) {
      const pt = screenToGoalPlane(sx, sy);
      swipe.hoverX = pt.x;
      swipe.hoverY = pt.y;
    }
  });

  function finishSwipe(e) {
    if (!swipe.active || e.pointerId !== swipe.pointerId) return;
    swipe.active = false;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    swipe.points.push({ x: sx, y: sy, t: performance.now() });

    const shot = analyzeSwipePath(swipe.points);
    swipe.points = [];
    swipe.preview = null;

    if (shot && match.phase === "AIM") {
      triggerPlayerShot(shot);
    } else if (match.phase === "AIM") {
      showCallout("SWIPE UP!", "DRAW A PATH TOWARD GOAL", 950);
    }
  }

  window.addEventListener("pointerup", finishSwipe);
  window.addEventListener("pointercancel", finishSwipe);

  window.addEventListener("keydown", (e) => {
    if (!match.active) return;

    if (match.phase === "REPLAY" && (e.code === "Space" || e.code === "Escape")) {
      finishReplay();
      return;
    }

    if (e.code === "KeyF" && match.phase === "AIM") {
      armFeint();
      return;
    }

    // 2P Secret Keeper Lock before shot
    if (match.mode === "twoplayer" && match.phase === "AIM") {
      if (e.code === "KeyA" || e.code === "ArrowLeft") {
        p2Secret.locked = true;
        p2Secret.diveX = -2.55;
        p2Secret.diveY = 1.05;
        showCallout("KEEPER READY", "DIVE LOCKED SECRETLY", 700);
      } else if (e.code === "KeyD" || e.code === "ArrowRight") {
        p2Secret.locked = true;
        p2Secret.diveX = 2.55;
        p2Secret.diveY = 1.05;
        showCallout("KEEPER READY", "DIVE LOCKED SECRETLY", 700);
      } else if (e.code === "KeyW" || e.code === "ArrowUp") {
        p2Secret.locked = true;
        p2Secret.diveX = 0;
        p2Secret.diveY = 1.85;
        showCallout("KEEPER READY", "DIVE LOCKED SECRETLY", 700);
      } else if (e.code === "KeyS" || e.code === "ArrowDown") {
        p2Secret.locked = true;
        p2Secret.diveX = 0;
        p2Secret.diveY = 0.55;
        showCallout("KEEPER READY", "DIVE LOCKED SECRETLY", 700);
      }
      return;
    }

    if ((match.turn === "cpu" || match.mode === "twoplayer") && (match.phase === "RUNUP" || match.phase === "FLIGHT")) {
      if (e.code === "ArrowLeft" || e.code === "KeyA") triggerKeeperDive(-2.55, 1.05);
      if (e.code === "ArrowRight" || e.code === "KeyD") triggerKeeperDive(2.55, 1.05);
      if (e.code === "ArrowUp" || e.code === "KeyW") triggerKeeperDive(0, 1.85);
      if (e.code === "ArrowDown" || e.code === "KeyS") triggerKeeperDive(0, 0.55);
    }
  });

  kickoffBtn.addEventListener("click", startMatch);
  rematchBtn.addEventListener("click", startMatch);
  changeTeamsBtn.addEventListener("click", () => {
    audio.stopAmbience();
    resultOverlay.hidden = true;
    startOverlay.hidden = false;
    hudTop.hidden = true;
    hudBottom.hidden = true;
    replayBug.hidden = true;
    hawkeyeCard.hidden = true;
    match.active = false;
    match.phase = "MENU";
  });
  menuBtn.addEventListener("click", () => {
    audio.stopAmbience();
    match.active = false;
    match.phase = "MENU";
    hudTop.hidden = true;
    hudBottom.hidden = true;
    replayBug.hidden = true;
    hawkeyeCard.hidden = true;
    resultOverlay.hidden = true;
    startOverlay.hidden = false;
  });

  soundToggle.addEventListener("click", () => {
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted);
    soundIconOn.hidden = nextMuted;
    soundIconOff.hidden = !nextMuted;
    if (!nextMuted && match.active) {
      audio.startAmbience(match.weather === "rain");
    }
  });

  // Simulation Update
  function update(dt) {
    // Rain simulation
    if (match.weather === "rain") {
      rainDrops.forEach((d) => {
        d.x -= d.speed * 0.18 * dt;
        d.y += d.speed * dt;
        if (d.y > viewH) {
          d.y = -20;
          d.x = Math.random() * (viewW + 160);
        }
      });
    }

    crowd.forEach((p) => {
      p.phase += dt * p.speed;
      p.flashTimer -= dt;
      if (p.flashTimer < -0.1) p.flashTimer = 4 + Math.random() * 15;
    });

    updateNet(dt);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.vy -= 9.8 * dt;
      p.x += p.vx * dt;
      p.y = Math.max(0.02, p.y + p.vy * dt);
      p.z += p.vz * dt;
    }

    // Slow-Motion Replay Playback
    if (match.phase === "REPLAY" && replay.active) {
      replay.timer += dt;
      // 0.45x slow-mo stepping (at ~60fps recorded -> ~27 frames/sec)
      replay.index += dt * 28;

      if (replay.camMode === "sideline") {
        cam.x = -6.6;
        cam.y = 1.65;
        cam.z = 9.2;
      } else {
        cam.x = 1.8;
        cam.y = 1.55;
        cam.z = 15.1;
      }
      const angles = aimCameraAt(cam.x, cam.y, cam.z, 0, 1.15, GOAL.lineZ);
      cam.yaw = angles.yaw;
      cam.pitch = angles.pitch;
      cam.shake = 0;

      const idx = Math.min(replay.frames.length - 1, Math.floor(replay.index));
      const f = replay.frames[idx];
      if (f) {
        ball.x = f.bx;
        ball.y = f.by;
        ball.z = f.bz;
        ball.rotX = f.brotX;
        ball.rotY = f.brotY;
        ball.rotZ = f.brotZ;
        keeper.x = f.kx;
        keeper.y = f.ky;
        keeper.z = f.kz;
        keeper.diveAngle = f.kAngle;
        keeper.diveType = f.kType;
        keeper.armExtend = f.kArm;
        keeper.legKick = f.kLeg;
        striker.x = f.sx;
        striker.z = f.sz;
        striker.leanAngle = f.sLean;
        striker.kickSwing = f.sSwing;
        wall.jumpY = f.wJump;
      }

      if (replay.index >= replay.frames.length - 1) {
        finishReplay();
      }
      return;
    }

    // Normal Camera Follow
    cam.x += (cam.targetX - cam.x) * Math.min(1, dt * 4.8);
    cam.y += (cam.targetY - cam.y) * Math.min(1, dt * 4.8);
    cam.z += (cam.targetZ - cam.z) * Math.min(1, dt * 4.8);
    const camAng = aimCameraAt(cam.x, cam.y, cam.z, cam.lookX, cam.lookY, cam.lookZ);
    cam.yaw = camAng.yaw;
    cam.pitch = camAng.pitch;
    cam.shake = Math.max(0, cam.shake - dt * 24);

    if (!match.active) return;

    // Wall Jump Physics
    if (wall.active && wall.jumping) {
      wall.jumpY = Math.sin(Math.min(1, ball.flightTime * 2.4) * Math.PI) * 0.68;
    }

    // CPU Kick Countdown
    if (match.turn === "cpu" && match.phase === "AIM" && aiPlan.shotPrepared) {
      aiPlan.shotTimer -= dt;
      if (aiPlan.shotTimer <= 0) {
        match.phase = "RUNUP";
        replay.frames = [];
        striker.active = true;
        striker.progress = 0;
        striker.kicked = false;
        striker.startX = striker.pendingShot.curve >= 0 ? -1.45 : 1.45;
        striker.startZ = -3.45;
      }
    }

    // Striker Runup (with Optional Stutter-Step Feint)
    if (match.phase === "RUNUP" && striker.active) {
      recordReplayFrame();

      if (striker.feintArmed && !striker.feintPausedOnce && striker.progress >= 0.56) {
        striker.feintPaused = true;
        striker.feintPausedOnce = true;
        striker.feintTimer = 0.24;
      }

      if (striker.feintPaused) {
        striker.feintTimer -= dt;
        striker.leanAngle = Math.sin(striker.feintTimer * 25) * 0.18;
        if (striker.feintTimer <= 0) striker.feintPaused = false;
      } else {
        striker.progress += dt / 0.54;
        const t = Math.min(1, striker.progress);
        const arcOffset = Math.sin(t * Math.PI) * (striker.startX < 0 ? -0.35 : 0.35);
        striker.x = striker.startX * (1 - t) + (match.ballStartX + (striker.startX > match.ballStartX ? 0.28 : -0.28)) * t + arcOffset;
        striker.z = striker.startZ * (1 - t) + (match.ballStartZ - 0.28) * t;
        striker.leanAngle = (striker.pendingShot?.curve || 0) * 0.22 * t;
        striker.kickSwing = t > 0.72 ? (t - 0.72) / 0.28 : 0;

        if (t >= 0.92 && !striker.kicked) {
          striker.kicked = true;
          launchBall(striker.pendingShot);
        }
      }
    }

    // Keeper Movement
    if (!keeper.diving) {
      keeper.idlePhase += dt * 4.8;
      if (match.phase === "FLIGHT" || match.phase === "RUNUP") {
        keeper.shuffleTarget = clamp(ball.x * 0.28, -0.5, 0.5);
      }
      keeper.x += (keeper.shuffleTarget + Math.sin(keeper.idlePhase) * 0.16 - keeper.x) * Math.min(1, dt * 6);
      keeper.y = Math.abs(Math.sin(keeper.idlePhase * 1.4)) * 0.045;
      keeper.diveAngle = Math.sin(keeper.idlePhase) * 0.03;
      keeper.armExtend += (0.45 - keeper.armExtend) * Math.min(1, dt * 8);
    } else {
      keeper.diveTimer += dt;
      const diveSpeed = match.turn === "player" || match.mode !== "shootout" ? DIFFICULTIES[selectedDiff].diveSpeed : 8.6;

      if (keeper.diveType === "CATCH") {
        ball.x = keeper.x;
        ball.y = keeper.y + 1.05;
        ball.z = keeper.z - 0.22;
        keeper.y += (0 - keeper.y) * Math.min(1, dt * 5);
        keeper.diveAngle += (0 - keeper.diveAngle) * Math.min(1, dt * 8);
      } else {
        keeper.x += (keeper.targetX - keeper.x) * Math.min(1, dt * diveSpeed);
        const liftTarget = keeper.diveType === "FOOT_SAVE" ? 0.05 : keeper.targetY * 0.58;
        keeper.y += (liftTarget - keeper.y) * Math.min(1, dt * diveSpeed);

        const targetAngle =
          keeper.diveType === "FOOT_SAVE"
            ? keeper.diveDir * 0.42
            : keeper.diveType === "PUNCH"
            ? 0
            : keeper.diveDir * 1.24;
        keeper.diveAngle += (targetAngle - keeper.diveAngle) * Math.min(1, dt * 11);
        keeper.armExtend += (1.0 - keeper.armExtend) * Math.min(1, dt * 12);
        if (keeper.diveType === "FOOT_SAVE") {
          keeper.legKick += (1.0 - keeper.legKick) * Math.min(1, dt * 14);
        }
      }
    }

    // Ball Flight Physics
    if (match.phase === "FLIGHT") {
      recordReplayFrame();

      const nearGoal = ball.z > 8.2 && ball.z < 11.4 && !ball.inNet && !ball.saved;
      const baseScale = match.turn === "cpu" ? 0.68 : 1.0;
      const simDt = nearGoal ? dt * 0.6 : dt * baseScale;
      ball.flightTime += simDt;

      if ((match.turn === "player" || match.mode === "solo" || match.mode === "endless" || match.mode === "freekick") && !aiPlan.decided) {
        aiPlan.reactionLeft -= simDt;
        if (aiPlan.reactionLeft <= 0) {
          aiPlan.decided = true;
          triggerKeeperDive(aiPlan.diveX, aiPlan.diveY);
        }
      }

      const speedMag = Math.hypot(ball.vx, ball.vy, ball.vz);
      const dragFactor = 0.008 * speedMag;
      ball.vx += (ball.curveAcc - ball.vx * dragFactor) * simDt;
      ball.vy += (-9.8 - ball.topspinDip - ball.vy * dragFactor) * simDt;
      ball.vz += -ball.vz * dragFactor * 0.5 * simDt;

      if (ball.knuckle > 0 && ball.z < GOAL.lineZ) {
        ball.vx += Math.sin(ball.flightTime * 28) * 3.5 * simDt;
        ball.vy += Math.cos(ball.flightTime * 22) * 2.4 * simDt;
      }

      ball.x += ball.vx * simDt;
      ball.y += ball.vy * simDt;
      ball.z += ball.vz * simDt;
      ball.rotX += ball.spinX * simDt;
      ball.rotY += ball.spinY * simDt;
      ball.rotZ += ball.spinZ * simDt;

      // Wet rain turf bounces faster & lower!
      if (ball.y <= ball.radius) {
        ball.y = ball.radius;
        if (ball.vy < -1.1) {
          const wetRestitution = match.weather === "rain" ? 0.72 : 0.56;
          ball.vy = -ball.vy * wetRestitution;
          if (match.weather === "rain") ball.vz *= 1.04;
          spawnTurfSpray(ball.x, ball.z, 7);
        } else {
          ball.vy = 0;
        }
      }

      ball.trail.push({ x: ball.x, y: ball.y, z: ball.z });
      if (ball.trail.length > 24) ball.trail.shift();

      // Free-Kick 4-Man Jumping Wall Collision
      if (wall.active && !wall.hit && Math.abs(ball.z - wall.z) < 0.35) {
        const wallLeft = wall.centerX - 1.3;
        const wallRight = wall.centerX + 1.3;
        const wallTop = 1.82 + wall.jumpY;
        if (ball.x >= wallLeft && ball.x <= wallRight && ball.y <= wallTop) {
          wall.hit = true;
          ball.vz = -Math.abs(ball.vz) * 0.38;
          ball.vx += (Math.random() - 0.5) * 4;
          ball.vy = Math.max(1.8, ball.vy * 0.5);
          cam.shake = 10;
          audio.saveGlove();
          spawnSparks(ball.x, ball.y, wall.z, 12);
          resolveKick(false, "BLOCKED!", "HIT THE JUMPING WALL");
          return;
        }
      }

      // Keeper Save Collision
      if (!ball.saved && !ball.inNet && ball.z >= keeper.z - 0.36 && ball.z <= keeper.z + 0.55) {
        const bodyCenterY = keeper.y + (keeper.diveType === "FOOT_SAVE" ? 0.52 : 1.04);
        const distBody = Math.hypot(ball.x - keeper.x, ball.y - bodyCenterY);
        const gloveTipX = keeper.x + keeper.diveDir * 0.65 * keeper.armExtend;
        const gloveTipY = keeper.y + 1.25;
        const distGlove = Math.hypot(ball.x - gloveTipX, ball.y - gloveTipY);
        const hitDist = Math.min(distBody, distGlove);

        if (hitDist <= keeper.reachRadius + ball.radius) {
          ball.saved = true;
          ball.crossX = ball.x;
          ball.closeCall = true;
          const isCatchable = distBody < 0.42 && speedMag < 25;

          if (isCatchable) {
            ball.caught = true;
            ball.vx = 0;
            ball.vy = 0;
            ball.vz = 0;
            keeper.diveType = "CATCH";
            audio.catchThud();
            if (match.turn === "cpu") match.savesMade++;
            resolveKick(false, "CAUGHT!", "CLEAN KEEPER CATCH");
          } else {
            const isFoot = keeper.diveType === "FOOT_SAVE" && ball.y < 0.65;
            ball.vz = -Math.abs(ball.vz) * (isFoot ? 0.5 : 0.42);
            ball.vx += (ball.x - keeper.x) * 7.2 + keeper.diveDir * 2.5;
            ball.vy = Math.max(2.6, ball.vy + (keeper.diveType === "PUNCH" ? 4.2 : 2.6));
            cam.shake = 10;
            audio.saveGlove();
            spawnSparks(ball.x, ball.y, ball.z, 14);
            if (match.turn === "cpu") match.savesMade++;
            const saveTitle = isFoot ? "FOOT SAVE!" : distGlove < distBody ? "FINGERTIPS!" : "SAVED!";
            const saveSub = match.turn === "cpu" ? "INCREDIBLE REFLEXES" : "DENIED BY THE KEEPER";
            resolveKick(false, saveTitle, saveSub);
          }
          return;
        }
      }

      // Goalpost / Crossbar & Goal Line
      if (!ball.crossedGoalLine && !ball.saved && ball.z >= GOAL.lineZ - ball.radius) {
        ball.crossX = ball.x;
        ball.crossY = ball.y;

        const hitLeftPost = Math.abs(ball.x - -GOAL.halfW) < GOAL.postRadius + ball.radius && ball.y <= GOAL.height + ball.radius;
        const hitRightPost = Math.abs(ball.x - GOAL.halfW) < GOAL.postRadius + ball.radius && ball.y <= GOAL.height + ball.radius;
        const hitCrossbar = Math.abs(ball.y - GOAL.height) < GOAL.postRadius + ball.radius && Math.abs(ball.x) <= GOAL.halfW + ball.radius;

        if ((hitLeftPost || hitRightPost || hitCrossbar) && !ball.hitPost) {
          ball.hitPost = true;
          ball.closeCall = true;
          ball.vz = -Math.abs(ball.vz) * 0.5;
          ball.vx = hitLeftPost ? Math.abs(ball.vx) + 3.4 : hitRightPost ? -Math.abs(ball.vx) - 3.4 : ball.vx * 0.85;
          ball.vy = hitCrossbar ? -Math.abs(ball.vy) * 0.5 - 1.6 : ball.vy + 2.1;
          cam.shake = 14;
          audio.postClang();
          spawnSparks(ball.x, ball.y, GOAL.lineZ, 26);
          resolveKick(false, "WOODWORK!", "CLANG OFF THE FRAME");
          return;
        }

        ball.crossedGoalLine = true;
        const insideWidth = Math.abs(ball.x) < GOAL.halfW - ball.radius * 0.45;
        const insideHeight = ball.y < GOAL.height - ball.radius * 0.25;

        if (insideWidth && insideHeight) {
          ball.inNet = true;
          if (Math.abs(ball.x) > GOAL.halfW - 0.55 || ball.y > GOAL.height - 0.45) {
            ball.closeCall = true;
          }

          if (targetRing.active && Math.hypot(ball.x - targetRing.x, ball.y - targetRing.y) <= targetRing.radius + ball.radius) {
            targetRing.hit = true;
            spawnSparks(targetRing.x, targetRing.y, GOAL.lineZ, 28);
          }

          const isTopBins = Math.abs(ball.x) > 2.35 && ball.y > 1.7;
          const isCurler = Math.abs(striker.pendingShot?.curve || 0) > 0.35;
          if (isTopBins && match.turn !== "cpu") match.topBinsHits++;

          const title = targetRing.hit
            ? "BULLSEYE!"
            : ball.isPanenka
            ? "PANENKA!"
            : match.mode === "freekick"
            ? "FREE-KICK MAGIC!"
            : isTopBins
            ? "TOP BINS!"
            : isCurler
            ? "BEND IT!"
            : "GOAL!";
          const sub = targetRing.hit
            ? "+250 PTS • TARGET RING HIT"
            : ball.isPanenka
            ? "CHEEKY CHIP DOWN THE MIDDLE"
            : isTopBins
            ? "UNSTOPPABLE FINISH"
            : isCurler
            ? "CURLING SCREAMER"
            : "BACK OF THE NET";
          resolveKick(true, title, sub, striker.pendingShot);
        } else {
          if (Math.abs(ball.x) < GOAL.halfW + 0.5 && ball.y < GOAL.height + 0.5) {
            ball.closeCall = true;
          }
          const missSub = ball.y >= GOAL.height ? "OVER THE CROSSBAR" : "WIDE OF THE POST";
          resolveKick(false, "MISSED!", missSub);
        }
      }

      if (ball.inNet) {
        if (ball.z >= GOAL.lineZ + GOAL.depth - ball.radius) {
          ball.z = GOAL.lineZ + GOAL.depth - ball.radius;
          impulseNet(ball.x, ball.y, Math.max(0.8, Math.abs(ball.vz) * 0.085));
          ball.vz = -ball.vz * 0.14;
          ball.vx *= 0.45;
          audio.netSwish();
        }
        if (Math.abs(ball.x) > GOAL.halfW - ball.radius) {
          ball.x = Math.sign(ball.x) * (GOAL.halfW - ball.radius);
          ball.vx = -ball.vx * 0.32;
        }
      } else if (ball.z > GOAL.lineZ + 6.5) {
        ball.vz *= 0.84;
      }
    }
  }

  // Render Pipeline
  function render(now) {
    ctx.clearRect(0, 0, viewW, viewH);

    // Dynamic horizon aligned with camera pitch
    const focal = Math.min(viewW * 0.9, viewH * 1.16);
    const horizonY = clamp(viewH * 0.47 + Math.tan(cam.pitch) * focal * 0.45, viewH * 0.18, viewH * 0.42);

    drawSkyAndStadium(now, horizonY);
    drawPitch(horizonY);
    drawGoalNet();
    drawGoalFrame();

    if (targetRing.active && !targetRing.hit) {
      drawTargetRing(now);
    }

    drawBallShadow();

    if (ball.z > keeper.z) {
      drawBall();
      drawKeeper();
    } else {
      drawKeeper();
      drawBall();
    }

    if (wall.active) {
      drawWall();
    }

    if (match.phase === "AIM" || match.phase === "RUNUP" || match.phase === "REPLAY") {
      drawStriker();
    }

    if (match.phase === "AIM" && match.turn !== "cpu") {
      drawSwipeGuidance(now);
    } else if (match.turn === "cpu" && !keeper.diving && (match.phase === "AIM" || match.phase === "RUNUP" || match.phase === "FLIGHT")) {
      drawKeeperDiveGuide(now);
    }

    drawParticles();
    if (match.weather === "rain") drawRain();
    drawBroadcastVignette();
  }

  function drawSkyAndStadium(now, horizonY) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 45);
    if (match.weather === "dusk") {
      skyGrad.addColorStop(0, "#130f26");
      skyGrad.addColorStop(0.45, "#4c1d45");
      skyGrad.addColorStop(0.78, "#b45309");
      skyGrad.addColorStop(1, "#f59e0b");
    } else if (match.weather === "rain") {
      skyGrad.addColorStop(0, "#050912");
      skyGrad.addColorStop(0.55, "#111b2d");
      skyGrad.addColorStop(1, "#1e293b");
    } else {
      skyGrad.addColorStop(0, "#01030a");
      skyGrad.addColorStop(0.45, "#071026");
      skyGrad.addColorStop(0.82, "#0f1e42");
      skyGrad.addColorStop(1, "#1b335f");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, horizonY + 45);

    if (match.weather === "night") {
      ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
      for (let i = 0; i < 28; i++) {
        const sx = ((i * 197) % 100) * 0.01 * viewW;
        const sy = ((i * 89) % 100) * 0.0012 * viewH;
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }
    }

    const standTop = Math.max(24, horizonY - viewH * 0.17);
    const standBottom = horizonY + 4;

    ctx.fillStyle = match.weather === "dusk" ? "#1c1427" : "#060b18";
    ctx.beginPath();
    ctx.moveTo(0, standTop + 14);
    ctx.quadraticCurveTo(viewW * 0.5, standTop - 22, viewW, standTop + 14);
    ctx.lineTo(viewW, standBottom);
    ctx.lineTo(0, standBottom);
    ctx.closePath();
    ctx.fill();

    const concourseY = standTop + (standBottom - standTop) * 0.48;
    const concourseGrad = ctx.createLinearGradient(0, concourseY - 4, 0, concourseY + 12);
    concourseGrad.addColorStop(0, match.weather === "dusk" ? "rgba(251, 191, 36, 0.35)" : "rgba(56, 189, 248, 0.28)");
    concourseGrad.addColorStop(1, "rgba(15, 23, 42, 0.85)");
    ctx.fillStyle = concourseGrad;
    ctx.fillRect(0, concourseY - 4, viewW, 14);

    // Spectators
    crowd.forEach((p) => {
      const cx = viewW * 0.5 + p.nx * viewW * 0.5;
      const cy = standTop + 14 + p.row * 9.5 + Math.sin(p.phase) * 1.1;
      if (cy > standBottom - 20) return;

      const kit = p.teamColor === "home" ? selectedHome : selectedAway;
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = p.row % 2 === 0 ? kit.primary : kit.secondary;
      ctx.fillRect(cx - 2.2, cy, 4.4, 5.2);
      ctx.fillStyle = p.skin;
      ctx.fillRect(cx - 1.2, cy - 2.5, 2.4, 2.4);

      if (p.flashTimer < 0) {
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(cx, cy - 1, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    // Jumbotron
    const jw = Math.min(180, viewW * 0.18);
    const jh = 32;
    const jx = viewW * 0.5 - jw * 0.5;
    const jy = standTop - 6;
    ctx.fillStyle = "#020617";
    ctx.strokeStyle = match.weather === "dusk" ? "rgba(251, 191, 36, 0.5)" : "rgba(125, 211, 252, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(jx, jy, jw, jh, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e0f2fe";
    ctx.font = "700 12px Bebas Neue, sans-serif";
    ctx.textAlign = "center";
    const isSoloTrack = match.mode === "solo" || match.mode === "endless" || match.mode === "freekick";
    const jumboText = isSoloTrack
      ? `${selectedHome.id}  •  SCORE ${match.soloPoints}`
      : `${selectedHome.id}  ${match.homeScore}  -  ${match.awayScore}  ${selectedAway.id}`;
    ctx.fillText(jumboText, viewW * 0.5, jy + 20);
    ctx.textAlign = "left";

    // Floodlight Banks
    const towers = [
      { x: viewW * 0.13, y: viewH * 0.055, tilt: 0.28 },
      { x: viewW * 0.87, y: viewH * 0.055, tilt: -0.28 }
    ];
    towers.forEach((t) => {
      const beamGrad = ctx.createRadialGradient(t.x, t.y, 10, t.x, t.y, viewH * 0.72);
      const beamTint = match.weather === "dusk" ? "rgba(253, 230, 138, 0.28)" : "rgba(240, 249, 255, 0.42)";
      beamGrad.addColorStop(0, beamTint);
      beamGrad.addColorStop(0.2, match.weather === "dusk" ? "rgba(251, 191, 36, 0.08)" : "rgba(186, 230, 253, 0.12)");
      beamGrad.addColorStop(1, "rgba(186, 230, 253, 0)");

      ctx.save();
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(t.x - 32, t.y);
      ctx.lineTo(t.x + 32, t.y);
      ctx.lineTo(t.x + t.tilt * viewW + 270, viewH * 0.76);
      ctx.lineTo(t.x + t.tilt * viewW - 270, viewH * 0.76);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(t.x - 34, t.y - 12, 68, 24);
      ctx.fillStyle = match.weather === "dusk" ? "#fef3c7" : "#f0f9ff";
      ctx.shadowColor = match.weather === "dusk" ? "#fbbf24" : "#bae6fd";
      ctx.shadowBlur = 28;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 6; c++) {
          ctx.beginPath();
          ctx.arc(t.x - 25 + c * 10, t.y - 4 + r * 8, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // LED Perimeter Boards
    const boardY = standBottom - 18;
    ctx.fillStyle = "#040814";
    ctx.fillRect(0, boardY, viewW, 20);
    ctx.fillStyle = match.weather === "dusk" ? "rgba(251, 191, 36, 0.4)" : "rgba(56, 189, 248, 0.35)";
    ctx.fillRect(0, boardY, viewW, 2);

    ctx.save();
    ctx.font = "800 10px Inter, sans-serif";
    ctx.fillStyle = match.weather === "dusk" ? "#fde68a" : "#7dd3fc";
    const scrollOffset = (now * 0.045) % 260;
    const msgs = [
      "STRIKE NIGHT • LIVE STADIUM",
      `${selectedHome.name.toUpperCase()} vs ${selectedAway.name.toUpperCase()}`,
      "CHAMPIONS PENALTY CUP"
    ];
    for (let x = -scrollOffset; x < viewW + 260; x += 260) {
      const idx = Math.abs(Math.floor((x + scrollOffset) / 260)) % msgs.length;
      ctx.fillText(msgs[idx], x + 22, boardY + 13);
    }
    ctx.restore();
  }

  function drawPitch(horizon) {
    const turfBase = ctx.createLinearGradient(0, horizon, 0, viewH);
    if (match.weather === "rain") {
      turfBase.addColorStop(0, "#082d1d");
      turfBase.addColorStop(0.45, "#0e4d31");
      turfBase.addColorStop(1, "#073620");
    } else if (match.weather === "dusk") {
      turfBase.addColorStop(0, "#144224");
      turfBase.addColorStop(0.45, "#196738");
      turfBase.addColorStop(1, "#0e4727");
    } else {
      turfBase.addColorStop(0, "#0a3620");
      turfBase.addColorStop(0.42, "#13653b");
      turfBase.addColorStop(1, "#0b4628");
    }
    ctx.fillStyle = turfBase;
    ctx.fillRect(0, horizon, viewW, viewH - horizon);

    // Mowed Grass Perspective Bands
    for (let z = -16; z < 16; z += 2) {
      const p1L = project(-26, 0, z);
      const p1R = project(26, 0, z);
      const p2L = project(-26, 0, z + 1);
      const p2R = project(26, 0, z + 1);
      if (!p1L || !p1R || !p2L || !p2R) continue;

      ctx.fillStyle = "rgba(74, 222, 128, 0.09)";
      ctx.beginPath();
      ctx.moveTo(p1L.x, p1L.y);
      ctx.lineTo(p1R.x, p1R.y);
      ctx.lineTo(p2R.x, p2R.y);
      ctx.lineTo(p2L.x, p2L.y);
      ctx.closePath();
      ctx.fill();
    }

    if (turfPattern) {
      ctx.save();
      ctx.fillStyle = turfPattern;
      ctx.fillRect(0, horizon, viewW, viewH - horizon);
      ctx.restore();
    }

    // Wet Pitch Specular Sheen in Rain
    if (match.weather === "rain") {
      const wet = ctx.createLinearGradient(0, horizon, 0, viewH);
      wet.addColorStop(0, "rgba(186, 230, 253, 0.14)");
      wet.addColorStop(1, "rgba(15, 23, 42, 0.2)");
      ctx.fillStyle = wet;
      ctx.fillRect(0, horizon, viewW, viewH - horizon);
    }

    const spot = project(0, 0, 0);
    if (spot) {
      const wear = ctx.createRadialGradient(spot.x, spot.y, 4, spot.x, spot.y, spot.scale * 0.72);
      wear.addColorStop(0, "rgba(120, 80, 42, 0.22)");
      wear.addColorStop(1, "rgba(120, 80, 42, 0)");
      ctx.fillStyle = wear;
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, spot.scale * 0.72, spot.scale * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp Chalk Pitch Markings
    ctx.strokeStyle = "rgba(248, 250, 252, 0.88)";
    ctx.lineWidth = 2.4;

    const drawLine3D = (x1, z1, x2, z2) => {
      const a = project(x1, 0, z1);
      const b = project(x2, 0, z2);
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    };

    drawLine3D(-22, GOAL.lineZ, 22, GOAL.lineZ);
    drawLine3D(-9.16, GOAL.lineZ, -9.16, 5.5);
    drawLine3D(9.16, GOAL.lineZ, 9.16, 5.5);
    drawLine3D(-9.16, 5.5, 9.16, 5.5);
    drawLine3D(-20.16, GOAL.lineZ, -20.16, -5.5);
    drawLine3D(20.16, GOAL.lineZ, 20.16, -5.5);
    drawLine3D(-20.16, -5.5, 20.16, -5.5);

    if (spot) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, spot.scale * 0.14, spot.scale * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGoalNet() {
    ctx.save();
    ctx.strokeStyle = "rgba(241, 245, 249, 0.27)";
    ctx.lineWidth = 1.05;

    for (let r = 0; r <= NET_ROWS; r++) {
      ctx.beginPath();
      for (let c = 0; c <= NET_COLS; c++) {
        const v = netVertices[r][c];
        const p = project(v.rx + v.ox, v.ry + v.oy, v.rz + v.oz);
        if (!p) continue;
        if (c === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    for (let c = 0; c <= NET_COLS; c++) {
      ctx.beginPath();
      for (let r = 0; r <= NET_ROWS; r++) {
        const v = netVertices[r][c];
        const p = project(v.rx + v.ox, v.ry + v.oy, v.rz + v.oz);
        if (!p) continue;
        if (r === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }

    [-GOAL.halfW, GOAL.halfW].forEach((sideX) => {
      for (let r = 0; r <= NET_ROWS; r++) {
        const y = (r / NET_ROWS) * GOAL.height;
        const front = project(sideX, y, GOAL.lineZ);
        const back = project(sideX, y, GOAL.lineZ + GOAL.depth);
        if (front && back) {
          ctx.beginPath();
          ctx.moveTo(front.x, front.y);
          ctx.lineTo(back.x, back.y);
          ctx.stroke();
        }
      }
    });

    for (let c = 0; c <= NET_COLS; c++) {
      const x = -GOAL.halfW + (c / NET_COLS) * GOAL.halfW * 2;
      const front = project(x, GOAL.height, GOAL.lineZ);
      const back = project(x, GOAL.height, GOAL.lineZ + GOAL.depth);
      if (front && back) {
        ctx.beginPath();
        ctx.moveTo(front.x, front.y);
        ctx.lineTo(back.x, back.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawGoalFrame() {
    const bl = project(-GOAL.halfW, 0, GOAL.lineZ);
    const br = project(GOAL.halfW, 0, GOAL.lineZ);
    const tl = project(-GOAL.halfW, GOAL.height, GOAL.lineZ);
    const tr = project(GOAL.halfW, GOAL.height, GOAL.lineZ);
    const bbl = project(-GOAL.halfW, 0, GOAL.lineZ + GOAL.depth);
    const bbr = project(GOAL.halfW, 0, GOAL.lineZ + GOAL.depth);
    const btl = project(-GOAL.halfW, GOAL.height, GOAL.lineZ + GOAL.depth);
    const btr = project(GOAL.halfW, GOAL.height, GOAL.lineZ + GOAL.depth);
    if (!bl || !br || !tl || !tr) return;

    ctx.strokeStyle = "rgba(0, 0, 0, 0.3)";
    ctx.lineWidth = 6;
    if (bbl && bbr) {
      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y);
      ctx.lineTo(bbl.x, bbl.y);
      ctx.lineTo(bbr.x, bbr.y);
      ctx.lineTo(br.x, br.y);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(148, 163, 184, 0.72)";
    ctx.lineWidth = 3.5;
    if (bbl && btl && bbr && btr) {
      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y);
      ctx.lineTo(bbl.x, bbl.y);
      ctx.lineTo(btl.x, btl.y);
      ctx.lineTo(tl.x, tl.y);
      ctx.moveTo(br.x, br.y);
      ctx.lineTo(bbr.x, bbr.y);
      ctx.lineTo(btr.x, btr.y);
      ctx.lineTo(tr.x, tr.y);
      ctx.stroke();
    }

    const postWidth = Math.max(7, bl.scale * GOAL.postRadius * 2);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = postWidth;
    ctx.beginPath();
    ctx.moveTo(bl.x, bl.y);
    ctx.lineTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.stroke();

    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = postWidth * 0.45;
    ctx.beginPath();
    ctx.moveTo(bl.x - 1, bl.y);
    ctx.lineTo(tl.x - 1, tl.y - 1);
    ctx.lineTo(tr.x - 1, tr.y - 1);
    ctx.lineTo(br.x - 1, br.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawTargetRing(now) {
    const p = project(targetRing.x, targetRing.y, GOAL.lineZ + 0.05);
    if (!p) return;
    const r = p.scale * targetRing.radius;
    const pulse = 1 + Math.sin(now * 0.007) * 0.08;

    ctx.save();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3.5;
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(250, 204, 21, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fef08a";
    ctx.font = "800 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("+250", p.x, p.y + 4);
    ctx.restore();
  }

  function drawWall() {
    const kit = selectedAway;
    wall.players.forEach((offsetX) => {
      const wx = wall.centerX + offsetX;
      const p = project(wx, wall.jumpY, wall.z);
      const ground = project(wx, 0, wall.z);
      if (!p) return;
      const s = p.scale;

      if (ground) {
        ctx.fillStyle = "rgba(0,0,0,0.36)";
        ctx.beginPath();
        ctx.ellipse(ground.x, ground.y, ground.scale * 0.34, ground.scale * 0.11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.translate(p.x, p.y - s * 0.92);
      ctx.strokeStyle = kit.shorts;
      ctx.lineWidth = Math.max(4, s * 0.15);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, s * 0.28);
      ctx.lineTo(-s * 0.11, s * 0.88);
      ctx.moveTo(s * 0.1, s * 0.28);
      ctx.lineTo(s * 0.11, s * 0.88);
      ctx.stroke();

      ctx.fillStyle = kit.primary;
      ctx.beginPath();
      ctx.roundRect(-s * 0.24, -s * 0.28, s * 0.48, s * 0.6, s * 0.08);
      ctx.fill();

      // Hands protecting torso
      ctx.fillStyle = "#e0ac69";
      ctx.beginPath();
      ctx.arc(0, -s * 0.44, Math.max(5, s * 0.14), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.arc(0, -s * 0.48, Math.max(5, s * 0.14), Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawKeeper() {
    const kit = match.turn === "player" || match.turn === "p1" || match.mode === "solo" || match.mode === "endless" || match.mode === "freekick"
      ? selectedAway
      : selectedHome;
    const jerseyColor = kit.keeper;
    const base = project(keeper.x, keeper.y, keeper.z);
    const groundShadow = project(keeper.x, 0, keeper.z);
    if (!base) return;

    if (groundShadow) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
      ctx.beginPath();
      ctx.ellipse(
        groundShadow.x,
        groundShadow.y,
        groundShadow.scale * (keeper.diving ? 0.92 : 0.45),
        groundShadow.scale * 0.15,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    const s = base.scale;
    ctx.save();
    ctx.translate(base.x, base.y - s * 0.94);
    ctx.rotate(keeper.diveAngle);

    const legSplit = keeper.diveType === "FOOT_SAVE" ? 0.48 * keeper.legKick : keeper.diving ? 0.24 : 0.16;
    ctx.lineCap = "round";

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = Math.max(5, s * 0.16);
    ctx.beginPath();
    ctx.moveTo(-s * 0.11, s * 0.25);
    ctx.lineTo(-s * (0.14 + legSplit), s * 0.56);
    ctx.moveTo(s * 0.11, s * 0.25);
    ctx.lineTo(s * (0.14 + legSplit * 0.4), s * 0.56);
    ctx.stroke();

    ctx.strokeStyle = jerseyColor;
    ctx.lineWidth = Math.max(4, s * 0.12);
    ctx.beginPath();
    ctx.moveTo(-s * (0.14 + legSplit), s * 0.56);
    ctx.lineTo(-s * (0.18 + legSplit * 1.3), s * 0.9);
    ctx.moveTo(s * (0.14 + legSplit * 0.4), s * 0.56);
    ctx.lineTo(s * (0.18 + legSplit * 0.5), s * 0.9);
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.ellipse(-s * (0.18 + legSplit * 1.3), s * 0.92, s * 0.09, s * 0.045, 0, 0, Math.PI * 2);
    ctx.ellipse(s * (0.18 + legSplit * 0.5), s * 0.92, s * 0.09, s * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();

    const torsoGrad = ctx.createLinearGradient(-s * 0.26, -s * 0.3, s * 0.26, s * 0.35);
    torsoGrad.addColorStop(0, jerseyColor);
    torsoGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = torsoGrad;
    ctx.beginPath();
    ctx.roundRect(-s * 0.25, -s * 0.3, s * 0.5, s * 0.62, s * 0.09);
    ctx.fill();

    const armSpread = keeper.diving ? 0.76 * keeper.armExtend : 0.48;
    const armRaise = keeper.diving ? -0.46 : -0.14;
    ctx.strokeStyle = jerseyColor;
    ctx.lineWidth = Math.max(4, s * 0.12);
    ctx.beginPath();
    ctx.moveTo(-s * 0.22, -s * 0.2);
    ctx.lineTo(-s * armSpread, s * armRaise);
    ctx.moveTo(s * 0.22, -s * 0.2);
    ctx.lineTo(s * armSpread, s * armRaise);
    ctx.stroke();

    [-1, 1].forEach((side) => {
      const gx = side * s * armSpread;
      const gy = s * armRaise;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(gx - s * 0.09, gy - s * 0.1, s * 0.18, s * 0.2, s * 0.05);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = "#e0ac69";
    ctx.beginPath();
    ctx.arc(0, -s * 0.46, Math.max(5, s * 0.145), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -s * 0.5, Math.max(5, s * 0.145), Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();

    ctx.restore();
  }

  function drawStriker() {
    const kit = match.turn === "cpu" || match.turn === "p2" ? selectedAway : selectedHome;
    const p = project(striker.x, 0, striker.z);
    if (!p) return;

    const s = p.scale;
    const stride = striker.active ? Math.sin(striker.progress * Math.PI * 5) * 0.22 : 0;

    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, s * 0.44, s * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(p.x, p.y - s * 0.94);
    ctx.rotate(striker.leanAngle);

    ctx.lineCap = "round";
    ctx.strokeStyle = kit.shorts;
    ctx.lineWidth = Math.max(5, s * 0.16);
    ctx.beginPath();
    ctx.moveTo(-s * 0.11, s * 0.26);
    ctx.lineTo(-s * (0.15 + stride), s * 0.56);
    ctx.moveTo(s * 0.11, s * 0.26);
    ctx.lineTo(s * (0.15 - stride), s * 0.56);
    ctx.stroke();

    ctx.strokeStyle = kit.socks;
    ctx.lineWidth = Math.max(4, s * 0.12);
    ctx.beginPath();
    ctx.moveTo(-s * (0.15 + stride), s * 0.56);
    ctx.lineTo(-s * (0.17 + stride * 1.2), s * 0.9);
    ctx.moveTo(s * (0.15 - stride), s * 0.56);
    ctx.lineTo(s * (0.17 - stride * 1.2 + striker.kickSwing * 0.15), s * 0.9 - striker.kickSwing * 0.12);
    ctx.stroke();

    const jerseyGrad = ctx.createLinearGradient(-s * 0.25, -s * 0.3, s * 0.25, s * 0.34);
    jerseyGrad.addColorStop(0, kit.primary);
    jerseyGrad.addColorStop(1, kit.secondary);
    ctx.fillStyle = jerseyGrad;
    ctx.beginPath();
    ctx.roundRect(-s * 0.26, -s * 0.3, s * 0.52, s * 0.62, s * 0.09);
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = `700 ${Math.max(10, Math.round(s * 0.28))}px Bebas Neue, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("10", 0, s * 0.1);
    ctx.textAlign = "left";

    ctx.strokeStyle = kit.primary;
    ctx.lineWidth = Math.max(4, s * 0.11);
    ctx.beginPath();
    ctx.moveTo(-s * 0.24, -s * 0.2);
    ctx.lineTo(-s * 0.42, s * 0.12);
    ctx.moveTo(s * 0.24, -s * 0.2);
    ctx.lineTo(s * 0.42, s * 0.04);
    ctx.stroke();

    ctx.fillStyle = "#1e293b";
    ctx.beginPath();
    ctx.arc(0, -s * 0.46, Math.max(6, s * 0.145), 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawBallShadow() {
    const shadow = project(ball.x, 0, ball.z);
    if (!shadow) return;
    const heightFactor = clamp(1 - ball.y / 3.8, 0.22, 1);
    ctx.fillStyle = `rgba(0, 0, 0, ${(0.5 * heightFactor).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(
      shadow.x,
      shadow.y,
      shadow.scale * ball.radius * 1.3 * heightFactor,
      shadow.scale * ball.radius * 0.48 * heightFactor,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  function drawBall() {
    if (ball.trail.length > 2) {
      for (let i = 1; i < ball.trail.length; i++) {
        const a = project(ball.trail[i - 1].x, ball.trail[i - 1].y, ball.trail[i - 1].z);
        const b = project(ball.trail[i].x, ball.trail[i].y, ball.trail[i].z);
        if (!a || !b) continue;
        const alpha = (i / ball.trail.length) * 0.46;
        ctx.strokeStyle = ball.isPanenka ? `rgba(250, 204, 21, ${alpha.toFixed(2)})` : `rgba(125, 211, 252, ${alpha.toFixed(2)})`;
        ctx.lineWidth = Math.max(2, b.scale * ball.radius * 1.25 * (i / ball.trail.length));
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    const p = project(ball.x, ball.y, ball.z);
    if (!p) return;
    const r = Math.max(6, p.scale * ball.radius);

    ctx.save();
    ctx.translate(p.x, p.y);

    const grad = ctx.createRadialGradient(-r * 0.32, -r * 0.34, r * 0.1, 0, 0, r);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.55, "#e2e8f0");
    grad.addColorStop(0.88, "#64748b");
    grad.addColorStop(1, "#334155");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    const spherePts = [
      [0, 0, 1],
      [0.85, 0.25, 0.45],
      [-0.85, -0.25, 0.45],
      [0.25, -0.85, 0.45],
      [-0.25, 0.85, 0.45],
      [0.55, -0.55, -0.6],
      [-0.55, 0.55, -0.6]
    ];
    const cosX = Math.cos(ball.rotX);
    const sinX = Math.sin(ball.rotX);
    const cosY = Math.cos(ball.rotY);
    const sinY = Math.sin(ball.rotY);

    spherePts.forEach(([ox, oy, oz]) => {
      const x1 = ox * cosY - oz * sinY;
      const z1 = ox * sinY + oz * cosY;
      const y2 = oy * cosX - z1 * sinX;
      const z2 = oy * sinX + z1 * cosX;
      if (z2 <= -0.1) return;

      const px = x1 * r * 0.92;
      const py = y2 * r * 0.92;
      const patchR = r * 0.31 * (0.45 + 0.55 * Math.max(0, z2));

      ctx.fillStyle = z2 > 0.3 ? "#0f172a" : "#334155";
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5 + ball.rotZ;
        const vx = px + Math.cos(ang) * patchR;
        const vy = py + Math.sin(ang) * patchR * (0.4 + 0.6 * Math.max(0, z2));
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.32, -r * 0.34, r * 0.25, r * 0.14, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawSwipeGuidance(now) {
    if (swipe.active && swipe.points.length > 1) {
      ctx.save();
      for (let i = 1; i < swipe.points.length; i++) {
        const a = swipe.points[i - 1];
        const b = swipe.points[i];
        const t = i / swipe.points.length;
        ctx.strokeStyle = swipe.preview && swipe.preview.power > 0.78
          ? `rgba(250, 204, 21, ${(0.25 + t * 0.7).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.25 + t * 0.7).toFixed(2)})`;
        ctx.lineWidth = 3 + t * 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();

      if (swipe.preview) {
        const target = project(swipe.preview.targetX, swipe.preview.targetY, GOAL.lineZ);
        if (target) {
          ctx.save();
          ctx.strokeStyle = swipe.preview.isPanenka ? "#a855f7" : swipe.preview.power > 0.8 ? "#facc15" : "#38bdf8";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(target.x, target.y, 17, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(target.x, target.y, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      return;
    }

    const ballPos = project(match.ballStartX, ball.radius + 0.35, match.ballStartZ);
    if (!ballPos) return;
    const bounce = Math.sin(now * 0.005) * 8;
    ctx.save();
    ctx.strokeStyle = "rgba(125, 211, 252, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(ballPos.x, ballPos.y - 6);
    ctx.quadraticCurveTo(ballPos.x + 18, ballPos.y - 44 + bounce, ballPos.x, ballPos.y - 76 + bounce);
    ctx.stroke();
    ctx.restore();
  }

  function drawKeeperDiveGuide(now) {
    const target = project(swipe.hoverX, swipe.hoverY, GOAL.lineZ);
    if (!target) return;
    const pulse = 1 + Math.sin(now * 0.009) * 0.1;
    ctx.save();
    ctx.strokeStyle = "rgba(250, 204, 21, 0.85)";
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(target.x, target.y, 20 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawParticles() {
    particles.forEach((p) => {
      const pt = project(p.x, p.y, p.z);
      if (!pt) return;
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.fillRect(pt.x - p.size * 0.5, pt.y - p.size * 0.5, p.size, p.size);
    });
    ctx.globalAlpha = 1;
  }

  function drawRain() {
    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    rainDrops.forEach((d) => {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - d.len * 0.18, d.y + d.len);
    });
    ctx.stroke();
    ctx.restore();
  }

  function drawBroadcastVignette() {
    const vig = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.5,
      Math.min(viewW, viewH) * 0.38,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.78
    );
    vig.addColorStop(0, "rgba(0, 0, 0, 0)");
    vig.addColorStop(1, "rgba(2, 5, 14, 0.45)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);
    render(now);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
