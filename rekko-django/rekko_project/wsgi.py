import os
from pathlib import Path
from django.core.management import call_command
from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "rekko_project.settings")
application = get_wsgi_application()

if os.getenv("VERCEL") and not os.getenv("DATABASE_URL", "").strip():
    marker = Path("/tmp/.vercel_migrated")
    if not marker.exists():
        call_command("migrate", interactive=False)
        marker.touch()
