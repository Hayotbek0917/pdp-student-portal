from django.urls import path

from apps.finance.views import InvoiceDetailView, PaymentOverviewView, PaymentTopUpView

urlpatterns = [
    path("payments/", PaymentOverviewView.as_view(), name="payments-overview"),
    path("payments/top-up/", PaymentTopUpView.as_view(), name="payments-top-up"),
    path("payments/<uuid:transaction_id>/invoice/", InvoiceDetailView.as_view(), name="payment-invoice"),
]
