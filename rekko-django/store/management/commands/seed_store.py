from django.core.management.base import BaseCommand
from store.models import Category, Coupon, Product


class Command(BaseCommand):
    help = "Seed initial REKKO products and coupons"

    def handle(self, *args, **options):
        keychains, _ = Category.objects.get_or_create(slug="keychains", defaults={"name": "Keychains"})
        buddies, _ = Category.objects.get_or_create(slug="buddies", defaults={"name": "Smart Buddies"})
        merch, _ = Category.objects.get_or_create(slug="merch", defaults={"name": "Merch"})

        Product.objects.update_or_create(
            slug="neo-keychain",
            defaults={
                "category": keychains,
                "name": "Neo Keychain",
                "tagline": "Next batch - (MID December) · Meet Neo, a tiny digital companion with 70+ built-in animations & 550mAh battery.",
                "description": "Next batch - (MID December)\n\nMeet Neo, a tiny digital companion made to live on your keys, bag, or anywhere you take it.\n\nNeo has a 0.96\" OLED display with expressive animated eyes, 70+ built-in animations, and a rechargeable 550mAh battery. Wake it up, interact with it, and watch it come to life.\n\nSmall enough to carry everywhere.\nBig enough to get noticed.",
                "features": "0.96\" OLED display\n5+ days battery backup\n70+ built-in animations\n550mAh rechargeable battery\nUSB-C charging\nMotion interaction\nExpressive animated eyes\nCompact keychain design\nDesigned and developed by CokeBuddy",
                "tech_specs": "Display: 0.96\" OLED\nBattery: 550mAh rechargeable Li-Po\nCharging: USB-C\nAnimations: 70+\nInteraction: Motion-based\nProduct: CokeBuddy Neo - Series 01",
                "price": 3499,
                "compare_at_price": 3999,
                "stock": 50,
                "accent_hex": "#ED4027",
                "is_featured": True,
                "is_coming_soon": False,
            },
        )

        Product.objects.get_or_create(
            slug="mochi-keychain",
            defaults={
                "category": keychains,
                "name": "Mochi Keychain",
                "tagline": "Squishy-curve smart OLED kawaii buddy with animated eyes, BLE alerts & soft buzzer chimes.",
                "description": "Inspired by soft mochi curves, the Mochi Keychain packs an ESP32-C3, 0.96\" OLED face, and piezo chime into a pocket-friendly rounded shell you can customize over Web Bluetooth.",
                "features": "0.96\" SSD1306 OLED animated kawaii eyes\nESP32-C3 BLE 5.0 Web Bluetooth control\nSoft-curve 3D-printed Mochi enclosure + split-ring\nCall & WhatsApp/Snap buzzer chimes",
                "tech_specs": "MCU: ESP32-C3 SuperMini (BLE 5.0)\nDisplay: 0.96\" 128x64 I2C OLED\nBattery: 300mAh 3.7V LiPo + TP4056 USB-C\nDimensions: 38 x 38 x 19 mm",
                "price": 2999,
                "compare_at_price": 3499,
                "stock": 40,
                "colors": "Sakura Pink,Matcha Cream,Taro Lavender,Ink Black",
                "accent_hex": "#F472B6",
                "is_featured": False,
                "is_coming_soon": False,
            },
        )

        Product.objects.get_or_create(
            slug="gaming-keychain",
            defaults={
                "category": keychains,
                "name": "Gaming Keychain",
                "tagline": "Retro-cyber mini handheld OLED buddy with tactile D-pad, clicky A/B switches & arcade themes.",
                "description": "A pocket-sized retro console keychain powered by ESP32-C3. Triggers arcade eye expressions, pixel-art animations, and chiptune piezo alerts straight from your bag or desk.",
                "features": "Retro handheld shell with tactile D-pad & A/B buttons\n0.96\" OLED pixel-art arcade eyes & animations\nChiptune piezo buzzer ringtones & Find My KIKU\nWeb Bluetooth live theme & face switcher",
                "tech_specs": "MCU: ESP32-C3 SuperMini (BLE 5.0)\nDisplay: 0.96\" 128x64 I2C OLED\nControls: Tactile micro-switches (D-pad + A/B)\nBattery: 300mAh 3.7V LiPo (USB-C rechargeable)",
                "price": 3799,
                "compare_at_price": 4299,
                "stock": 35,
                "colors": "Cyber Charcoal,Vermilion Arcade,Amber Retro,Cobalt Byte",
                "accent_hex": "#22D3EE",
                "is_featured": False,
                "is_coming_soon": False,
            },
        )

        Product.objects.get_or_create(
            slug="clip-headphones-buddy",
            defaults={
                "category": buddies,
                "name": "Clip Headphones Buddy",
                "tagline": "Clip-on smart OLED companion for over-ear headphones, desk monitors & backpack straps.",
                "description": "Snap this lightweight smart buddy onto your headphone headband, desk edge, or sling strap. Syncs over BLE to show animated pulse eyes, EQ bars, and silent/gentle call notifications while you listen.",
                "features": "Universal spring-clip mount for headphones & desk edges\nHeadphone Pulse OLED theme with EQ visualizer eyes\nBLE call/message notifications while wearing headphones\nUSB-C rechargeable 300mAh LiPo battery",
                "tech_specs": "MCU: ESP32-C3 SuperMini (BLE 5.0)\nDisplay: 0.96\" 128x64 I2C OLED\nMount: Anodized spring clip (fits 12-38mm bands)\nWeight: 26g",
                "price": 3299,
                "compare_at_price": 3899,
                "stock": 45,
                "colors": "Ink Black + Cobalt,Studio Ivory,Cyber Indigo,Vermilion Trim",
                "accent_hex": "#3B82F6",
                "is_featured": False,
                "is_coming_soon": False,
            },
        )

        Product.objects.get_or_create(
            slug="little-guy-tee",
            defaults={
                "category": merch,
                "name": "Little Guy Tee",
                "tagline": "Heavyweight cotton tee with REKKO mascot.",
                "price": 2499,
                "stock": 0,
                "is_coming_soon": True,
            },
        )

        Product.objects.get_or_create(
            slug="kiku-cap",
            defaults={
                "category": merch,
                "name": "KIKU Cap",
                "tagline": "Structured 6-panel everyday cap.",
                "price": 1999,
                "stock": 0,
                "is_coming_soon": True,
            },
        )

        Coupon.objects.get_or_create(
            code="KIKUFREE",
            defaults={"free_shipping": True, "discount_percent": 0, "active": True},
        )

        self.stdout.write(self.style.SUCCESS("Seeded KIKU store data!"))
