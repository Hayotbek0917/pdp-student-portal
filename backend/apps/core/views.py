"""System health check endpoint."""

from django.core.cache import cache
from django.db import connection
from drf_spectacular.utils import OpenApiResponse, extend_schema
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthCheckResponseSerializer(serializers.Serializer):
    status = serializers.CharField()
    database = serializers.CharField()
    cache = serializers.CharField()


class HealthCheckView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        tags=["System"],
        summary="System Health Check",
        description="Checks PostgreSQL database connectivity and Redis/cache availability.",
        auth=[],
        responses={
            200: OpenApiResponse(response=HealthCheckResponseSerializer, description="All systems operational"),
            503: OpenApiResponse(response=HealthCheckResponseSerializer, description="One or more dependencies degraded"),
        },
    )
    def get(self, request):
        db_status = "ok"
        cache_status = "ok"
        http_status = status.HTTP_200_OK

        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except Exception:
            db_status = "error"
            http_status = status.HTTP_503_SERVICE_UNAVAILABLE

        try:
            cache.set("healthcheck_ping", "pong", timeout=5)
            if cache.get("healthcheck_ping") != "pong":
                cache_status = "degraded"
                http_status = status.HTTP_503_SERVICE_UNAVAILABLE
        except Exception:
            cache_status = "degraded"
            http_status = status.HTTP_503_SERVICE_UNAVAILABLE

        return Response(
            {
                "status": "ok" if http_status == 200 else "degraded",
                "database": db_status,
                "cache": cache_status,
            },
            status=http_status,
        )
