from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.generic import RedirectView
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    # Versioned Student Portal API v1
    path("api/v1/", include("apps.core.urls")),
    path("api/v1/auth/", include("apps.users.urls.auth_urls")),
    path("api/v1/", include("apps.users.urls.profile_urls")),
    path("api/v1/", include("apps.academics.urls")),
    path("api/v1/", include("apps.assessments.urls")),
    path("api/v1/", include("apps.gamification.urls")),
    path("api/v1/", include("apps.content.urls")),
    path("api/v1/", include("apps.finance.urls")),
    path("api/v1/", include("apps.communication.urls")),
    # Teacher Panel API v1 (Student <-> Teacher connected flows)
    path("api/v1/teacher/", include("apps.users.teacher_urls")),
    path("api/v1/teacher/", include("apps.academics.teacher_urls")),
    path("api/v1/teacher/", include("apps.assessments.teacher_urls")),
]

if settings.DEBUG or getattr(settings, "ENABLE_SWAGGER", False):
    urlpatterns = [
        path("", RedirectView.as_view(pattern_name="swagger-ui", permanent=False), name="root-redirect"),
        path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
        path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
        path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
        *urlpatterns,
    ]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
