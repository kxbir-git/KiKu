from django.core.management.base import BaseCommand
from store.models import Category, Coupon, Product


class Command(BaseCommand):
    help = "Seed initial REKKO products and coupons"

    def handle(self, *args, **options):
        keychains, _ = Category.objects.get_or_create(slug="keychains", defaults={"name": "Keychains"})
        merch, _ = Category.objects.get_or_create(slug="merch", defaults={"name": "Merch"})

        Product.objects.get_or_create(
            slug="neo-keychain",
            defaults={
                "category": keychains,
                "name": "Neo Keychain",
                "tagline": "The chunky tactile keychain that gives your everyday carry some personality.",
                "description": "Designed to be noticed: chunky enough to hold, press and click, colourful because colour is a feature.",
                "features": "Tactile mechanical switch\nAnodized & molded shell\nSteel split-ring included",
                "tech_specs": "Dimensions: 32 x 32 x 24 mm\nWeight: 28g\nSwitch: Hot-swappable MX-style",
                "price": 3499,
                "compare_at_price": 3999,
                "stock": 50,
                "accent_hex": "#ED4027",
                "is_featured": True,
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
