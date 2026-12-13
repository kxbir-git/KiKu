from django.core.cache import cache
from django.http import HttpResponse, JsonResponse
from .models import SiteVisit


class SecurityAndCorsMiddleware:
    """Add security headers and CORS support for /api/ routes (mobile app & static frontend)."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method == "OPTIONS" and request.path.startswith("/api/"):
            response = HttpResponse(status=204)
        else:
            response = self.get_response(request)

        response.setdefault("X-Content-Type-Options", "nosniff")
        response.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        if request.path.startswith("/api/"):
            origin = request.META.get("HTTP_ORIGIN", "*")
            response["Access-Control-Allow-Origin"] = origin
            response["Access-Control-Allow-Credentials"] = "true"
            response["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
            response["Access-Control-Allow-Headers"] = "Content-Type, X-CSRFToken, Authorization"
        return response


class AuthRateLimitMiddleware:
    """Protect login & signup endpoints against brute-force POST floods."""

    PROTECTED_PATHS = ("/accounts/login/", "/accounts/signup/", "/api/auth/login/", "/api/auth/signup/")
    MAX_ATTEMPTS = 25
    WINDOW_SECONDS = 300

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if request.method == "POST" and request.path in self.PROTECTED_PATHS:
            xff = request.META.get("HTTP_X_FORWARDED_FOR", "")
            ip = xff.split(",")[0].strip() if xff else (request.META.get("REMOTE_ADDR") or "unknown")
            key = f"auth_rl:{ip}:{request.path}"
            attempts = cache.get(key, 0)
            if attempts >= self.MAX_ATTEMPTS:
                if request.path.startswith("/api/"):
                    return JsonResponse({"detail": "Too many auth attempts. Try again in 5 minutes."}, status=429)
                return HttpResponse("Too many login/signup attempts. Please wait a few minutes.", status=429)
            cache.set(key, attempts + 1, self.WINDOW_SECONDS)
        return self.get_response(request)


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
