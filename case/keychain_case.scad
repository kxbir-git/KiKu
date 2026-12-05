// SmartKeychain 3D-Printable Snap-Fit Case (OpenSCAD)
// Components:
//   - 0.96" I2C OLED (27mm x 27mm PCB)
//   - ESP32-C3 SuperMini (22mm x 18mm)
//   - 300mAh LiPo Battery (30mm x 20mm x 5mm)

$fn = 48;

// Select which part to render: "both", "body", or "cover"
part = "both";

// --- Tolerances & Wall Thickness ---
tol = 0.35;
wall = 1.8;
corner_r = 3.0;

// --- Component Dimensions (mm) ---
oled_pcb_w = 27.0 + tol;
oled_pcb_h = 27.0 + tol;
oled_screen_w = 24.0;
oled_screen_h = 13.0;
oled_screen_y_offset = 1.5; // slight upward offset on 27x27 PCB

esp_w = 18.0 + tol;
esp_h = 22.0 + tol;

lipo_w = 20.0 + tol;
lipo_h = 30.0 + tol;
lipo_d = 5.0 + tol;

// --- Inner Cavity ---
inner_w = max(oled_pcb_w, lipo_w, esp_w) + 2.0; // ~29.35mm
inner_h = max(oled_pcb_h, lipo_h) + 2.0;        // ~32.35mm
inner_d = 14.5; // Stacked: OLED (~4mm) + ESP32-C3 (~4.5mm) + LiPo (5mm) + wires

outer_w = inner_w + 2 * wall;
outer_h = inner_h + 2 * wall;
outer_d = inner_d + wall; // Front wall; back is closed by snap-fit cover

// --- Keychain Loop ---
loop_outer_r = 5.0;
loop_inner_r = 2.6;
loop_thick = 4.5;

// --- Snap-Fit Parameters ---
cover_thick = 1.8;
lip_h = 2.5;
lip_tol = 0.2;
nub_r = 0.55;

module rounded_rect(w, h, d, r) {
    hull() {
        for (sx = [-1, 1], sy = [-1, 1]) {
            translate([sx * (w / 2 - r), sy * (h / 2 - r), 0])
                cylinder(h = d, r = r);
        }
    }
}

module case_body() {
    difference() {
        union() {
            // Main enclosure shell
            rounded_rect(outer_w, outer_h, outer_d, corner_r);

            // Top carabiner / keychain ring loop
            translate([0, outer_h / 2 + loop_outer_r - 1.5, (outer_d - loop_thick) / 2])
                cylinder(h = loop_thick, r = loop_outer_r);
        }

        // Hollow inner cavity (open at the back, z = wall .. outer_d)
        translate([0, 0, wall])
            rounded_rect(inner_w, inner_h, outer_d, corner_r - 1.0);

        // Front rectangular cutout for 0.96" OLED active area
        translate([-oled_screen_w / 2, -oled_screen_h / 2 + oled_screen_y_offset, -0.5])
            cube([oled_screen_w, oled_screen_h, wall + 1.0]);

        // Slight bevel/recess inside front wall for OLED PCB seating
        translate([-oled_pcb_w / 2, -oled_pcb_h / 2, wall - 0.6])
            cube([oled_pcb_w, oled_pcb_h, 0.8]);

        // Bottom USB-C charging port cutout (10mm x 4.5mm rounded slot)
        translate([0, -outer_h / 2 + wall / 2, wall + 4.8])
            rotate([90, 0, 0])
                hull() {
                    translate([-3.0, 0, -2]) cylinder(h = wall + 4, r = 2.25);
                    translate([3.0, 0, -2]) cylinder(h = wall + 4, r = 2.25);
                }

        // Keychain loop hole
        translate([0, outer_h / 2 + loop_outer_r - 1.5, -1])
            cylinder(h = outer_d + 2, r = loop_inner_r);

        // Snap-fit detent grooves on left & right inner walls
        for (sx = [-1, 1]) {
            translate([sx * (inner_w / 2), 0, outer_d - 1.6])
                cube([0.9, 10.0, 1.0], center = true);
        }
    }
}

module snap_cover() {
    // Back plate
    rounded_rect(outer_w, outer_h, cover_thick, corner_r);

    // Inner friction-fit lip
    translate([0, 0, cover_thick])
        difference() {
            rounded_rect(inner_w - lip_tol * 2, inner_h - lip_tol * 2, lip_h, corner_r - 1.0);
            translate([0, 0, -0.5])
                rounded_rect(inner_w - lip_tol * 2 - 2.4, inner_h - lip_tol * 2 - 2.4, lip_h + 1.0, corner_r - 1.5);
        }

    // Snap-fit nubs on left & right sides
    for (sx = [-1, 1]) {
        translate([sx * (inner_w / 2 - lip_tol), 0, cover_thick + 1.6])
            cube([0.8, 9.4, 0.9], center = true);
    }
}

// --- Render Selection ---
if (part == "body") {
    case_body();
} else if (part == "cover") {
    snap_cover();
} else {
    case_body();
    translate([outer_w + 8, 0, 0])
        snap_cover();
}
