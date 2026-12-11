// KIKU Clip Headphones Buddy 3D-Printable Enclosure + Spring Clip Mount (OpenSCAD)
// Fits over-ear headphone headbands & desk edges (12-38mm clearance)

$fn = 48;
part = "both"; // "both", "body", or "cover"

tol = 0.35;
wall = 1.9;
outer_w = 35.0;
outer_h = 35.0;
outer_d = 16.5;
corner_r = 6.5;

oled_w = 24.5;
oled_h = 13.5;

module rbox(w, h, d, r) {
    hull() {
        for (sx = [-1, 1], sy = [-1, 1]) {
            translate([sx * (w/2 - r), sy * (h/2 - r), 0])
                cylinder(h = d, r = r);
        }
    }
}

module clip_body() {
    difference() {
        rbox(outer_w, outer_h, outer_d, corner_r);
        translate([0, 0, wall])
            rbox(outer_w - 2*wall, outer_h - 2*wall, outer_d, corner_r - 1.2);
        // Front OLED screen cutout
        translate([-oled_w/2, -oled_h/2 + 1.5, -0.5])
            cube([oled_w, oled_h, wall + 1.0]);
        // USB-C cutout
        translate([-5.0, -outer_h/2 - 1, outer_d - 9.0])
            cube([10.0, wall + 2, 4.5]);
    }
}

module clip_cover() {
    union() {
        rbox(outer_w, outer_h, 2.0, corner_r);
        translate([0, 0, 2.0])
            rbox(outer_w - 2*wall - tol, outer_h - 2*wall - tol, 2.4, corner_r - 1.4);
        // Rear spring-clip bracket slot (for M2 heat-set inserts + steel/PETG clip)
        translate([-10, -14, -4.5])
            cube([20, 28, 4.5]);
    }
}

if (part == "body") clip_body();
else if (part == "cover") clip_cover();
else {
    translate([-24, 0, 0]) clip_body();
    translate([24, 0, 0]) clip_cover();
}
