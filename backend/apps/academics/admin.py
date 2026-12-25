from django.contrib import admin

from apps.academics.models import (
    AttendanceRecord,
    Branch,
    Course,
    ExternalTask,
    ExternalTaskCompletion,
    ExtraLessonBooking,
    GradeRecord,
    Group,
    Homework,
    HomeworkSubmission,
    Lesson,
    LessonMaterial,
    LessonProgress,
    Module,
    ParentNotification,
    ScheduleSlot,
    WeeklyStudyActivity,
)


@admin.register(Branch)
class BranchAdmin(admin.ModelAdmin):
    list_display = ("name", "city", "is_active")
    list_filter = ("city", "is_active")
    search_fields = ("name", "address")


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "total_modules")
    prepopulated_fields = {"slug": ("title",)}
    search_fields = ("title",)


@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ("name", "course", "branch", "main_teacher", "support_teacher", "is_active")
    list_filter = ("branch", "course", "is_active")
    search_fields = ("name",)
    raw_id_fields = ("main_teacher", "support_teacher")


@admin.register(Module)
class ModuleAdmin(admin.ModelAdmin):
    list_display = ("course", "order", "title")
    list_filter = ("course",)
    ordering = ("course", "order")


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ("module", "order", "lesson_number", "title", "status", "is_published", "duration_minutes")
    list_filter = ("module__course", "status", "is_published")
    search_fields = ("title", "lesson_number")


@admin.register(LessonMaterial)
class LessonMaterialAdmin(admin.ModelAdmin):
    list_display = ("title", "lesson", "material_type", "file_size")
    list_filter = ("material_type",)
    search_fields = ("title", "lesson__title")


@admin.register(ScheduleSlot)
class ScheduleSlotAdmin(admin.ModelAdmin):
    list_display = ("group", "weekday", "start_time", "end_time", "room", "is_active")
    list_filter = ("weekday", "is_active", "group")


@admin.register(LessonProgress)
class LessonProgressAdmin(admin.ModelAdmin):
    list_display = ("student", "lesson", "status", "progress_percent")
    list_filter = ("status",)
    raw_id_fields = ("student", "lesson")


@admin.register(Homework)
class HomeworkAdmin(admin.ModelAdmin):
    list_display = ("title", "group", "subject", "deadline", "max_score")
    list_filter = ("group",)
    search_fields = ("title", "subject")


@admin.register(HomeworkSubmission)
class HomeworkSubmissionAdmin(admin.ModelAdmin):
    list_display = ("homework", "student", "status", "score", "submitted_at")
    list_filter = ("status",)
    raw_id_fields = ("student",)


@admin.register(ExternalTask)
class ExternalTaskAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "platform", "difficulty", "coin_reward")
    list_filter = ("platform", "difficulty", "course")


@admin.register(ExternalTaskCompletion)
class ExternalTaskCompletionAdmin(admin.ModelAdmin):
    list_display = ("task", "student", "completed_at")
    raw_id_fields = ("task", "student")


@admin.register(ParentNotification)
class ParentNotificationAdmin(admin.ModelAdmin):
    list_display = ("student", "parent", "group", "template_code", "delivery_status", "sent_at")
    list_filter = ("delivery_status", "template_code", "group")
    search_fields = ("student__full_name", "message")


@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ("student", "group", "date", "status")
    list_filter = ("status", "group", "date")
    raw_id_fields = ("student",)


@admin.register(GradeRecord)
class GradeRecordAdmin(admin.ModelAdmin):
    list_display = ("student", "group", "title", "score", "medal", "recorded_date")
    list_filter = ("group", "medal", "recorded_date")
    raw_id_fields = ("student",)


@admin.register(ExtraLessonBooking)
class ExtraLessonBookingAdmin(admin.ModelAdmin):
    list_display = ("student", "mentor", "date", "time_slot", "status")
    list_filter = ("status", "date")
    raw_id_fields = ("student", "mentor")


@admin.register(WeeklyStudyActivity)
class WeeklyStudyActivityAdmin(admin.ModelAdmin):
    list_display = ("student", "date", "hours")
    list_filter = ("date",)
    raw_id_fields = ("student",)
