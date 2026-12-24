from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from .models import (
    Category,
    DisplayAnimation,
    FirmwareUpdate,
    NotificationPreset,
    Order,
    Product,
    UserRequirement,
)

User = get_user_model()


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
        self.assertNotContains(home_resp, "/static/products/little-guy-tee.png")
        self.assertNotContains(home_resp, "/static/products/kiku-cap.png")
        self.assertNotContains(home_resp, "Admin Panel")
        self.assertNotContains(home_resp, 'href="/admin/"')
        self.assertContains(home_resp, "Orbitron")
        self.assertContains(home_resp, "Chakra Petch")
        self.assertContains(home_resp, "reveal-up")

        for prod in (self.neo, self.tee, self.cap):
            detail_resp = self.client.get(reverse("product_detail", args=[prod.slug]))
            self.assertEqual(detail_resp.status_code, 200)
            self.assertContains(detail_resp, prod.image_url)
            self.assertContains(detail_resp, 'id="buddyCube"')
            self.assertContains(detail_resp, "A face with moods.")
            self.assertContains(detail_resp, "How ordering works.")

    def test_hardware_studio_eye_themes_present(self):
        resp = self.client.get(reverse("hardware_studio"))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, "Try Hardware Eye Themes")
        for theme_key in (
            "dual-cyan",
            "vermilion",
            "cyber",
            "amber",
            "ivory",
            "violet",
            "mochi-pastel",
            "gaming-arcade",
            "headphone-pulse",
        ):
            self.assertContains(resp, f'data-theme="{theme_key}"')
        for buddy_key in ("neo", "mochi", "gaming", "clip-headphones"):
            self.assertContains(resp, f'data-buddy="{buddy_key}"')
        self.assertContains(resp, "applyEyeTheme")
        self.assertContains(resp, "/static/products/neo-keychain.png")
        self.assertContains(resp, "/static/products/mochi-keychain.png")
        self.assertContains(resp, "/static/products/gaming-keychain.png")
        self.assertContains(resp, "/static/products/clip-headphones-buddy.png")
        self.assertNotContains(resp, "/static/kiku-breadboard-wiring.png")

    def test_seed_store_buddies_catalog_and_checkout(self):
        call_command("seed_store")
        expected_slugs = ("neo-keychain",)
        home_resp = self.client.get(reverse("home"))
        self.assertEqual(home_resp.status_code, 200)

        for slug in expected_slugs:
            prod = Product.objects.get(slug=slug)
            self.assertFalse(prod.is_coming_soon)
            self.assertEqual(prod.image_url, f"/static/products/{slug}.png")
            self.assertContains(home_resp, prod.name)
            detail_resp = self.client.get(reverse("product_detail", args=[slug]))
            self.assertEqual(detail_resp.status_code, 200)
            self.assertContains(detail_resp, prod.image_url)

        order_resp = self.client.post(
            reverse("api_create_order"),
            data={
                "full_name": "Riya Buddy",
                "email": "riya@example.com",
                "phone": "8888888888",
                "address": "42 Maker Lane",
                "city": "Bengaluru",
                "postal_code": "560001",
                "payment_method": "COD",
                "items": [
                    {"slug": "neo-keychain", "color": "Matte Black", "quantity": 1},
                ],
            },
            content_type="application/json",
        )
        self.assertEqual(order_resp.status_code, 201)
        order_id = order_resp.json()["order"]["id"]
        conf_resp = self.client.get(reverse("order_confirmation", args=[order_id]))
        self.assertEqual(conf_resp.status_code, 200)
        self.assertContains(conf_resp, "Riya Buddy")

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

    def test_admin_panel_hidden_and_full_features(self):
        # 1. Public users are redirected to admin login (hidden/protected)
        anon_admin = self.client.get("/admin/")
        self.assertEqual(anon_admin.status_code, 302)
        self.assertIn("/admin/login/", anon_admin["Location"])

        # 2. Seed Updates, Display Video Animations, Notification Popups, and Requirements
        FirmwareUpdate.objects.create(version="v2.1.0", title="OTA Eye & Notification Pack")
        DisplayAnimation.objects.create(name="Cyber Boot Loop", animation_key="cyber-boot-loop", category="VIDEO_LOOP")
        NotificationPreset.objects.create(app_type="WHATSAPP", title="WhatsApp: Kabir", message="Keychain ready?")
        NotificationPreset.objects.create(app_type="CALL", title="Call: Mom", message="Incoming Call Ringing")
        NotificationPreset.objects.create(app_type="SNAPCHAT", title="Snapchat: Ari", message="New Snap!")
        UserRequirement.objects.create(title="Add dual cyan-yellow OLED theme", priority="HIGH")

        # 3. Staff login accesses full KIKU Command Center
        admin_user = User.objects.create_superuser("kikuadmin", "admin@kiku.test", "StrongPass123!")
        self.client.force_login(admin_user)

        dash = self.client.get("/admin/")
        self.assertEqual(dash.status_code, 200)
        self.assertContains(dash, "CokeBuddy Command Center")
        self.assertContains(dash, "WhatsApp Message")
        self.assertContains(dash, "Call Ringing")
        self.assertContains(dash, "Snapchat Snap")
        self.assertContains(dash, "Display Video Anim")
        self.assertContains(dash, "User Requirements")

        for admin_path in (
            "/admin/store/firmwareupdate/",
            "/admin/store/displayanimation/",
            "/admin/store/notificationpreset/",
            "/admin/store/userrequirement/",
            "/admin/auth/user/",
        ):
            r = self.client.get(admin_path)
            self.assertEqual(r.status_code, 200, msg=f"Failed loading {admin_path}")

    def test_header_announcement_paused_and_owner_store_manager(self):
        # 1. Announcement bar before header is paused and Store Manager link is hidden from public
        home_public = self.client.get(reverse("home"))
        self.assertEqual(home_public.status_code, 200)
        self.assertNotContains(home_public, '<div class="announce">')
        self.assertNotContains(home_public, "Cash on delivery available\n")
        self.assertNotContains(home_public, "Store Manager")
        self.assertContains(home_public, 'id="kikuCursorBuddy"')
        self.assertContains(home_public, 'id="kikuBuddyEyes"')
        self.assertContains(home_public, "/static/kiku-logo.png")
        self.assertContains(home_public, "/static/favicon.png")

        # 2. Anonymous user redirected to login when visiting /owner/
        anon_owner = self.client.get(reverse("owner_dashboard"))
        self.assertEqual(anon_owner.status_code, 302)
        self.assertIn("/accounts/login/", anon_owner["Location"])

        # 3. Staff user logs in and uses Owner Store Manager (/owner/)
        staff_user = User.objects.create_user("owner", "owner@kiku.test", "OwnerPass123!", is_staff=True)
        self.client.force_login(staff_user)

        owner_resp = self.client.get(reverse("owner_dashboard"))
        self.assertEqual(owner_resp.status_code, 200)
        self.assertContains(owner_resp, "CokeBuddy Store Manager")

        # 4. Owner adds a new product
        create_resp = self.client.post(
            reverse("owner_product_create"),
            data={
                "name": "Retro Desk Buddy",
                "category": self.cat_hw.id,
                "price": "2499.00",
                "stock": "10",
                "tagline": "Tiny desk companion",
            },
            follow=True,
        )
        self.assertEqual(create_resp.status_code, 200)
        created = Product.objects.get(name="Retro Desk Buddy")
        self.assertEqual(created.stock, 10)

        # 5. Owner marks product as Sold Out -> storefront & API block ordering
        self.client.post(reverse("owner_toggle_availability", args=[created.id]))
        created.refresh_from_db()
        self.assertEqual(created.stock, 0)

        home_after_sold_out = self.client.get(reverse("home"))
        self.assertContains(home_after_sold_out, "Sold Out")
        detail_sold_out = self.client.get(reverse("product_detail", args=[created.slug]))
        self.assertContains(detail_sold_out, "Currently Sold Out")

        blocked_order = self.client.post(
            reverse("api_create_order"),
            data={
                "full_name": "Blocked Buyer",
                "email": "blocked@example.com",
                "phone": "7777777777",
                "address": "1 Road",
                "city": "Mumbai",
                "postal_code": "400001",
                "payment_method": "COD",
                "items": [{"slug": created.slug, "color": "Ink Black", "quantity": 1}],
            },
            content_type="application/json",
        )
        self.assertEqual(blocked_order.status_code, 400)

        # 6. Owner restores availability -> online order succeeds -> owner updates order status
        self.client.post(reverse("owner_toggle_availability", args=[created.id]))
        created.refresh_from_db()
        self.assertGreater(created.stock, 0)

        ok_order = self.client.post(
            reverse("api_create_order"),
            data={
                "full_name": "Aarav Online",
                "email": "aarav@example.com",
                "phone": "9876543210",
                "address": "10 MG Road",
                "city": "Pune",
                "postal_code": "411001",
                "payment_method": "COD",
                "items": [{"slug": created.slug, "color": "Ink Black", "quantity": 1}],
            },
            content_type="application/json",
        )
        self.assertEqual(ok_order.status_code, 201)
        order_id = ok_order.json()["order"]["id"]

        self.client.post(
            reverse("owner_order_update", args=[order_id]),
            data={"order_status": "SHIPPED", "payment_status": "PAID"},
        )
        order = Order.objects.get(id=order_id)
        self.assertEqual(order.order_status, "SHIPPED")
        self.assertEqual(order.payment_status, "PAID")

        # 7. Unified Admin tabs: Coupons, Sounds, Firmware, Animations, Notifications, Settings & Broadcasts
        self.client.post(reverse("owner_coupon_create"), data={"code": "KIKU25", "discount_percent": "25", "free_shipping": "on"})
        self.client.post(reverse("owner_sound_create"), data={"name": "Buddy Ping", "sound_type": "NOTIFICATION", "synth_tone": "chime"})
        self.client.post(reverse("owner_firmware_create"), data={"version": "v2.5.0", "title": "Mochi & Gaming Pack"})
        self.client.post(reverse("owner_animation_create"), data={"name": "Neon Pulse", "category": "EYE_THEME"})
        self.client.post(reverse("owner_notification_create"), data={"app_type": "WHATSAPP", "title": "WA: Kabir", "message": "Shipped!"})
        self.client.post(reverse("owner_settings_save"), data={"site_name": "KIKU", "default_theme": "ivory", "primary_accent_color": "#ED4027", "support_email": "Kikustore@gmail.com", "hero_subtext": "Tech with personality", "enable_cod": "on"})
        self.client.post(reverse("owner_broadcast_create"), data={"subject": "New Drop", "audience": "ALL", "message": "Check out Mochi!"})

        unified_resp = self.client.get(reverse("owner_dashboard"))
        self.assertContains(unified_resp, "KIKU25")
        self.assertContains(unified_resp, "Buddy Ping")
        self.assertContains(unified_resp, "v2.5.0")
        self.assertContains(unified_resp, "Neon Pulse")
        self.assertContains(unified_resp, "WA: Kabir")
        self.assertContains(unified_resp, "New Drop")

    def test_public_order_tracking_page(self):
        order = Order.objects.create(
            full_name="Dev Tracker",
            email="dev@kiku.test",
            phone="9000011111",
            address="77 Tech Park",
            city="Hyderabad",
            postal_code="500001",
            payment_method="COD",
            payment_status="UNPAID",
            order_status="SHIPPED",
            total_amount="3499.00",
        )
        # Valid lookup by email
        ok_resp = self.client.get(reverse("track_order"), {"order_id": str(order.id), "contact": "dev@kiku.test"})
        self.assertEqual(ok_resp.status_code, 200)
        self.assertContains(ok_resp, "Dev Tracker")
        self.assertContains(ok_resp, "Shipped")

        # Invalid contact rejected cleanly
        bad_resp = self.client.get(reverse("track_order"), {"order_id": str(order.id), "contact": "wrong@kiku.test"})
        self.assertEqual(bad_resp.status_code, 200)
        self.assertContains(bad_resp, "No matching order found")

        # Home footer links to /track-order/
        home_resp = self.client.get(reverse("home"))
        self.assertContains(home_resp, "/track-order/")
        self.assertContains(home_resp, "+91 7830854846")
        self.assertContains(home_resp, "Lucknow, Uttar Pradesh, India")

    def test_upi_checkout_and_whatsapp_order_alert(self):
        checkout_resp = self.client.get(reverse("checkout"))
        self.assertEqual(checkout_resp.status_code, 200)
        self.assertContains(checkout_resp, "7830854846@upi")

        upi_order = self.client.post(
            reverse("api_create_order"),
            data={
                "full_name": "Zoya UPI",
                "email": "zoya@kiku.test",
                "phone": "9123456789",
                "address": "22 Hazratganj",
                "city": "Lucknow",
                "postal_code": "226001",
                "payment_method": "UPI",
                "transaction_id": "UTR419283746512",
                "items": [{"slug": self.neo.slug, "color": "Cobalt Blue", "quantity": 1}],
            },
            content_type="application/json",
        )
        self.assertEqual(upi_order.status_code, 201)
        order_id = upi_order.json()["order"]["id"]
        order = Order.objects.get(id=order_id)
        self.assertEqual(order.payment_method, "UPI")
        self.assertEqual(order.transaction_id, "UTR419283746512")

        conf_resp = self.client.get(reverse("order_confirmation", args=[order_id]))
        self.assertEqual(conf_resp.status_code, 200)
        self.assertContains(conf_resp, "UTR419283746512")
        self.assertContains(conf_resp, "https://wa.me/917830854846")
        self.assertContains(conf_resp, "Send Order Alert on WhatsApp")

    def test_mobile_app_config_sync_api(self):
        DisplayAnimation.objects.create(name="Sakura Loop", animation_key="sakura-loop", category="VIDEO_LOOP")
        NotificationPreset.objects.create(app_type="WHATSAPP", title="WA: Test", message="Hello!")
        FirmwareUpdate.objects.create(version="v3.0.0", title="Mobile App Sync")
        resp = self.client.get(reverse("api_app_config"))
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("site_settings", data)
        self.assertIn("sounds", data)
        self.assertIn("animations", data)
        self.assertIn("notifications", data)
        self.assertIn("firmware", data)
        self.assertEqual(data["animations"][0]["name"], "Sakura Loop")
        self.assertEqual(data["firmware"][0]["version"], "v3.0.0")

    def test_auth_apis_middleware_and_health_check(self):
        health = self.client.get(reverse("health_check"))
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["database"], "connected")
        self.assertEqual(health["X-Content-Type-Options"], "nosniff")

        cors_resp = self.client.get(reverse("api_products"), HTTP_ORIGIN="https://cokebuddy.netlify.app")
        self.assertEqual(cors_resp["Access-Control-Allow-Origin"], "https://cokebuddy.netlify.app")

        signup = self.client.post(
            reverse("api_auth_signup"),
            data={"username": "cokeuser", "password": "StrongPassword99", "email": "coke@test.com"},
            content_type="application/json",
        )
        self.assertEqual(signup.status_code, 201)
        self.assertTrue(signup.json()["authenticated"])

        me = self.client.get(reverse("api_auth_me"))
        self.assertEqual(me.json()["user"]["username"], "cokeuser")

        self.client.post(reverse("api_auth_logout"))
        me_out = self.client.get(reverse("api_auth_me"))
        self.assertFalse(me_out.json()["authenticated"])

        login_resp = self.client.post(
            reverse("api_auth_login"),
            data={"username": "cokeuser", "password": "StrongPassword99"},
            content_type="application/json",
        )
        self.assertEqual(login_resp.status_code, 200)
        self.assertTrue(login_resp.json()["authenticated"])

    def test_order_confirmation_email_tracking_id_and_policies(self):
        from django.core import mail

        mail.outbox.clear()
        resp = self.client.post(
            reverse("api_create_order"),
            data={
                "full_name": "Aarav Business",
                "email": "aarav@example.com",
                "phone": "9876543210",
                "address": "14 Gomti Nagar",
                "city": "Lucknow",
                "postal_code": "226010",
                "payment_method": "COD",
                "items": [{"slug": self.neo.slug, "color": "Ink Black", "quantity": 1}],
            },
            content_type="application/json",
        )
        self.assertEqual(resp.status_code, 201)
        order_data = resp.json()["order"]
        tracking_id = order_data["tracking_id"]
        self.assertTrue(tracking_id.startswith("CB-"))

        # Customer confirmation email + Owner alert email sent
        self.assertGreaterEqual(len(mail.outbox), 2)
        customer_mail = mail.outbox[0]
        self.assertIn("aarav@example.com", customer_mail.to)
        self.assertIn(tracking_id, customer_mail.subject)
        self.assertIn(tracking_id, customer_mail.body)

        # Tracking page works by Tracking ID as well as numeric ID
        track_resp = self.client.get(reverse("track_order"), {"order_id": tracking_id, "contact": "aarav@example.com"})
        self.assertEqual(track_resp.status_code, 200)
        self.assertContains(track_resp, tracking_id)
        self.assertContains(track_resp, "Aarav Business")

        # Policies page loads
        pol_resp = self.client.get(reverse("policies"))
        self.assertEqual(pol_resp.status_code, 200)
        self.assertContains(pol_resp, "Shipping")
        self.assertContains(pol_resp, "7-Day Returns")
