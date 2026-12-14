"""Middleware for resolving requested portal UI language (`uz` | `ru` | `en`)."""

from django.utils import translation

SUPPORTED_LANGS = {"uz", "ru", "en"}


class RequestLanguageMiddleware:
    """Resolve `request.portal_lang` from `?lang=` query param or `Accept-Language` header."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        raw_lang = (
            request.GET.get("lang")
            or request.headers.get("Accept-Language", "")
            or "uz"
        )
        short = raw_lang.split(",")[0].split("-")[0].strip().lower()
        if short == "eng":
            short = "en"
        lang = short if short in SUPPORTED_LANGS else "uz"
        request.portal_lang = lang
        translation.activate(lang)
        response = self.get_response(request)
        response["Content-Language"] = lang
        return response
