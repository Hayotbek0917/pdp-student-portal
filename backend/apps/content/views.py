"""Views for Dashboard, Library, Events, and Vacancies."""

from drf_spectacular.utils import OpenApiParameter, OpenApiTypes, extend_schema
from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.content import selectors, services
from apps.content.models import LibraryResource
from apps.content.serializers import (
    DashboardDataSerializer,
    EventSerializer,
    LibraryResourceSerializer,
    VacancySerializer,
)
from apps.core.permissions import IsStudent


class DashboardView(APIView):
    permission_classes = [IsAuthenticated, IsStudent]

    @extend_schema(
        tags=["Dashboard"],
        summary="Get Aggregated Student Dashboard",
        description="Returns the complete student dashboard payload (stats, active homework, upcoming lesson, group leaders, weekly activity chart, library preview, mini-games, and localized services carousel).",
        parameters=[
            OpenApiParameter("lang", OpenApiTypes.STR, enum=["uz", "ru", "en"], description="Optional UI language"),
        ],
        responses={200: DashboardDataSerializer},
    )
    def get(self, request):
        lang = getattr(request, "portal_lang", "uz")
        payload = selectors.get_dashboard_payload(request.user, lang=lang, request=request)
        return Response(payload)


class LibraryListView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Library"],
        summary="List & Search Library Resources",
        description="Returns books, podcasts, and videos with stock availability. Supports search by title/author and filter by `type`.",
        parameters=[
            OpenApiParameter("search", OpenApiTypes.STR, description="Search by book title or author"),
            OpenApiParameter("type", OpenApiTypes.STR, enum=["book", "podcast", "video"]),
        ],
        responses={200: LibraryResourceSerializer(many=True)},
    )
    def get(self, request):
        resource_type = request.GET.get("type")
        if resource_type and resource_type not in LibraryResource.ResourceType.values:
            raise ValidationError(
                {"type": "type faqat book, podcast yoki video bo'lishi kerak."}
            )
        qs = selectors.get_library_resources(
            search=request.GET.get("search"),
            resource_type=resource_type,
        )
        return Response(LibraryResourceSerializer(qs, many=True).data)


class LibraryDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = LibraryResourceSerializer
    queryset = LibraryResource.objects.all()

    @extend_schema(
        tags=["Library"],
        summary="Get Library Item Details",
        description="Returns detailed information for a specific book, podcast, or video (`/library/:id`).",
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)


class EventListView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Events"],
        summary="List Tech Events & Registration Status",
        description="Returns active PDP events with live `registeredCount` and whether the current student is already registered.",
        responses={200: EventSerializer(many=True)},
    )
    def get(self, request):
        events = selectors.get_events_for_student(request.user)
        return Response(EventSerializer(events, many=True).data)


class EventRegisterView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Events"],
        summary="Register for an Event",
        description="Atomically registers the authenticated student for a free event and sends a WebSocket confirmation.",
        request=None,
        responses={201: dict},
    )
    def post(self, request, event_id: int):
        reg = services.register_for_event(user=request.user, event_id=event_id)
        registered_count = reg.event.registrations.count()
        return Response(
            {
                "event_id": reg.event_id,
                "isRegistered": True,
                "registeredCount": registered_count,
            },
            status=status.HTTP_201_CREATED,
        )


class VacancyListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = VacancySerializer

    def get_queryset(self):
        return selectors.get_active_vacancies(search=self.request.GET.get("search"))

    @extend_schema(
        tags=["Vacancies"],
        summary="List Paginated Job & Internship Vacancies",
        description="Supports infinite-scroll pagination (`?page=1&page_size=5`) returning `has_more`, `total_pages`, and `results`.",
        parameters=[
            OpenApiParameter("page", OpenApiTypes.INT, description="Page number (default 1)"),
            OpenApiParameter("page_size", OpenApiTypes.INT, description="Items per page (default 10, frontend uses 5)"),
            OpenApiParameter("search", OpenApiTypes.STR, description="Filter by vacancy title or company"),
        ],
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)
