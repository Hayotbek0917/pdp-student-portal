from django.contrib import admin

from apps.finance.models import PaymentTransaction


@admin.register(PaymentTransaction)
class PaymentTransactionAdmin(admin.ModelAdmin):
    list_display = ("reference_code", "student", "direction", "method", "amount_uzs", "status", "created_at")
    list_filter = ("direction", "method", "status")
    search_fields = ("reference_code", "student__phone", "student__full_name")
    raw_id_fields = ("student",)
