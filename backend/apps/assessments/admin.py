from django.contrib import admin

from apps.assessments.models import (
    MockAttempt,
    MockModule,
    MockQuestion,
    TrialQuestion,
    TrialQuestionProgress,
)


class MockQuestionInline(admin.TabularInline):
    model = MockQuestion
    extra = 0


@admin.register(MockModule)
class MockModuleAdmin(admin.ModelAdmin):
    list_display = ("order", "title", "course", "group", "duration_minutes", "is_unlocked")
    list_filter = ("course", "is_unlocked")
    search_fields = ("title", "subtitle")
    inlines = [MockQuestionInline]


@admin.register(MockQuestion)
class MockQuestionAdmin(admin.ModelAdmin):
    list_display = ("module", "order", "heading")
    list_filter = ("module__course",)
    search_fields = ("heading", "body")


@admin.register(MockAttempt)
class MockAttemptAdmin(admin.ModelAdmin):
    list_display = ("student", "module", "status", "score", "started_at", "finished_at")
    list_filter = ("status", "module")
    search_fields = ("student__full_name", "student__phone")


@admin.register(TrialQuestion)
class TrialQuestionAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "tier", "order", "level")
    list_filter = ("course", "tier")
    search_fields = ("title", "short_answer")


@admin.register(TrialQuestionProgress)
class TrialQuestionProgressAdmin(admin.ModelAdmin):
    list_display = ("student", "question", "is_learned", "learned_at")
    list_filter = ("is_learned",)
