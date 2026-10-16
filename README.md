# Worker Safety Proximity Alert System — Demo Sandbox (Phase 1)

[![Live Demo](https://img.shields.io/badge/Live_Deployment-Vercel-success?style=for-the-badge&logo=vercel)](https://worker-safety-proximity-alert-syste.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Repository-blue?style=for-the-badge&logo=github)](https://github.com/vedant-B22/Worker-Safety-Proximity-Alert-System)

🌐 **Live URL**: [https://worker-safety-proximity-alert-syste.vercel.app](https://worker-safety-proximity-alert-syste.vercel.app)  
📦 **GitHub Repository**: [https://github.com/vedant-B22/Worker-Safety-Proximity-Alert-System](https://github.com/vedant-B22/Worker-Safety-Proximity-Alert-System)

A companion web application and hardware simulator for a **B.Tech Mechatronics Mini-Project**: an embedded proximity detection and worker safety alerting system built around an **Arduino Uno**, **HC-SR04 Ultrasonic Distance Sensor**, and a **16×2 HD44780 LCD display**.

This application acts as a self-contained **software sandbox** that faithfully replicates the timing, acoustics, jitter, and display behavior of the physical hardware without requiring an Arduino connected. It is engineered with a modular source architecture so that a physical **USB Serial / Web Serial** hardware stream can be plugged in during Phase 2 with zero changes to the dashboard.

---

## ⚡ Live Features

1. **Virtual HC-SR04 Sensor Simulator**
   - Emits distance readings every **150 ms** (matching the recommended HC-SR04 ping cycle)
   - Clamped to hardware limits (**2 cm to 400 cm**) with realistic ultrasonic acoustic jitter (±0.8 cm)
   - **Interactive Auto-Modes**:
     - **Walking Worker**: Smooth continuous sine-wave traversing all three safety zones (10 to 120 cm)
     - **Idle Patrol**: Random-walk drift between 5 cm and 200 cm
     - **Approach**: Steadily advances from 150 cm to 5 cm and holds
     - **Retreat**: Steadily backs away from 15 cm to 200 cm
     - **Sudden Obstacle**: Instant drop to < 15 cm for immediate hazard testing
     - **Manual Mode**: Real-time slider (2 – 400 cm) with quick preset jump buttons (10 cm, 35 cm, 75 cm, 160 cm)
   - **Play / Pause / Reset** transport controls
   - **Sensor Fault Injection**: Injects echo timeout or out-of-range signals to demonstrate system fail-safe handling

2. **Control-Room Dashboard**
   - **Status Card**: Dynamic banner with smooth color shifts, hazard descriptions, safety protocol instructions, and echo duration
   - **Radial Gauge**: 240° curved SVG dial with color-coded safety arcs, animated needle, and digital distance readout
   - **16×2 LCD Replica**: Green/blue backlit character display with 5×8 dot-matrix texture, PCB bezel, and authentic text formatting (`DIST:  35.2 cm` / `STATUS: CAUTION`)
   - **Top-Down 15° Radar Cone**: Real-time 2D radar visualization with concentric zone rings, 15° beam angle cone, animated sweep beam, and real-time obstacle blip
   - **Danger Alert Effects**: Pulsing red perimeter screen flash and synthesized industrial alert buzzer via the **Web Audio API** (with global mute toggle)

3. **Telemetry & Historical Analytics**
   - **Rolling Line Chart (Recharts)**: 60-second scrolling telemetry with threshold reference lines at 20 cm and 50 cm and colored zone bands
   - **Session Statistics**: Current, minimum, maximum, and average distance, total pings, and session duration
   - **Zone Exposure**: Real-time percentage of time spent in SAFE, CAUTION, DANGER, and FAULT zones with multi-segment visual progress bar
   - **Danger Breach Counter**: Tracks the exact number of times a worker has intruded into the critical danger perimeter
   - **Event Audit Log**: Records every state transition (e.g., `SAFE -> CAUTION`, `CAUTION -> DANGER`) with millisecond timestamps, stored in `localStorage`
   - **CSV Export & Log Clear**: Download audit trail for compliance and safety reporting

4. **Settings & Hardware Spec Modals**
   - Custom threshold adjustments with validation (`Caution > Danger`)
   - Moving-average low-pass filter toggle (window size 2–10 samples)
   - Measurement units toggle (**cm** / **inches**)
   - Complete Arduino pinout diagram, ultrasonic math derivation, and full Arduino C++ source code

---

## 📐 Scientific Principle & Distance Formula

The HC-SR04 sensor measures proximity using the **acoustic pulse-echo time-of-flight technique**:

$$\text{Distance (cm)} = \frac{\text{Echo Pulse Time in }\mu\text{s} \times 0.0343}{2}$$

### Why divide by 2?
1. The transmitter transducer (**T**) fires an 8-cycle 40 kHz ultrasonic burst.
2. The sound wave travels through air at the speed of sound ($343\text{ m/s} = 0.0343\text{ cm}/\mu\text{s}$ at 20°C).
3. The wave hits the worker or obstacle and bounces back to the receiver transducer (**R**).
4. The microcontroller measures the **round-trip travel time** ($t_{\text{total}} = t_{\text{to}} + t_{\text{return}}$).
5. Because the sound wave traveled twice the distance separating the sensor from the target ($2 \times d$), dividing by 2 yields the true one-way proximity distance.

### Classification Rules
| Zone | Distance Range | Action / Safety State |
| :--- | :--- | :--- |
| **SAFE** | $> 50\text{ cm}$ | Normal operation; clear safety perimeter |
| **CAUTION** | $20\text{ cm} - 50\text{ cm}$ | Warning buzzer chirp; operator approach warning |
| **DANGER** | $< 20\text{ cm}$ | Rapid danger alarm pulse, screen strobe, emergency stop armed |
| **FAULT** | Out of range / No echo | Sensor disconnect, echo timeout, or hardware short |

---

## 🔌 Hardware Pin Mapping (Arduino Uno R3)

| Component | Pin Name | Arduino Uno Pin | Mode | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **HC-SR04** | TRIG | **Pin 9** | `OUTPUT` | 10 µs trigger pulse |
| **HC-SR04** | ECHO | **Pin 8** | `INPUT` | Echo return duration (`pulseIn`) |
| **16x2 LCD** | RS | **Pin 12** | `OUTPUT` | Register select |
| **16x2 LCD** | E | **Pin 11** | `OUTPUT` | Enable strobe |
| **16x2 LCD** | D4, D5, D6, D7 | **Pins 5, 4, 3, 2** | `OUTPUT` | 4-bit parallel data bus |
| **Buzzer** | Positive (+) | **Pin 10** | `OUTPUT` | Frequency tone alarm |
| **LEDs** | Red / Amber / Green | **Pins 13, 7, 6** | `OUTPUT` | Status indicator lamps |
| **Power** | VCC / GND | **5V / GND** | `POWER` | 5V DC system logic rail |

---

## 🏛️ Phase 1 vs Phase 2 Architecture

The software is structured around a common `DistanceSource` interface:

```typescript
export interface DistanceReading {
  distanceCm: number;
  timestamp: number;
  isFault?: boolean;
  faultReason?: string;
  rawEchoMicroseconds?: number;
}

export interface DistanceSource {
  readonly id: string;
  readonly name: string;
  start(): void;
  stop(): void;
  isRunning(): boolean;
  onReading(callback: (reading: DistanceReading) => void): () => void;
}
```

- **Phase 1 (Current)**: `SimulatorSource` implements `DistanceSource` with 150 ms acoustic clocking, auto trajectories, noise jitter, and fault injection.
- **Phase 2 (Upcoming)**: `SerialSource` implements the identical `DistanceSource` interface using the browser's **Web Serial API** (`navigator.serial`) to stream real bytes directly from the Arduino Uno USB port.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm 10+

### Installation & Run

```bash
# 1. Clone or navigate to the project directory
cd "Worker Proximity App"

# 2. Install dependencies (if not already installed)
npm install

# 3. Start development server
npm run dev

# 4. Open http://localhost:3000 in your browser
```

To build for production:
```bash
npm run build
npm run start
```

---

## ⏱️ 60-Second Demo Script

Follow this script to present the project:

1. **Start the System & Activate Sound (00:00 - 00:10)**
   - Open `http://localhost:3000`.
   - Point out the **"SANDBOX MODE"** badge and disabled **"Connect Arduino (Phase 2)"** button.
   - Click the **"MUTED"** button in the header to activate the **Web Audio Synthesizer**.
   - Note the default **"Walking Worker"** mode: explain that it models a worker continuously walking back and forth near machinery.

2. **Observe the SAFE Zone (00:10 - 00:20)**
   - When distance is $> 50\text{ cm}$:
     - Status card glows green: *"NORMAL SAFE OPERATION"*.
     - Radial gauge needle settles in the green sector.
     - 16x2 LCD display reads `DIST: ~75 cm` / `STATUS: SAFE`.
     - Radar cone shows the obstacle dot beyond the 50 cm caution ring.

3. **Demonstrate CAUTION Zone via Manual Slider (00:20 - 00:30)**
   - In the Simulator Controls card, drag the slider to **35 cm** (or click the **"35 cm (CAUTION)"** preset button).
   - Show how the UI instantly adapts:
     - Card transitions to amber glow: *"APPROACH WARNING DETECTED"*.
     - A periodic warning chirp sounds.
     - 16x2 LCD updates to `STATUS: CAUTION`.
     - Radar obstacle blip moves between the 20 cm and 50 cm zone arcs.

4. **Trigger Hazard with "Sudden Obstacle" Mode (00:30 - 00:45)**
   - Click the **"Sudden Obstacle"** auto-mode button (or click the **"10 cm (DANGER)"** preset).
   - Observe critical safety feedback:
     - Red perimeter flashing border strobes around the entire screen.
     - The status card turns bright crimson: *"CRITICAL PROXIMITY HAZARD (< 20 cm)"*.
     - Web Audio synthesizer triggers an urgent rapid two-tone alarm ($960\text{ Hz} \rightarrow 1200\text{ Hz}$).
     - The **Danger Breaches** counter increments by 1.
     - 16x2 LCD flashes `STATUS: DANGER`.

5. **Test Sensor Fault Injection (00:45 - 00:52)**
   - Click the **"Inject Fault"** button.
   - Show how the system handles hardware faults:
     - Radar displays *"RADAR BLIND: SENSOR FAULT"*.
     - Status card flags *"SENSOR TELEMETRY FAULT (NO ECHO DETECTED)"*.
     - 16x2 LCD matches real microcontroller fail-safe text: `DIST: ERR NO ECHO` / `STATUS: FAULT`.
   - Click **"FAULT ACTIVE"** again to restore normal telemetry.

6. **Review Analytics & Export CSV (00:52 - 00:60)**
   - Scroll down to the **Live Telemetry Chart**: observe the continuous distance plot with the 20 cm and 50 cm reference lines.
   - Check the **Zone Exposure Bar**: examine the exact % of time spent in SAFE vs CAUTION vs DANGER.
   - Review the **Event Log**: highlight each timestamped transition (`SAFE ➔ CAUTION`, `CAUTION ➔ DANGER`).
   - Click **"Export CSV"** to download the complete audit trail.
   - Click **"Hardware Spec"** in the header to show the examiner the Arduino Uno pinout, wiring table, and physics formula.
