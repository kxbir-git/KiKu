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
                "colors": "Matte Black,Ink Charcoal,Obsidian Edition",
                "accent_hex": "#18181b",
                "is_featured": True,
                "is_coming_soon": False,
            },
        )

        # Default storefront lists only Neo Keychain; admin can add more from /owner/
        Product.objects.exclude(slug="neo-keychain").delete()

        Coupon.objects.get_or_create(
            code="KIKUFREE",
            defaults={"free_shipping": True, "discount_percent": 0, "active": True},
        )

        self.stdout.write(self.style.SUCCESS("Seeded CokeBuddy Neo Keychain store data!"))
