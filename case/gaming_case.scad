// KIKU Gaming Keychain 3D-Printable Handheld Enclosure (OpenSCAD)
// Includes front D-pad + A/B tactile button cutouts (6x6mm switches wired to GPIO2/3/5/10)

$fn = 48;
part = "both"; // "both", "body", or "cover"

tol = 0.35;
wall = 1.9;
outer_w = 36.0;
outer_h = 46.0;
outer_d = 17.5;
corner_r = 5.0;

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

module gaming_body() {
    difference() {
        union() {
            rbox(outer_w, outer_h, outer_d, corner_r);
            translate([0, outer_h/2 + 3.5, outer_d/2 - 2.2])
                cylinder(h = 4.4, r = 5.0);
        }
        // Inner cavity
        translate([0, 0, wall])
            rbox(outer_w - 2*wall, outer_h - 2*wall, outer_d, corner_r - 1.2);
        // OLED window (upper half)
        translate([-oled_w/2, 2.5, -0.5])
            cube([oled_w, oled_h, wall + 1.0]);
        // D-pad cutout (bottom-left)
        translate([-9.5, -10.0, -0.5]) {
            cube([11.0, 3.6, wall + 1.0], center = true);
            cube([3.6, 11.0, wall + 1.0], center = true);
        }
        // A/B tactile button cutouts (bottom-right)
        translate([6.5, -11.5, -0.5]) cylinder(h = wall + 1, r = 2.6);
        translate([11.5, -7.5, -0.5]) cylinder(h = wall + 1, r = 2.6);
        // Loop hole
        translate([0, outer_h/2 + 3.5, -1])
            cylinder(h = outer_d + 2, r = 2.6);
        // USB-C cutout
        translate([-5.0, -outer_h/2 - 1, outer_d - 9.0])
            cube([10.0, wall + 2, 4.5]);
    }
}

module gaming_cover() {
    union() {
        rbox(outer_w, outer_h, 2.0, corner_r);
        translate([0, 0, 2.0])
            rbox(outer_w - 2*wall - tol, outer_h - 2*wall - tol, 2.4, corner_r - 1.4);
    }
}

if (part == "body") gaming_body();
else if (part == "cover") gaming_cover();
else {
    translate([-24, 0, 0]) gaming_body();
    translate([24, 0, 0]) gaming_cover();
}
