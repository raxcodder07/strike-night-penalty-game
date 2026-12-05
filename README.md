# STRIKE NIGHT — Stadium Penalty & Free-Kick Game

**Play Live:** https://raxcodder07.github.io/strike-night-penalty-game/

A standalone, zero-dependency HTML5 Canvas 3D-perspective football penalty & free-kick game with freehand swipe-path physics, multi-angle slow-motion replays, dynamic weather, and procedural Web Audio stadium sound effects.

## Features

- **Freehand Swipe-Path Physics**: Draw your exact shot trajectory with mouse or touch—lateral bow controls Magnus curve, and swipe speed controls shot velocity (`70–132 km/h`) and spin (`rpm`).
- **5 Playable Game Modes**:
  - **Solo 5-Shot**: Classic 5-kick striker challenge with streak multipliers.
  - **Endless Targets**: 3-heart survival mode with glowing `+250` corner target rings.
  - **Free-Kick Wall**: Bend shots around or over a 4-man jumping defensive wall from 18.5m–24m out.
  - **VS CPU Shootout**: Full 5-round + Sudden Death alternating Striker & Goalkeeper match.
  - **2P Pass & Play**: Local 2-player duel with secret keeper dive lock (`A / W / D / S`).
- **Multi-Pose Goalkeeper**: High/low full-stretch dives, double-handed punches, split-leg foot saves, and clean catches.
- **Panenka & Stutter-Step Feint**: Arm a stutter-step feint (`F` or `FEINT`) to fool the keeper, or swipe softly down the middle for a high-arc Panenka chip.
- **Broadcast Realism**: Dynamic weather (`Night`, `Rain`, `Dusk`), 3D yaw/pitch slow-motion TV Action Replays, Hawk-Eye `GOAL / NO GOAL` line checks, live stadium Jumbotron, spring-mesh deforming goal net, and persistent `localStorage` career records.
- **Procedural Web Audio**: Synthesized referee whistle, leather strike, woodwork clang, net swish, crowd ambience, tension drumroll, and stadium horn.

## Controls

- **Striker**: Swipe/drag toward the goal to aim, curve, and set power. Press **`F`** (or click **`FEINT`**) before swiping to perform a stutter-step feint.
- **Goalkeeper**: Click/tap inside the goal or press **Arrow keys / `W A S D`** during the opponent's run-up or shot to dive.

## Run Locally

Serve the directory with any static file server (or open `index.html` directly):

```bash
python3 -m http.server 4174
```

Then visit `http://localhost:4174/`.
