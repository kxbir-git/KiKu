from django.conf import settings
from django.core.mail import EmailMultiAlternatives, send_mail

from .models import SiteSettings


def _build_track_url(order, base_url=""):
    base = (base_url or "").rstrip("/")
    ref = order.tracking_id or str(order.id)
    return f"{base}/track-order/?order_id={ref}&contact={order.email}"


def send_order_confirmation_email(order, base_url=""):
    """Send customer order confirmation (with Tracking ID & items) and notify store owner."""
    cfg = SiteSettings.get_solo()
    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", cfg.support_email)
    track_url = _build_track_url(order, base_url)
    items = list(order.items.all())

    item_lines = "\n".join(
        f"  - {item.product_name} ({item.color}) x {item.quantity} = Rs.{item.line_total()}"
        for item in items
    )
    text_body = (
        f"Hi {order.full_name},\n\n"
        f"Thank you for ordering from {cfg.site_name}!\n"
        f"Your order has been confirmed and is being prepared for dispatch.\n\n"
        f"Order #: {order.id}\n"
        f"Tracking ID: {order.tracking_id}\n"
        f"Status: {order.get_order_status_display()}\n"
        f"Payment: {order.get_payment_method_display()} ({order.payment_status})\n"
        f"Track your order: {track_url}\n\n"
        f"Items Ordered:\n{item_lines}\n\n"
        f"Shipping: Rs.{order.shipping_fee}\n"
        f"Total: Rs.{order.total_amount}\n\n"
        f"Delivery Address:\n{order.full_name}\n{order.address}\n{order.city} - {order.postal_code}\nPhone: {order.phone}\n\n"
        f"Need help? Reply to {cfg.support_email} or call +91 7830854846.\n"
        f"- Team {cfg.site_name}"
    )

    rows_html = "".join(
        f"<tr><td style='padding:8px 0;border-bottom:1px solid #27272a;color:#f4f4f5;'>"
        f"{item.product_name} <span style='color:#a1a1aa;'>({item.color})</span> &times; {item.quantity}</td>"
        f"<td style='padding:8px 0;border-bottom:1px solid #27272a;text-align:right;color:#f4f4f5;'>Rs.{item.line_total()}</td></tr>"
        for item in items
    )
    html_body = f"""
    <div style="background:#09090b;color:#f4f4f5;font-family:Inter,Arial,sans-serif;padding:28px 16px;">
      <div style="max-width:560px;margin:0 auto;background:#121215;border:1px solid #27272a;border-radius:16px;padding:28px;">
        <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#34d399;font-weight:700;">Order Confirmed</div>
        <h1 style="margin:6px 0 10px;font-size:22px;color:#ffffff;">Thank you, {order.full_name}!</h1>
        <p style="margin:0 0 18px;font-size:14px;color:#a1a1aa;line-height:1.5;">
          Your {cfg.site_name} order has been received. Save your Tracking ID below to check live dispatch updates anytime.
        </p>

        <div style="background:#09090b;border:1px solid #27272a;border-radius:12px;padding:14px 16px;margin-bottom:18px;">
          <div style="font-size:11px;color:#a1a1aa;text-transform:uppercase;">Tracking ID</div>
          <div style="font-family:monospace;font-size:18px;font-weight:700;color:#ffffff;margin-top:2px;">{order.tracking_id}</div>
          <div style="font-size:12px;color:#a1a1aa;margin-top:6px;">Order #{order.id} &middot; {order.get_payment_method_display()} ({order.payment_status})</div>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">
          {rows_html}
          <tr>
            <td style="padding:10px 0 4px;color:#a1a1aa;">Shipping</td>
            <td style="padding:10px 0 4px;text-align:right;color:#a1a1aa;">Rs.{order.shipping_fee}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;font-weight:700;font-size:15px;color:#ffffff;">Total</td>
            <td style="padding:6px 0;text-align:right;font-weight:700;font-size:15px;color:#ffffff;">Rs.{order.total_amount}</td>
          </tr>
        </table>

        <div style="font-size:12px;color:#a1a1aa;line-height:1.5;margin-bottom:20px;">
          <strong style="color:#e4e4e7;">Shipping To:</strong><br />
          {order.full_name}, {order.address}, {order.city} - {order.postal_code}<br />
          Phone: {order.phone}
        </div>

        <a href="{track_url}" style="display:inline-block;background:#ED4027;color:#ffffff;text-decoration:none;font-weight:600;font-size:13px;padding:11px 20px;border-radius:999px;">
          Track Your Order &rarr;
        </a>
        <p style="margin:20px 0 0;font-size:11px;color:#71717a;">
          Questions? Contact {cfg.support_email} or +91 7830854846 (Lucknow, Uttar Pradesh, India).
        </p>
      </div>
    </div>
    """

    msg = EmailMultiAlternatives(
        subject=f"{cfg.site_name} Order Confirmed (#{order.id}) - Tracking ID {order.tracking_id}",
        body=text_body,
        from_email=from_email,
        to=[order.email],
    )
    msg.attach_alternative(html_body, "text/html")
    msg.send(fail_silently=True)

    # Notify store owner as well
    if cfg.support_email:
        owner_body = (
            f"New Order #{order.id} ({order.tracking_id})\n"
            f"Customer: {order.full_name} ({order.phone}, {order.email})\n"
            f"City: {order.city} - {order.postal_code}\n"
            f"Payment: {order.get_payment_method_display()} ({order.payment_status})\n"
            f"Total: Rs.{order.total_amount}\n\n"
            f"Items:\n{item_lines}\n"
        )
        send_mail(
            subject=f"[{cfg.site_name}] New Order #{order.id} - Rs.{order.total_amount}",
            message=owner_body,
            from_email=from_email,
            recipient_list=[cfg.support_email],
            fail_silently=True,
        )


def send_order_status_email(order, base_url=""):
    """Notify customer when order status changes in admin."""
    cfg = SiteSettings.get_solo()
    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", cfg.support_email)
    track_url = _build_track_url(order, base_url)
    body = (
        f"Hi {order.full_name},\n\n"
        f"Your {cfg.site_name} order status has been updated!\n\n"
        f"Order #: {order.id}\n"
        f"Tracking ID: {order.tracking_id}\n"
        f"Current Status: {order.get_order_status_display()}\n"
        f"Payment Status: {order.payment_status}\n\n"
        f"Track live updates: {track_url}\n\n"
        f"- Team {cfg.site_name} ({cfg.support_email})"
    )
    send_mail(
        subject=f"{cfg.site_name} Order #{order.id} ({order.tracking_id}) is now {order.get_order_status_display()}",
        message=body,
        from_email=from_email,
        recipient_list=[order.email],
        fail_silently=True,
    )
