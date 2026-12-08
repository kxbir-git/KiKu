from django.test import TestCase
from django.urls import reverse

from .models import Category, Product


class StoreEndToEndTests(TestCase):
    def setUp(self):
        self.cat_hw = Category.objects.create(name="Hardware", slug="hardware")
        self.cat_apparel = Category.objects.create(name="Apparel", slug="apparel")

        self.neo = Product.objects.create(
            category=self.cat_hw,
            name="Neo Keychain",
            slug="neo-keychain",
            tagline="Smart OLED keychain",
            price="1499.00",
            is_featured=True,
        )
        self.tee = Product.objects.create(
            category=self.cat_apparel,
            name="Little Guy Tee",
            slug="little-guy-tee",
            tagline="Heavyweight streetwear tee",
            price="999.00",
        )
        self.cap = Product.objects.create(
            category=self.cat_apparel,
            name="KIKU Cap",
            slug="kiku-cap",
            tagline="Structured 6-panel cap",
            price="799.00",
        )

    def test_product_static_image_urls(self):
        self.assertEqual(self.neo.image_url, "/static/products/neo-keychain.png")
        self.assertEqual(self.tee.image_url, "/static/products/little-guy-tee.png")
        self.assertEqual(self.cap.image_url, "/static/products/kiku-cap.png")

    def test_home_and_product_detail_pages(self):
        home_resp = self.client.get(reverse("home"))
        self.assertEqual(home_resp.status_code, 200)
        self.assertContains(home_resp, "/static/products/neo-keychain.png")
        self.assertContains(home_resp, "/static/products/little-guy-tee.png")
        self.assertContains(home_resp, "/static/products/kiku-cap.png")
        self.assertNotContains(home_resp, "Admin Panel")
        self.assertNotContains(home_resp, 'href="/admin/"')
        self.assertContains(home_resp, "Orbitron")
        self.assertContains(home_resp, "Chakra Petch")
        self.assertContains(home_resp, "reveal-up")

        for prod in (self.neo, self.tee, self.cap):
            detail_resp = self.client.get(reverse("product_detail", args=[prod.slug]))
            self.assertEqual(detail_resp.status_code, 200)
            self.assertContains(detail_resp, prod.image_url)

    def test_hardware_studio_eye_themes_present(self):
        resp = self.client.get(reverse("hardware_studio"))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "Try Hardware Eye Themes")
        for theme_key in ("dual-cyan", "vermilion", "cyber", "amber", "ivory", "violet"):
            self.assertContains(resp, f'data-theme="{theme_key}"')
        self.assertContains(resp, "applyEyeTheme")
        self.assertContains(resp, "/static/products/neo-keychain.png")
        self.assertNotContains(resp, "/static/kiku-breadboard-wiring.png")

    def test_order_checkout_api_end_to_end(self):
        resp = self.client.post(
            reverse("api_create_order"),
            data={
                "full_name": "Kabir Test",
                "email": "kabir@example.com",
                "phone": "9999999999",
                "address": "123 Tech Street",
                "city": "Delhi",
                "postal_code": "110001",
                "payment_method": "COD",
                "items": [
                    {"slug": self.neo.slug, "color": "Vermilion Red", "quantity": 1}
                ],
            },
            content_type="application/json",
        )
        self.assertEqual(resp.status_code, 201)
        order_id = resp.json()["order"]["id"]
        conf_resp = self.client.get(reverse("order_confirmation", args=[order_id]))
        self.assertEqual(conf_resp.status_code, 200)
        self.assertContains(conf_resp, "Kabir Test")
