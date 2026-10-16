import sys
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.enum.shapes import MSO_SHAPE

def create_deck():
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6]

    # Colors
    BG_COLOR = RGBColor(11, 14, 20)        # Deep Charcoal / Dark Navy
    CARD_BG = RGBColor(20, 26, 38)         # Card background
    CARD_BORDER = RGBColor(40, 50, 70)     # Card border
    TEXT_WHITE = RGBColor(255, 255, 255)
    TEXT_MUTED = RGBColor(160, 170, 190)
    CYAN = RGBColor(6, 182, 212)           # Cyan highlight
    GREEN = RGBColor(16, 185, 129)         # Safe Green
    AMBER = RGBColor(245, 158, 11)         # Caution Amber
    RED = RGBColor(239, 68, 68)            # Danger Red

    def add_bg(slide):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = BG_COLOR
        bg.line.fill.background()
        return bg

    def add_header(slide, title_text, category="WORKER SAFETY PROXIMITY ALERT SYSTEM", slide_num=None):
        # Category / Tag
        cat_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.4), Inches(10), Inches(0.35))
        tf_cat = cat_box.text_frame
        tf_cat.word_wrap = True
        p_cat = tf_cat.paragraphs[0]
        p_cat.text = category.upper()
        p_cat.font.size = Pt(11)
        p_cat.font.bold = True
        p_cat.font.color.rgb = CYAN
        
        # Title
        title_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.7), Inches(10.5), Inches(0.6))
        tf = title_box.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = title_text
        p.font.size = Pt(24)
        p.font.bold = True
        p.font.color.rgb = TEXT_WHITE

        # Slide Number
        if slide_num:
            num_box = slide.shapes.add_textbox(Inches(11.5), Inches(0.4), Inches(1.0), Inches(0.4))
            p_num = num_box.text_frame.paragraphs[0]
            p_num.text = f"{slide_num:02d} / 12"
            p_num.alignment = PP_ALIGN.RIGHT
            p_num.font.size = Pt(11)
            p_num.font.color.rgb = TEXT_MUTED

    def add_card(slide, left, top, width, height, title="", border_color=CARD_BORDER):
        card = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, left, top, width, height)
        card.fill.solid()
        card.fill.fore_color.rgb = CARD_BG
        card.line.color.rgb = border_color
        card.line.width = Pt(1.5)
        
        if title:
            tb = slide.shapes.add_textbox(left + Inches(0.2), top + Inches(0.15), width - Inches(0.4), Inches(0.4))
            p = tb.text_frame.paragraphs[0]
            p.text = title.upper()
            p.font.size = Pt(13)
            p.font.bold = True
            p.font.color.rgb = CYAN
        return card

    # =========================================================================
    # SLIDE 1: TITLE SLIDE
    # =========================================================================
    s1 = prs.slides.add_slide(blank_layout)
    add_bg(s1)

    # Accent badge
    badge = s1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.3), Inches(3.2), Inches(0.4))
    badge.fill.solid()
    badge.fill.fore_color.rgb = RGBColor(12, 45, 60)
    badge.line.color.rgb = CYAN
    p_b = badge.text_frame.paragraphs[0]
    p_b.text = "● B.TECH MECHATRONICS PROJECT"
    p_b.font.size = Pt(11)
    p_b.font.bold = True
    p_b.font.color.rgb = CYAN

    # Main Title
    t_box = s1.shapes.add_textbox(Inches(0.8), Inches(1.9), Inches(11.5), Inches(2.2))
    tf1 = t_box.text_frame
    tf1.word_wrap = True
    p1 = tf1.paragraphs[0]
    p1.text = "Worker Safety Proximity\nAlert System"
    p1.font.size = Pt(44)
    p1.font.bold = True
    p1.font.color.rgb = TEXT_WHITE
    p1.space_after = Pt(14)

    p2 = tf1.add_paragraph()
    p2.text = "Ultrasonic Time-of-Flight Hazard Guarding, Embedded Firmware & Digital Twin Sandbox"
    p2.font.size = Pt(18)
    p2.font.color.rgb = CYAN

    # Overview Card on Title Slide
    c1 = add_card(s1, Inches(0.8), Inches(4.5), Inches(11.7), Inches(2.2), "SYSTEM SPECIFICATIONS & ARTIFACTS")
    tf_c1 = s1.shapes.add_textbox(Inches(1.0), Inches(5.1), Inches(11.3), Inches(1.4)).text_frame
    tf_c1.word_wrap = True
    
    p = tf_c1.paragraphs[0]
    p.text = "• Hardware Stack: Arduino Uno R3 (ATmega328P) + HC-SR04 Ultrasonic Transducer + 16x2 HD44780 LCD + Active Buzzer"
    p.font.size = Pt(13)
    p.font.color.rgb = TEXT_WHITE
    p.space_after = Pt(6)

    p = tf_c1.add_paragraph()
    p.text = "• Digital Twin Sandbox: Next.js 16 + React 19 + TypeScript + Recharts + Web Audio API Industrial Sound Synthesizer"
    p.font.size = Pt(13)
    p.font.color.rgb = TEXT_WHITE
    p.space_after = Pt(6)

    p = tf_c1.add_paragraph()
    p.text = "• Live Web Application: https://worker-safety-proximity-alert-syste.vercel.app  |  GitHub: vedant-B22/Worker-Safety-Proximity-Alert-System"
    p.font.size = Pt(13)
    p.font.color.rgb = GREEN

    # =========================================================================
    # SLIDE 2: PROBLEM STATEMENT
    # =========================================================================
    s2 = prs.slides.add_slide(blank_layout)
    add_bg(s2)
    add_header(s2, "Industrial Hazard Context & Problem Statement", "01. PROBLEM DEFINITION", 2)

    add_card(s2, Inches(0.8), Inches(1.5), Inches(5.6), Inches(5.3), "THE INDUSTRIAL REALITY")
    t1 = s2.shapes.add_textbox(Inches(1.0), Inches(2.1), Inches(5.2), Inches(4.5)).text_frame
    t1.word_wrap = True
    
    points1 = [
        ("High-Risk Machinery Zones", "Robotic work cells, conveyor nip-points, stamping presses, and automated CNC tooling constantly present crush and entanglement hazards."),
        ("Worker Distraction & Fatigue", "Operators conducting routine maintenance, workpiece realignment, or cleaning frequently enter danger perimeters without situational awareness."),
        ("Human Reaction Latency", "A distracted human takes 700 - 1500 ms to respond to unexpected moving mechanisms. High-speed industrial equipment travels meters in this duration.")
    ]
    for i, (hd, desc) in enumerate(points1):
        p = t1.paragraphs[0] if i == 0 else t1.add_paragraph()
        p.text = f"• {hd}"
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = RED
        p.space_after = Pt(2)
        
        pd = t1.add_paragraph()
        pd.text = f"  {desc}"
        pd.font.size = Pt(12)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(10)

    add_card(s2, Inches(6.8), Inches(1.5), Inches(5.7), Inches(5.3), "LIMITATIONS OF CONVENTIONAL SAFETY")
    t2 = s2.shapes.add_textbox(Inches(7.0), Inches(2.1), Inches(5.3), Inches(4.5)).text_frame
    t2.word_wrap = True

    points2 = [
        ("Expensive Safety Light Curtains", "Commercial optical safety curtains cost upwards of $1,500 - $3,000 per axis, rendering retrofitting small or educational machinery cost-prohibitive."),
        ("Binary All-or-Nothing Interlocks", "Standard tripwires and interlocks simply cut power abruptly without prior cautionary feedback, causing production stoppages and motor wear."),
        ("No Progressive Warning Envelopes", "Lack of intermediate caution zones prevents workers from correcting their trajectory before tripping emergency safety halts.")
    ]
    for i, (hd, desc) in enumerate(points2):
        p = t2.paragraphs[0] if i == 0 else t2.add_paragraph()
        p.text = f"• {hd}"
        p.font.size = Pt(14)
        p.font.bold = True
        p.font.color.rgb = AMBER
        p.space_after = Pt(2)
        
        pd = t2.add_paragraph()
        pd.text = f"  {desc}"
        pd.font.size = Pt(12)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(10)

    # =========================================================================
    # SLIDE 3: PROPOSED SOLUTION & PROJECT OBJECTIVES
    # =========================================================================
    s3 = prs.slides.add_slide(blank_layout)
    add_bg(s3)
    add_header(s3, "Proposed Solution: Multi-Zone Ultrasonic Guardian", "02. SYSTEM OBJECTIVES", 3)

    cards3 = [
        ("1. EMBEDDED CONTROLLER", "Microsecond acoustic pulse-echo time-of-flight measurements using Arduino Uno R3 and HC-SR04 ultrasonic sensor with continuous threshold classification.", CYAN),
        ("2. THREE-STAGE ALERTING", "Graduated tri-tier safety boundaries: SAFE (>50 cm), CAUTION (20-50 cm warning chirp), and DANGER (<20 cm emergency siren + flashing strobe).", GREEN),
        ("3. LOCAL 16x2 ANNUNCIATOR", "Instant on-machine visual telemetry on standard HD44780 parallel character LCD showing live distance in cm and current operating classification.", AMBER),
        ("4. DIGITAL TWIN SANDBOX", "Browser-based full hardware simulation matching acoustic cycle timing (150 ms) and noise jitter, enabling hardware-free testing and serial integration.", CYAN)
    ]
    for i, (title, desc, col) in enumerate(cards3):
        x = Inches(0.8 + (i % 2) * 6.0)
        y = Inches(1.5 + (i // 2) * 2.7)
        add_card(s3, x, y, Inches(5.7), Inches(2.4), title, col)
        tb = s3.shapes.add_textbox(x + Inches(0.25), y + Inches(0.65), Inches(5.2), Inches(1.5)).text_frame
        tb.word_wrap = True
        p = tb.paragraphs[0]
        p.text = desc
        p.font.size = Pt(13)
        p.font.color.rgb = TEXT_WHITE

    # =========================================================================
    # SLIDE 4: ULTRASONIC PRINCIPLE & ACOUSTIC PHYSICS
    # =========================================================================
    s4 = prs.slides.add_slide(blank_layout)
    add_bg(s4)
    add_header(s4, "Governing Physics & Ultrasonic Pulse-Echo Formula", "03. MATHEMATICAL FOUNDATION", 4)

    # Formula Box
    f_card = s4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(1.5), Inches(11.7), Inches(1.5))
    f_card.fill.solid()
    f_card.fill.fore_color.rgb = RGBColor(15, 30, 50)
    f_card.line.color.rgb = CYAN
    tf_f = f_card.text_frame
    p_f1 = tf_f.paragraphs[0]
    p_f1.text = "CORE TIME-OF-FLIGHT DISTANCE EQUATION"
    p_f1.font.size = Pt(11)
    p_f1.font.bold = True
    p_f1.font.color.rgb = CYAN
    p_f2 = tf_f.add_paragraph()
    p_f2.text = "Distance (cm) = (Echo Time in µs × 0.0343) / 2"
    p_f2.font.size = Pt(26)
    p_f2.font.bold = True
    p_f2.font.color.rgb = TEXT_WHITE

    # Explanations Card 1
    add_card(s4, Inches(0.8), Inches(3.2), Inches(5.6), Inches(3.8), "ACOUSTIC VELOCITY CONSTANT")
    tb_m1 = s4.shapes.add_textbox(Inches(1.0), Inches(3.8), Inches(5.2), Inches(3.0)).text_frame
    tb_m1.word_wrap = True
    m1_text = [
        ("Speed of Sound in Dry Air", "343 meters per second at standard laboratory ambient temperature (20°C / 68°F)."),
        ("Microsecond Unit Conversion", "343 m/s = 34,300 cm/s = 0.0343 cm/µs. Each microsecond represents 0.0343 cm of sound travel."),
        ("40 kHz Acoustic Burst", "The HC-SR04 transmitter transducer fires an 8-cycle 40 kHz ultrasound sonic burst, humanly inaudible and immune to optical noise.")
    ]
    for i, (hd, txt) in enumerate(m1_text):
        p = tb_m1.paragraphs[0] if i == 0 else tb_m1.add_paragraph()
        p.text = f"• {hd}:"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = CYAN
        pd = tb_m1.add_paragraph()
        pd.text = f"  {txt}"
        pd.font.size = Pt(11.5)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(6)

    # Explanations Card 2
    add_card(s4, Inches(6.8), Inches(3.2), Inches(5.7), Inches(3.8), "WHY DO WE DIVIDE BY 2?")
    tb_m2 = s4.shapes.add_textbox(Inches(7.0), Inches(3.8), Inches(5.3), Inches(3.0)).text_frame
    tb_m2.word_wrap = True
    m2_text = [
        ("Round-Trip Transit Effect", "The sound wave travels OUTWARD from transmitter transducer T to the obstacle, bounces off, and travels BACKWARD to receiver transducer R."),
        ("Double Distance Traversed", "The total acoustic transit path measured by Arduino pulseIn() is equal to 2 × d (forward leg + return leg)."),
        ("One-Way Obstacle Extraction", "To extract the actual linear clearance separating worker and hazard, the total round-trip acoustic flight duration must be halved (/ 2).")
    ]
    for i, (hd, txt) in enumerate(m2_text):
        p = tb_m2.paragraphs[0] if i == 0 else tb_m2.add_paragraph()
        p.text = f"• {hd}:"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = GREEN
        pd = tb_m2.add_paragraph()
        pd.text = f"  {txt}"
        pd.font.size = Pt(11.5)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(6)

    # =========================================================================
    # SLIDE 5: SAFETY ZONE CLASSIFICATION & PROTOCOLS
    # =========================================================================
    s5 = prs.slides.add_slide(blank_layout)
    add_bg(s5)
    add_header(s5, "Multi-Tier Proximity Zones & Industrial Safety Protocols", "04. HAZARD CLASSIFICATION", 5)

    zones = [
        ("SAFE ZONE", "> 50 cm", GREEN, [
            "Clearance: Full operator clearance envelope",
            "LCD Status: 'STATUS: SAFE'",
            "Auditory Output: Silent / Normal operation",
            "Machinery Action: Normal operating feed rate",
            "Visual Indicator: Steady Green LED (Pin 6)"
        ]),
        ("CAUTION ZONE", "20 cm - 50 cm", AMBER, [
            "Clearance: Operator approaching danger perimeter",
            "LCD Status: 'STATUS: CAUTION'",
            "Auditory Output: Periodic 540 Hz warning chirp",
            "Machinery Action: Slow drive / Operator alert",
            "Visual Indicator: Steady Amber LED (Pin 7)"
        ]),
        ("DANGER ZONE", "< 20 cm", RED, [
            "Clearance: Critical machinery boundary breach",
            "LCD Status: 'STATUS: DANGER'",
            "Auditory Output: High-tempo 960-1200 Hz siren",
            "Machinery Action: Emergency Stop (E-Stop) triggered",
            "Visual Indicator: Flashing Red LED + Strobe"
        ])
    ]

    for i, (z_title, z_range, z_col, items) in enumerate(zones):
        x = Inches(0.8 + i * 4.0)
        card = add_card(s5, x, Inches(1.5), Inches(3.7), Inches(5.3), z_title, z_col)
        
        # Range sub-badge
        rb = s5.shapes.add_textbox(x + Inches(0.2), Inches(2.0), Inches(3.3), Inches(0.4))
        p_rb = rb.text_frame.paragraphs[0]
        p_rb.text = f"THRESHOLD: {z_range}"
        p_rb.font.size = Pt(13)
        p_rb.font.bold = True
        p_rb.font.color.rgb = z_col

        tb = s5.shapes.add_textbox(x + Inches(0.2), Inches(2.5), Inches(3.3), Inches(4.0)).text_frame
        tb.word_wrap = True
        for j, itm in enumerate(items):
            p = tb.paragraphs[0] if j == 0 else tb.add_paragraph()
            p.text = f"• {itm}"
            p.font.size = Pt(12)
            p.font.color.rgb = TEXT_WHITE
            p.space_after = Pt(10)

    # =========================================================================
    # SLIDE 6: SYSTEM ARCHITECTURE & DATA PIPELINE
    # =========================================================================
    s6 = prs.slides.add_slide(blank_layout)
    add_bg(s6)
    add_header(s6, "End-to-End System Architecture & Data Flow", "05. SYSTEM DESIGN", 6)

    # 4 Architecture stages
    stages = [
        ("1. PHYSICAL SENSING", "HC-SR04 Transducer", "10 µs trigger pulse on Pin 9. Transmits 40 kHz burst. Pin 8 monitors echo pulse width in microseconds (pulseIn).", CYAN),
        ("2. EMBEDDED LOGIC", "Arduino Uno (ATmega328P)", "Converts microsecond echo to distance (cm). Evaluates threshold rules. Drives LCD, Piezo Buzzer & LEDs.", AMBER),
        ("3. HARDWARE OUTPUT", "16x2 LCD & Local Alarm", "HD44780 4-bit bus updates distance and status. Active buzzer emits audible tones based on safety zone.", GREEN),
        ("4. DIGITAL TWIN", "Next.js Web Sandbox", "Real-time radar cone, radial gauge, 60s telemetry chart, and audit log. Pre-architected for Web Serial USB bridge.", CYAN)
    ]

    for i, (title, sub, body, col) in enumerate(stages):
        x = Inches(0.8 + i * 3.0)
        add_card(s6, x, Inches(1.5), Inches(2.7), Inches(3.8), title, col)
        
        tb = s6.shapes.add_textbox(x + Inches(0.15), Inches(2.1), Inches(2.4), Inches(3.0)).text_frame
        tb.word_wrap = True
        p = tb.paragraphs[0]
        p.text = sub
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = col
        p.space_after = Pt(8)
        
        p2 = tb.add_paragraph()
        p2.text = body
        p2.font.size = Pt(11)
        p2.font.color.rgb = TEXT_MUTED

    # Bottom Pluggable Interface Architecture Box
    add_card(s6, Inches(0.8), Inches(5.5), Inches(11.7), Inches(1.5), "PLUGGABLE TELEMETRY INTERFACE: DistanceSource")
    tb_arch = s6.shapes.add_textbox(Inches(1.0), Inches(6.0), Inches(11.3), Inches(0.8)).text_frame
    tb_arch.word_wrap = True
    p_arch = tb_arch.paragraphs[0]
    p_arch.text = "interface DistanceSource { start(); stop(); onReading(cb: (r: DistanceReading) => void); }\n" \
                  "• Phase 1: SimulatorSource emits 150 ms acoustic clock with auto-trajectories and jitter.\n" \
                  "• Phase 2: SerialSource implements the identical interface using Web Serial API (navigator.serial) with zero UI changes."
    p_arch.font.size = Pt(11.5)
    p_arch.font.color.rgb = TEXT_WHITE

    # =========================================================================
    # SLIDE 7: HARDWARE IMPLEMENTATION & PIN MAPPING
    # =========================================================================
    s7 = prs.slides.add_slide(blank_layout)
    add_bg(s7)
    add_header(s7, "Embedded Hardware Wiring & Pin Mapping Spec", "06. HARDWARE SCHEMATIC", 7)

    # Pinout Table
    add_card(s7, Inches(0.8), Inches(1.5), Inches(7.5), Inches(5.3), "ARDUINO UNO R3 PIN ALLOCATION")
    
    table_shape = s7.shapes.add_table(8, 4, Inches(1.0), Inches(2.1), Inches(7.1), Inches(4.4))
    table = table_shape.table
    table.columns[0].width = Inches(1.8)
    table.columns[1].width = Inches(1.6)
    table.columns[2].width = Inches(1.4)
    table.columns[3].width = Inches(2.3)

    headers = ["Subsystem", "Pin Function", "Arduino Pin", "Signal Type"]
    data = [
        ["HC-SR04 Sensor", "TRIG (Trigger)", "Digital 9", "OUTPUT (10 µs pulse)"],
        ["HC-SR04 Sensor", "ECHO (Echo Return)", "Digital 8", "INPUT (pulse width)"],
        ["16x2 HD44780 LCD", "RS (Register Select)", "Digital 12", "OUTPUT (Control)"],
        ["16x2 HD44780 LCD", "E (Enable Strobe)", "Digital 11", "OUTPUT (Control)"],
        ["16x2 HD44780 LCD", "D4, D5, D6, D7", "Pins 5, 4, 3, 2", "OUTPUT (4-bit Bus)"],
        ["Piezo Buzzer", "Audio PWM Signal", "Digital 10", "OUTPUT (tone/noTone)"],
        ["Annunciator LEDs", "Red / Amber / Green", "Pins 13, 7, 6", "OUTPUT (Digital High)"]
    ]

    for col_idx, h in enumerate(headers):
        cell = table.cell(0, col_idx)
        cell.text = h
        cell.fill.solid()
        cell.fill.fore_color.rgb = RGBColor(30, 40, 60)
        p = cell.text_frame.paragraphs[0]
        p.font.size = Pt(11)
        p.font.bold = True
        p.font.color.rgb = CYAN

    for row_idx, row in enumerate(data):
        for col_idx, val in enumerate(row):
            cell = table.cell(row_idx + 1, col_idx)
            cell.text = val
            cell.fill.solid()
            cell.fill.fore_color.rgb = CARD_BG
            p = cell.text_frame.paragraphs[0]
            p.font.size = Pt(10.5)
            p.font.color.rgb = TEXT_WHITE if col_idx != 2 else AMBER

    # Hardware Specs Highlights
    add_card(s7, Inches(8.6), Inches(1.5), Inches(3.9), Inches(5.3), "ELECTRICAL SPECIFICATIONS")
    tb_hw = s7.shapes.add_textbox(Inches(8.8), Inches(2.1), Inches(3.5), Inches(4.5)).text_frame
    tb_hw.word_wrap = True
    hw_specs = [
        ("Operating Voltage", "5V DC regulated logic rail from Arduino onboard regulator."),
        ("Current Draw", "~15 mA static sensor draw, up to 45 mA during active buzzer alerting."),
        ("Measurement Cycle", "Recommended 60 - 150 ms ping delay to prevent acoustic multipath flutter."),
        ("Resolution", "0.3 cm ultrasonic spatial resolution with ±1 cm field repeatability.")
    ]
    for i, (hd, desc) in enumerate(hw_specs):
        p = tb_hw.paragraphs[0] if i == 0 else tb_hw.add_paragraph()
        p.text = f"• {hd}:"
        p.font.size = Pt(12)
        p.font.bold = True
        p.font.color.rgb = GREEN
        pd = tb_hw.add_paragraph()
        pd.text = f"  {desc}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(8)

    # =========================================================================
    # SLIDE 8: DIGITAL TWIN SANDBOX (SOFTWARE ARCHITECTURE)
    # =========================================================================
    s8 = prs.slides.add_slide(blank_layout)
    add_bg(s8)
    add_header(s8, "Digital Twin Control-Room Suite (Phase 1)", "07. SOFTWARE DASHBOARD", 8)

    soft_features = [
        ("RADIAL GAUGE INSTRUMENT", "240-degree curved SVG dial with color-coded safety arcs (Red: 0-20, Amber: 20-50, Green: 50-200+ cm), animated needle, and digital cm/inch readout.", CYAN),
        ("16x2 LCD SCREEN REPLICA", "Exact pixel representation of the physical HD44780 LCD with 5x8 dot matrix characters, PCB bezel, corner mounting screws, and Classic Green / Blue LED themes.", GREEN),
        ("15° TOP-DOWN RADAR CONE", "2D spatial radar screen with dual transducer cylinders, 15° beam cone boundaries, oscillating sweep beam, and real-time obstacle target blips with radar ripples.", AMBER),
        ("ROLLING TELEMETRY (RECHARTS)", "60-second scrolling real-time line chart featuring dynamic threshold reference lines, colored zone bands, and moving average smoothing visualization.", CYAN)
    ]

    for i, (title, desc, col) in enumerate(soft_features):
        x = Inches(0.8 + (i % 2) * 6.0)
        y = Inches(1.5 + (i // 2) * 2.7)
        add_card(s8, x, y, Inches(5.7), Inches(2.4), title, col)
        tb = s8.shapes.add_textbox(x + Inches(0.2), y + Inches(0.65), Inches(5.3), Inches(1.5)).text_frame
        tb.word_wrap = True
        p = tb.paragraphs[0]
        p.text = desc
        p.font.size = Pt(12.5)
        p.font.color.rgb = TEXT_WHITE

    # =========================================================================
    # SLIDE 9: SIMULATION TRAJECTORY MODES & FAULT INJECTION
    # =========================================================================
    s9 = prs.slides.add_slide(blank_layout)
    add_bg(s9)
    add_header(s9, "Virtual Sensor Simulator: Modes & Testing Suite", "08. SIMULATION CAPABILITIES", 9)

    add_card(s9, Inches(0.8), Inches(1.5), Inches(5.6), Inches(5.3), "5 AUTONOMOUS KINEMATIC TRAJECTORIES")
    tb_traj = s9.shapes.add_textbox(Inches(1.0), Inches(2.1), Inches(5.2), Inches(4.5)).text_frame
    tb_traj.word_wrap = True
    trajs = [
        ("Walking Worker", "Smooth sinusoidal motion traversing between 10 cm and 120 cm (cycles through Safe, Caution, and Danger automatically)."),
        ("Idle Patrol", "Brownian random walk drift between 5 cm and 200 cm with boundary reflection physics."),
        ("Approach Mode", "Steadily advances from 150 cm to 5 cm and holds to verify deceleration safety protocols."),
        ("Retreat Mode", "Steadily backs outward to 200 cm to simulate personnel departure."),
        ("Sudden Obstacle", "Instantaneous intrusion under 15 cm to evaluate emergency stop reaction time.")
    ]
    for i, (hd, txt) in enumerate(trajs):
        p = tb_traj.paragraphs[0] if i == 0 else tb_traj.add_paragraph()
        p.text = f"{i+1}. {hd}:"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = CYAN
        pd = tb_traj.add_paragraph()
        pd.text = f"   {txt}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(4)

    add_card(s9, Inches(6.8), Inches(1.5), Inches(5.7), Inches(5.3), "MANUAL SLIDER & FAULT TESTING")
    tb_sim2 = s9.shapes.add_textbox(Inches(7.0), Inches(2.1), Inches(5.3), Inches(4.5)).text_frame
    tb_sim2.word_wrap = True
    sim2_pts = [
        ("Direct Precision Slider", "High-precision slider control across full sensor range (2 cm to 400 cm) with 0.5 cm granularity and instant preset buttons (10, 35, 75, 160 cm)."),
        ("Sensor Fault Injection", "Simulates hardware disconnects, ultrasonic timeouts (>400 cm), and transducer shorts to verify fail-safe handling ('ERR: NO ECHO')."),
        ("Acoustic Noise Emulation", "Injects ±0.8 cm realistic ultrasonic acoustic jitter matching physical air turbulence and multipath reflections."),
        ("Moving-Average Low Pass Filter", "Configurable 2-10 sample smoothing window to filter out transient false alarms.")
    ]
    for i, (hd, txt) in enumerate(sim2_pts):
        p = tb_sim2.paragraphs[0] if i == 0 else tb_sim2.add_paragraph()
        p.text = f"• {hd}:"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = AMBER
        pd = tb_sim2.add_paragraph()
        pd.text = f"   {txt}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(6)

    # =========================================================================
    # SLIDE 10: FEASIBILITY ANALYSIS (TECHNICAL, ECONOMIC, OPERATIONAL)
    # =========================================================================
    s10 = prs.slides.add_slide(blank_layout)
    add_bg(s10)
    add_header(s10, "Comprehensive Project Feasibility Analysis", "09. FEASIBILITY EVALUATION", 10)

    f_items = [
        ("TECHNICAL FEASIBILITY", [
            ("Maturity", "40 kHz piezoelectric ultrasonic transducers have proven industrial reliability in non-contact distance sensing."),
            ("Microcontroller Execution", "ATmega328P easily handles 16 MHz clocking, timer interrupts, and 150 ms ping cycles with < 1% CPU utilization."),
            ("Acoustic Concurrency", "Zero interference with factory electromagnetic noise or ambient fluorescent lighting.")
        ], CYAN),
        ("ECONOMIC FEASIBILITY", [
            ("Bill of Materials (BOM)", "Complete hardware BOM under $20 (₹1,500 INR): Arduino Uno ($8), HC-SR04 ($2), LCD1602 ($3), Buzzer & Passives ($2)."),
            ("Commercial Comparison", "Industrial safety laser scanners cost $2,000 - $5,000. This unit delivers ~95% cost reduction for small machinery."),
            ("Zero Licensing Costs", "Client dashboard runs in modern browsers with open-source Next.js stack.")
        ], GREEN),
        ("OPERATIONAL FEASIBILITY", [
            ("Non-Intrusive Retrofit", "Mounts directly onto existing machinery chassis via two M3 bolts without structural modifications."),
            ("Zero Operator Training", "Intuitive color-coded status lamps and distinct auditory alarms provide subconscious hazard comprehension."),
            ("Plug & Play Maintenance", "Standard pinouts allow modular sensor replacement in under 2 minutes.")
        ], AMBER)
    ]

    for i, (title, items, col) in enumerate(f_items):
        x = Inches(0.8 + i * 4.0)
        add_card(s10, x, Inches(1.5), Inches(3.7), Inches(5.3), title, col)
        tb = s10.shapes.add_textbox(x + Inches(0.2), Inches(2.2), Inches(3.3), Inches(4.3)).text_frame
        tb.word_wrap = True
        for j, (hd, desc) in enumerate(items):
            p = tb.paragraphs[0] if j == 0 else tb.add_paragraph()
            p.text = f"• {hd}:"
            p.font.size = Pt(12.5)
            p.font.bold = True
            p.font.color.rgb = col
            pd = tb.add_paragraph()
            pd.text = f"  {desc}"
            pd.font.size = Pt(11)
            pd.font.color.rgb = TEXT_WHITE
            pd.space_after = Pt(8)

    # =========================================================================
    # SLIDE 11: EXPERIMENTAL RESULTS & PERFORMANCE BENCHMARKS
    # =========================================================================
    s11 = prs.slides.add_slide(blank_layout)
    add_bg(s11)
    add_header(s11, "Experimental Results & Performance Benchmarks", "10. VERIFICATION & METRICS", 11)

    metrics = [
        ("SENSING RANGE", "2 - 400 cm", "Operating envelope with 0.3 cm resolution"),
        ("CONE APERTURE", "15° FOV", "Focused directional beam minimizing false trips"),
        ("CYCLE LATENCY", "< 150 ms", "Ping-to-alarm latency well below human reflex delay"),
        ("ALARM TEMPO", "1200 Hz", "High-urgency dual-tone siren on critical breach (<20cm)")
    ]

    for i, (label, val, desc) in enumerate(metrics):
        x = Inches(0.8 + i * 3.0)
        card = add_card(s11, x, Inches(1.5), Inches(2.7), Inches(2.2), "", CYAN)
        tb = s11.shapes.add_textbox(x + Inches(0.15), Inches(1.65), Inches(2.4), Inches(1.9)).text_frame
        tb.word_wrap = True
        p1 = tb.paragraphs[0]
        p1.text = label
        p1.font.size = Pt(11)
        p1.font.bold = True
        p1.font.color.rgb = TEXT_MUTED
        
        p2 = tb.add_paragraph()
        p2.text = val
        p2.font.size = Pt(24)
        p2.font.bold = True
        p2.font.color.rgb = CYAN
        
        p3 = tb.add_paragraph()
        p3.text = desc
        p3.font.size = Pt(10)
        p3.font.color.rgb = TEXT_WHITE

    # Audit Trail and Compliance Card
    add_card(s11, Inches(0.8), Inches(4.0), Inches(11.7), Inches(2.8), "COMPLIANCE & HAZARD EVENT AUDIT TRAIL")
    tb_log = s11.shapes.add_textbox(Inches(1.0), Inches(4.6), Inches(11.3), Inches(2.0)).text_frame
    tb_log.word_wrap = True
    
    log_pts = [
        ("Automated Transition Logging", "Every zone change (e.g., SAFE -> CAUTION, CAUTION -> DANGER) is logged with millisecond timestamps into local browser storage."),
        ("Hazard Breach Counter", "Continuously tracks cumulative safety perimeter violations, enabling plant safety managers to identify high-risk work procedures."),
        ("One-Click CSV Export", "Allows instantaneous export of complete session logs for occupational health and safety (OH&S) compliance reporting."),
        ("Cumulative Zone Exposure", "Live analytics engine tracks the exact percentage of operational time spent across Safe, Caution, Danger, and Fault states.")
    ]
    for i, (hd, txt) in enumerate(log_pts):
        p = tb_log.paragraphs[0] if i == 0 else tb_log.add_paragraph()
        p.text = f"• {hd}: {txt}"
        p.font.size = Pt(12)
        p.font.color.rgb = TEXT_WHITE
        p.space_after = Pt(4)

    # =========================================================================
    # SLIDE 12: FUTURE ROADMAP & CONCLUSION
    # =========================================================================
    s12 = prs.slides.add_slide(blank_layout)
    add_bg(s12)
    add_header(s12, "Phase 2 Hardware Integration & Conclusion", "11. ROADMAP & CONCLUSION", 12)

    add_card(s12, Inches(0.8), Inches(1.5), Inches(5.6), Inches(5.3), "PHASE 2 ROADMAP & EXTENSIONS")
    tb_f = s12.shapes.add_textbox(Inches(1.0), Inches(2.1), Inches(5.2), Inches(4.5)).text_frame
    tb_f.word_wrap = True
    f_pts = [
        ("Web Serial USB Connection", "Direct browser connection to physical Arduino Uno via Web Serial API (navigator.serial) using the pre-built SerialSource interface."),
        ("Direct Machine E-Stop Interlock", "Interfacing a 5V relay module with the Arduino to physically trip the machine's contactor circuit upon DANGER violation."),
        ("Multi-Sensor Ultrasonic Array", "Deploying 4 HC-SR04 sensors in a circular array to achieve 360° perimeter monitoring for automated guided vehicles (AGVs)."),
        ("IoT Cloud Telemetry", "Publishing telemetry via MQTT / ESP32 to central plant SCADA systems for predictive maintenance.")
    ]
    for i, (hd, txt) in enumerate(f_pts):
        p = tb_f.paragraphs[0] if i == 0 else tb_f.add_paragraph()
        p.text = f"• {hd}"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = CYAN
        pd = tb_f.add_paragraph()
        pd.text = f"  {txt}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = TEXT_MUTED
        pd.space_after = Pt(6)

    add_card(s12, Inches(6.8), Inches(1.5), Inches(5.7), Inches(5.3), "PROJECT SUMMARY & CONCLUSION")
    tb_c = s12.shapes.add_textbox(Inches(7.0), Inches(2.1), Inches(5.3), Inches(4.5)).text_frame
    tb_c.word_wrap = True
    c_pts = [
        ("Bridging Mechatronics & Software", "Successfully integrated ultrasonic physical sensing, embedded C++ control, and modern Next.js digital twin telemetry into an end-to-end safety platform."),
        ("High-Fidelity Virtual Sandbox", "Engineered a zero-dependency web sandbox running authentic 150 ms acoustic clock cycles, noise jitter, and LCD replicas before touching physical hardware."),
        ("Scalable & Low Cost", "Proves that critical industrial safety guard systems can be implemented affordably (<$20 BOM) without compromising responsiveness or reliability."),
        ("Demo-Ready & Deployed", "Live globally at https://worker-safety-proximity-alert-syste.vercel.app with complete code on GitHub.")
    ]
    for i, (hd, txt) in enumerate(c_pts):
        p = tb_c.paragraphs[0] if i == 0 else tb_c.add_paragraph()
        p.text = f"✔ {hd}:"
        p.font.size = Pt(13)
        p.font.bold = True
        p.font.color.rgb = GREEN
        pd = tb_c.add_paragraph()
        pd.text = f"  {txt}"
        pd.font.size = Pt(11)
        pd.font.color.rgb = TEXT_WHITE
        pd.space_after = Pt(6)

    prs.save("Worker_Safety_Proximity_Alert_System.pptx")
    print("SUCCESS: 12-slide presentation saved as Worker_Safety_Proximity_Alert_System.pptx")

if __name__ == "__main__":
    create_deck()
