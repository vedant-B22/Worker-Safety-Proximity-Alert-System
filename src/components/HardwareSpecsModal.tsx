'use client';

import React, { useState } from 'react';
import { X, Cpu, ArrowRight, BookOpen } from 'lucide-react';

interface HardwareSpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HardwareSpecsModal: React.FC<HardwareSpecsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'wiring' | 'math' | 'flow' | 'code'>('wiring');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800 bg-zinc-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-mono font-bold text-white uppercase">
                Hardware Architecture &amp; Pinout Spec
              </h3>
              <p className="text-xs text-zinc-400">
                B.Tech Mechatronics Embedded System: Arduino Uno + HC-SR04 + 16x2 LCD
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-zinc-800 bg-zinc-950 px-5 gap-1">
          <button
            onClick={() => setActiveTab('wiring')}
            className={`py-2.5 px-3 text-xs font-mono font-semibold border-b-2 transition-colors ${
              activeTab === 'wiring'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Pin Mapping Table
          </button>
          <button
            onClick={() => setActiveTab('math')}
            className={`py-2.5 px-3 text-xs font-mono font-semibold border-b-2 transition-colors ${
              activeTab === 'math'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Ultrasonic Math
          </button>
          <button
            onClick={() => setActiveTab('flow')}
            className={`py-2.5 px-3 text-xs font-mono font-semibold border-b-2 transition-colors ${
              activeTab === 'flow'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Signal Flow
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`py-2.5 px-3 text-xs font-mono font-semibold border-b-2 transition-colors ${
              activeTab === 'code'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Arduino C++ Code
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs font-mono">
          {/* TAB 1: PIN MAP */}
          {activeTab === 'wiring' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300 font-bold uppercase text-[11px]">
                  Arduino Uno R3 Microcontroller Pinout:
                </span>
                <span className="text-zinc-500 text-[10px]">Standard ATmega328P</span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-zinc-800">
                <table className="w-full text-left">
                  <thead className="bg-zinc-900 text-zinc-400 text-[10px] uppercase border-b border-zinc-800">
                    <tr>
                      <th className="py-2.5 px-3">Component</th>
                      <th className="py-2.5 px-3">Pin Name</th>
                      <th className="py-2.5 px-3">Arduino Pin</th>
                      <th className="py-2.5 px-3">Direction / Type</th>
                      <th className="py-2.5 px-3">Function / Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/80 bg-zinc-950/60">
                    <tr>
                      <td className="py-2 px-3 text-cyan-300 font-bold">HC-SR04</td>
                      <td className="py-2 px-3 text-white">TRIG</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pin 9</td>
                      <td className="py-2 px-3 text-emerald-400">OUTPUT</td>
                      <td className="py-2 px-3 text-zinc-400">Sends 10 µs high ultrasonic trigger pulse</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-cyan-300 font-bold">HC-SR04</td>
                      <td className="py-2 px-3 text-white">ECHO</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pin 8</td>
                      <td className="py-2 px-3 text-blue-400">INPUT</td>
                      <td className="py-2 px-3 text-zinc-400">Receives return pulse width (pulseIn)</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-purple-300 font-bold">16x2 LCD</td>
                      <td className="py-2 px-3 text-white">RS (Register Select)</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pin 12</td>
                      <td className="py-2 px-3 text-emerald-400">OUTPUT</td>
                      <td className="py-2 px-3 text-zinc-400">Command / Data register toggle</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-purple-300 font-bold">16x2 LCD</td>
                      <td className="py-2 px-3 text-white">E (Enable)</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pin 11</td>
                      <td className="py-2 px-3 text-emerald-400">OUTPUT</td>
                      <td className="py-2 px-3 text-zinc-400">Latches data to LCD registers</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-purple-300 font-bold">16x2 LCD</td>
                      <td className="py-2 px-3 text-white">D4, D5, D6, D7</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pins 5, 4, 3, 2</td>
                      <td className="py-2 px-3 text-emerald-400">OUTPUT</td>
                      <td className="py-2 px-3 text-zinc-400">4-bit parallel nibble data bus</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-yellow-300 font-bold">Audio Buzzer</td>
                      <td className="py-2 px-3 text-white">Positive (+)</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pin 10</td>
                      <td className="py-2 px-3 text-emerald-400">PWM / OUTPUT</td>
                      <td className="py-2 px-3 text-zinc-400">Active buzzer tone for proximity alarm</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-red-400 font-bold">Status LEDs</td>
                      <td className="py-2 px-3 text-white">Red / Amber / Green</td>
                      <td className="py-2 px-3 text-amber-400 font-bold">Pins 13, 7, 6</td>
                      <td className="py-2 px-3 text-emerald-400">OUTPUT</td>
                      <td className="py-2 px-3 text-zinc-400">Visual zone annunciator lamps</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-zinc-400 font-bold">Power Rail</td>
                      <td className="py-2 px-3 text-white">VCC / GND</td>
                      <td className="py-2 px-3 text-white font-bold">5V / GND</td>
                      <td className="py-2 px-3 text-zinc-400">POWER</td>
                      <td className="py-2 px-3 text-zinc-400">Sensor &amp; LCD operating logic rail</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: ULTRASONIC MATH */}
          {activeTab === 'math' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/40 text-cyan-200">
                <span className="text-[10px] uppercase text-cyan-400 tracking-wider font-bold block mb-1">
                  Core Distance Governing Formula:
                </span>
                <div className="text-base sm:text-lg font-bold text-white bg-black/60 p-3 rounded-lg border border-cyan-500/30 text-center font-mono my-2">
                  Distance (cm) = (Echo Time in µs × 0.0343) / 2
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3 text-zinc-300">
                <h4 className="text-xs font-bold uppercase text-white flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  Why do we divide by 2?
                </h4>
                <p className="text-zinc-400 leading-relaxed">
                  The HC-SR04 ultrasonic transducer operates via an acoustic pulse-echo time-of-flight technique:
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-zinc-300 pl-1">
                  <li>
                    The transmitter transducer (labeled <strong>T</strong>) produces an 8-cycle 40 kHz ultrasound burst.
                  </li>
                  <li>
                    The sonic wave propagates forward through the air at the speed of sound (<span className="text-emerald-400">343 m/s = 0.0343 cm/µs</span> at 20°C).
                  </li>
                  <li>
                    The acoustic wave strikes the worker or obstacle and reflects backwards towards the receiver transducer (labeled <strong>R</strong>).
                  </li>
                  <li>
                    <strong>The round-trip effect:</strong> The echo time measured by the Arduino&apos;s <code className="text-amber-300 bg-zinc-800 px-1 py-0.5 rounded">pulseIn()</code> represents the <em>total time to travel TO the obstacle and RETURN</em>.
                  </li>
                  <li>
                    Therefore, the sound pulse has traveled exactly <strong>double (2×)</strong> the distance between the sensor and worker. We divide by 2 to obtain the one-way distance.
                  </li>
                </ol>
              </div>

              <div className="p-3 rounded-xl bg-zinc-900/40 border border-zinc-800 grid grid-cols-2 gap-3 text-center">
                <div>
                  <span className="text-[10px] text-zinc-500 block uppercase">Operating Range</span>
                  <span className="text-sm font-bold text-zinc-200">2 cm to 400 cm</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block uppercase">Cone Angle</span>
                  <span className="text-sm font-bold text-zinc-200">15° Effective Cone</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SIGNAL FLOW */}
          {activeTab === 'flow' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-4">
                <span className="text-xs font-bold uppercase text-zinc-200 block">
                  Mechatronics Proximity Signal &amp; Telemetry Pipeline
                </span>

                <div className="flex flex-col gap-3">
                  {/* Step 1 */}
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      1
                    </div>
                    <div>
                      <div className="font-bold text-white">Obstacle / Worker Intrusion</div>
                      <div className="text-[11px] text-zinc-400">
                        Personnel enters the physical machinery proximity safety boundary.
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center text-zinc-600">
                    <ArrowRight className="w-4 h-4 rotate-90" />
                  </div>

                  {/* Step 2 */}
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      2
                    </div>
                    <div>
                      <div className="font-bold text-white">HC-SR04 Ultrasonic Sensor</div>
                      <div className="text-[11px] text-zinc-400">
                        Pin 9 triggers 10 µs pulse. Sonic burst bounces back; Pin 8 measures roundtrip echo duration in microseconds.
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center text-zinc-600">
                    <ArrowRight className="w-4 h-4 rotate-90" />
                  </div>

                  {/* Step 3 */}
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      3
                    </div>
                    <div>
                      <div className="font-bold text-white">Arduino Uno Classifier Logic</div>
                      <div className="text-[11px] text-zinc-400">
                        Calculates distance = (echo * 0.0343) / 2. Classifies into SAFE (&gt;50 cm), CAUTION (20-50 cm), or DANGER (&lt;20 cm).
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center text-zinc-600">
                    <ArrowRight className="w-4 h-4 rotate-90" />
                  </div>

                  {/* Step 4 */}
                  <div className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs flex-shrink-0">
                      4
                    </div>
                    <div>
                      <div className="font-bold text-white">Dual Output: LCD + Buzzer + Serial Stream</div>
                      <div className="text-[11px] text-zinc-400">
                        Line 1 shows DIST, Line 2 shows STATUS. Buzzer triggers alarm frequency. Serial port streams telemetry to this dashboard (Phase 2).
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ARDUINO CODE */}
          {activeTab === 'code' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-zinc-400 text-[11px]">
                <span>WorkerProximitySystem.ino</span>
                <span className="text-emerald-400">Arduino Uno C++</span>
              </div>
              <pre className="p-4 rounded-xl bg-black border border-zinc-800 text-[11px] text-emerald-300 font-mono overflow-x-auto leading-relaxed select-all">
{`#include <LiquidCrystal.h>

// Pin Definitions
const int TRIG_PIN = 9;
const int ECHO_PIN = 8;
const int BUZZER_PIN = 10;
const int LED_DANGER = 13;
const int LED_CAUTION = 7;
const int LED_SAFE = 6;

// LCD RS, E, D4, D5, D6, D7
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

void setup() {
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(LED_DANGER, OUTPUT);
  pinMode(LED_CAUTION, OUTPUT);
  pinMode(LED_SAFE, OUTPUT);

  lcd.begin(16, 2);
  Serial.begin(9600); // For Phase 2 WebSerial stream
  lcd.print("PROXIMITY READY");
  delay(1000);
}

void loop() {
  // Emit 10 microsecond ultrasonic pulse
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout
  float distance = (duration * 0.0343) / 2.0;

  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print("DIST: ");
  lcd.print(distance, 1);
  lcd.print(" cm");

  lcd.setCursor(0, 1);
  if (duration == 0 || distance > 400 || distance < 2) {
    lcd.print("STATUS: FAULT   ");
  } else if (distance < 20.0) {
    lcd.print("STATUS: DANGER  ");
    tone(BUZZER_PIN, 1200, 150); // Rapid warning beep
  } else if (distance <= 50.0) {
    lcd.print("STATUS: CAUTION ");
    noTone(BUZZER_PIN);
  } else {
    lcd.print("STATUS: SAFE    ");
    noTone(BUZZER_PIN);
  }

  // Serial output for Phase 2 companion web app
  Serial.print("DIST:");
  Serial.println(distance, 1);

  delay(150); // 150 ms sample interval
}`}
              </pre>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end p-4 bg-zinc-900/80 border-t border-zinc-800">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-zinc-800 hover:bg-zinc-700 text-white transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
