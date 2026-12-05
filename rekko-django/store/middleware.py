from .models import SiteVisit


class VisitorTrackingMiddleware:
    """Record page visits on public storefront routes."""

    SKIP_PREFIXES = ("/admin/", "/static/", "/media/", "/api/", "/favicon.ico")

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)

        if (
            request.method == "GET"
            and response.status_code < 400
            and not request.path.startswith(self.SKIP_PREFIXES)
        ):
            if not request.session.session_key:
                request.session.save()

            xff = request.META.get("HTTP_X_FORWARDED_FOR", "")
            ip = xff.split(",")[0].strip() if xff else request.META.get("REMOTE_ADDR")
            ua = (request.META.get("HTTP_USER_AGENT") or "")[:250]

            try:
                SiteVisit.objects.create(
                    path=request.path[:250],
                    session_key=request.session.session_key or "",
                    ip_address=ip,
                    user_agent=ua,
                )
            except Exception:
                # Never break storefront rendering if DB isn't migrated yet
                pass

        return response
