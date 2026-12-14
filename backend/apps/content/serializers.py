"""Serializers for Dashboard, Library, Events, and Vacancies."""

from rest_framework import serializers

from apps.content.models import Event, LibraryResource, Vacancy


class LibraryResourceSerializer(serializers.ModelSerializer):
    inStock = serializers.BooleanField(source="in_stock", read_only=True)
    image = serializers.URLField(source="image_url", read_only=True)

    class Meta:
        model = LibraryResource
        fields = [
            "id",
            "title",
            "author",
            "resource_type",
            "meta",
            "image",
            "inStock",
            "stock_count",
            "description",
            "resource_url",
        ]


class EventSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(read_only=True)
    code = serializers.CharField(source="ticket_code", read_only=True)
    type = serializers.CharField(source="event_type", read_only=True)
    date = serializers.SerializerMethodField()
    time = serializers.CharField(source="time_range", read_only=True)
    image = serializers.URLField(source="image_url", read_only=True)
    registeredCount = serializers.IntegerField(source="registered_count", read_only=True, default=0)
    isRegistered = serializers.BooleanField(source="is_registered", read_only=True, default=False)

    class Meta:
        model = Event
        fields = [
            "id",
            "code",
            "title",
            "type",
            "date",
            "time",
            "location",
            "speaker",
            "image",
            "is_free",
            "capacity",
            "registeredCount",
            "isRegistered",
        ]

    def get_date(self, obj: Event) -> str:
        return obj.event_date.strftime("%d-%B, %Y")


class VacancySerializer(serializers.ModelSerializer):
    class Meta:
        model = Vacancy
        fields = ["id", "title", "company", "salary", "link"]


class DashboardDataSerializer(serializers.Serializer):
    student = serializers.DictField()
    stats = serializers.DictField()
    level = serializers.IntegerField()
    streak = serializers.IntegerField()
    coins = serializers.IntegerField()
    rank = serializers.CharField()
    name = serializers.CharField()
    role = serializers.CharField()
    homework = serializers.DictField()
    upcomingLesson = serializers.DictField()
    groupLeaders = serializers.ListField(child=serializers.DictField())
    coinProgress = serializers.DictField()
    miniGames = serializers.ListField(child=serializers.DictField())
    weeklyActivity = serializers.ListField(child=serializers.DictField())
    library = serializers.ListField(child=serializers.DictField())
    services = serializers.ListField(child=serializers.DictField())
