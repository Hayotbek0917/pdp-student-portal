from django.urls import path

from apps.content.views import (
    DashboardView,
    EventListView,
    EventRegisterView,
    LibraryDetailView,
    LibraryListView,
    VacancyListView,
)

urlpatterns = [
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("library/", LibraryListView.as_view(), name="library-list"),
    path("library/<int:pk>/", LibraryDetailView.as_view(), name="library-detail"),
    path("events/", EventListView.as_view(), name="events-list"),
    path("events/<int:event_id>/register/", EventRegisterView.as_view(), name="event-register"),
    path("vacancies/", VacancyListView.as_view(), name="vacancies-list"),
]
