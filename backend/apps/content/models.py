"""Content domain models: Library resources, Events, Vacancies, and Dashboard Services."""

from django.conf import settings
from django.db import models

from apps.core.models import TimeStampedModel


class LibraryResource(TimeStampedModel):
    """Library books, podcasts, and videos matching LibraryPage & Dashboard LibrarySection."""

    class ResourceType(models.TextChoices):
        BOOK = "book", "Book"
        PODCAST = "podcast", "Podcast"
        VIDEO = "video", "Video"

    title = models.CharField(max_length=180)
    author = models.CharField(max_length=120)
    resource_type = models.CharField(
        max_length=16,
        choices=ResourceType.choices,
        default=ResourceType.BOOK,
        db_index=True,
    )
    meta = models.CharField(max_length=120, blank=True, default="")
    image_url = models.URLField(blank=True, default="")
    description = models.TextField(blank=True, default="")
    in_stock = models.BooleanField(default=True)
    stock_count = models.PositiveIntegerField(default=5)
    resource_url = models.URLField(blank=True, default="")

    class Meta:
        db_table = "content_library_resource"
        ordering = ["id"]

    def __str__(self) -> str:
        return self.title


class Event(TimeStampedModel):
    """PDP Tech Events, Masterclasses, and Networking sessions matching EventsPage."""

    ticket_code = models.CharField(max_length=24, unique=True)  # e.g. "№379955"
    title = models.CharField(max_length=200)
    event_type = models.CharField(max_length=64, default="Master-klass")
    event_date = models.DateField(db_index=True)
    time_range = models.CharField(max_length=40, default="15:00 - 17:00")
    location = models.CharField(max_length=180)
    speaker = models.CharField(max_length=140)
    image_url = models.URLField(blank=True, default="")
    is_free = models.BooleanField(default=True)
    capacity = models.PositiveIntegerField(default=500)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "content_event"
        ordering = ["event_date", "id"]

    def __str__(self) -> str:
        return f"{self.ticket_code} — {self.title}"


class EventRegistration(TimeStampedModel):
    """Student registration for an Event."""

    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="registrations")
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="event_registrations",
    )

    class Meta:
        db_table = "content_event_registration"
        unique_together = [("event", "student")]


class Vacancy(TimeStampedModel):
    """Career / internship listing matching VacancyPage infinite-scroll feed."""

    title = models.CharField(max_length=180)
    company = models.CharField(max_length=150, blank=True, default="")
    salary = models.CharField(max_length=100, blank=True, default="")
    link = models.URLField(default="https://hh.ru")
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        db_table = "content_vacancy"
        verbose_name_plural = "Vacancies"
        ordering = ["-created_at", "id"]

    def __str__(self) -> str:
        return f"{self.title} @ {self.company}"


class ServiceItem(TimeStampedModel):
    """Localized Dashboard ServicesCarousel item."""

    title_uz = models.CharField(max_length=120)
    title_ru = models.CharField(max_length=120)
    title_en = models.CharField(max_length=120)
    description_uz = models.CharField(max_length=255)
    description_ru = models.CharField(max_length=255)
    description_en = models.CharField(max_length=255)
    icon = models.CharField(max_length=40, default="FileText")
    link = models.CharField(max_length=120, blank=True, default="")
    order = models.PositiveSmallIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "content_service_item"
        ordering = ["order", "id"]
