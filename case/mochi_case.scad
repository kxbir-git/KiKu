// KIKU Mochi Keychain 3D-Printable Enclosure (OpenSCAD)
// Soft rounded pebble shell for ESP32-C3 SuperMini + 0.96" SSD1306 OLED + 300mAh LiPo

$fn = 64;
part = "both"; // "both", "body", or "cover"

tol = 0.35;
wall = 2.0;
outer_w = 38.0;
outer_h = 38.0;
outer_d = 18.5;
corner_r = 12.0;

oled_w = 24.5;
oled_h = 13.5;

module rounded_pebble(w, h, d, r) {
    hull() {
        for (sx = [-1, 1], sy = [-1, 1]) {
            translate([sx * (w/2 - r), sy * (h/2 - r), 0])
                cylinder(h = d, r = r);
        }
    }
}

module mochi_body() {
    difference() {
        union() {
            rounded_pebble(outer_w, outer_h, outer_d, corner_r);
            // Keychain split-ring loop
            translate([0, outer_h/2 + 3.5, outer_d/2 - 2.2])
                cylinder(h = 4.4, r = 5.0);
        }
        // Inner cavity
        translate([0, 0, wall])
            rounded_pebble(outer_w - 2*wall, outer_h - 2*wall, outer_d, corner_r - 1.5);
        // Front 0.96" OLED window
        translate([-oled_w/2, -oled_h/2 + 2.0, -0.5])
            cube([oled_w, oled_h, wall + 1.0]);
        // Loop hole
        translate([0, outer_h/2 + 3.5, -1])
            cylinder(h = outer_d + 2, r = 2.6);
        // USB-C cutout at bottom
        translate([-5.0, -outer_h/2 - 1, outer_d - 9.0])
            cube([10.0, wall + 2, 4.5]);
        // Speaker / buzzer dots
        for (dx = [-4, 0, 4]) {
            translate([dx, -10.5, -0.5])
                cylinder(h = wall + 1, r = 0.9);
        }
    }
}

module mochi_cover() {
    union() {
        rounded_pebble(outer_w, outer_h, 2.0, corner_r);
        translate([0, 0, 2.0])
            rounded_pebble(outer_w - 2*wall - tol, outer_h - 2*wall - tol, 2.4, corner_r - 1.7);
    }
}

if (part == "body") mochi_body();
else if (part == "cover") mochi_cover();
else {
    translate([-24, 0, 0]) mochi_body();
    translate([24, 0, 0]) mochi_cover();
}
