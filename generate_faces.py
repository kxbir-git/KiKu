"""
Pixel Art Face Generator for SSD1306 OLED (16x16 MONO_HLSB)
Generates MicroPython-ready bytearray([...]) frames for framebuf.FrameBuffer.
"""

FACES = {
    # 1. Normal open eyes + straight mouth
    "FACE_NORMAL": [
        "................",
        "................",
        "...###....###...",
        "..#####..#####..",
        "..#####..#####..",
        "..#####..#####..",
        "...###....###...",
        "................",
        "................",
        "................",
        "....########....",
        "....########....",
        "................",
        "................",
        "................",
        "................",
    ],
    # 2. Blinking eyes (closed) + straight mouth
    "FACE_BLINK": [
        "................",
        "................",
        "................",
        "................",
        "..#####..#####..",
        "..#####..#####..",
        "................",
        "................",
        "................",
        "................",
        "....########....",
        "....########....",
        "................",
        "................",
        "................",
        "................",
    ],
    # 3. Happy eyes (^ ^) + big smile
    "FACE_HAPPY": [
        "................",
        "................",
        "....#......#....",
        "...###....###...",
        "..##.##..##.##..",
        "..#...#..#...#..",
        "................",
        "................",
        "................",
        "..#..........#..",
        "..##........##..",
        "...###....###...",
        "....########....",
        ".....######.....",
        "................",
        "................",
    ],
    # 4. Angry eyes + frown
    "FACE_ANGRY": [
        "................",
        "..#..........#..",
        "..###......###..",
        "...####..####...",
        "...####..####...",
        "....###..###....",
        "................",
        "................",
        "................",
        "................",
        ".....######.....",
        "....###..###....",
        "...##......##...",
        "................",
        "................",
        "................",
    ],
    # 5. Heart eyes (♥ ♥) + open mouth
    "FACE_LOVE": [
        "................",
        "..##.##..##.##..",
        ".######..######.",
        ".######..######.",
        "..####....####..",
        "...##......##...",
        "................",
        "................",
        "................",
        ".....######.....",
        "....##....##....",
        "....##....##....",
        ".....######.....",
        "................",
        "................",
        "................",
    ],
}

COMMENTS = {
    "FACE_NORMAL": "Normal open eyes + straight mouth",
    "FACE_BLINK": "Blinking eyes (closed) + straight mouth",
    "FACE_HAPPY": "Happy eyes (^ ^) + big smile",
    "FACE_ANGRY": "Angry eyes + frown",
    "FACE_LOVE": "Heart eyes (♥ ♥) + open mouth",
}


def grid_to_mono_hlsb(grid):
    """Convert a 16x16 ASCII grid ('#' = on, '.' = off) into MONO_HLSB bytes."""
    if len(grid) != 16:
        raise ValueError(f"Expected 16 rows, got {len(grid)}")
    data = []
    for row_idx, row in enumerate(grid):
        if len(row) != 16:
            raise ValueError(f"Row {row_idx} length {len(row)} != 16: {row!r}")
        high_byte = 0
        low_byte = 0
        for col in range(8):
            if row[col] == "#":
                high_byte |= 1 << (7 - col)
        for col in range(8, 16):
            if row[col] == "#":
                low_byte |= 1 << (15 - col)
        data.append(high_byte)
        data.append(low_byte)
    return data


def main():
    print("# Generated 16x16 MONO_HLSB frames for MicroPython framebuf.FrameBuffer")
    print("# Usage: fb = framebuf.FrameBuffer(FACE_NORMAL, 16, 16, framebuf.MONO_HLSB)")
    print()
    for name, grid in FACES.items():
        byte_vals = grid_to_mono_hlsb(grid)
        hex_str = ", ".join(f"0x{b:02X}" for b in byte_vals)
        print(f"# {COMMENTS[name]}")
        print(f"{name} = bytearray([{hex_str}])")
        print()


if __name__ == "__main__":
    main()
