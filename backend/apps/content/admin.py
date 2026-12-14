from django.contrib import admin

from apps.content.models import Event, EventRegistration, LibraryResource, ServiceItem, Vacancy


@admin.register(LibraryResource)
class LibraryResourceAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "resource_type", "in_stock", "stock_count")
    list_filter = ("resource_type", "in_stock")
    search_fields = ("title", "author")


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("ticket_code", "title", "event_type", "event_date", "location", "capacity", "is_active")
    list_filter = ("event_type", "is_free", "is_active")
    search_fields = ("ticket_code", "title", "speaker")


@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = ("event", "student", "created_at")
    raw_id_fields = ("student",)


@admin.register(Vacancy)
class VacancyAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "salary", "is_active", "created_at")
    list_filter = ("is_active",)
    search_fields = ("title", "company")


@admin.register(ServiceItem)
class ServiceItemAdmin(admin.ModelAdmin):
    list_display = ("order", "title_uz", "icon", "link", "is_active")
    list_filter = ("is_active",)
    ordering = ("order",)
