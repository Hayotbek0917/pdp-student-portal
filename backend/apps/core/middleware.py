"""Middleware for resolving requested portal UI language (`uz` | `ru` | `en`)."""

from django.utils import translation

SUPPORTED_LANGS = {"uz", "ru", "en"}


def _parse_accept_language(header_value: str) -> str:
    """Parse Accept-Language honoring `;q=` quality weights."""
    candidates: list[tuple[float, str]] = []
    for raw_item in (header_value or "").split(","):
        item = raw_item.strip()
        if not item:
            continue
        parts = [p.strip() for p in item.split(";")]
        lang_tag = parts[0].split("-")[0].lower()
        if lang_tag == "eng":
            lang_tag = "en"
        quality = 1.0
        for param in parts[1:]:
            if param.startswith("q="):
                try:
                    quality = float(param[2:])
                except ValueError:
                    quality = 0.0
        if lang_tag in SUPPORTED_LANGS and quality > 0:
            candidates.append((quality, lang_tag))
    if not candidates:
        return "uz"
    candidates.sort(key=lambda pair: pair[0], reverse=True)
    return candidates[0][1]


class RequestLanguageMiddleware:
    """Resolve `request.portal_lang` from `?lang=` query param or `Accept-Language` header."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        query_lang = request.GET.get("lang")
        if query_lang:
            short = query_lang.split("-")[0].strip().lower()
            if short == "eng":
                short = "en"
            lang = short if short in SUPPORTED_LANGS else "uz"
        else:
            lang = _parse_accept_language(request.headers.get("Accept-Language", ""))

        previous_lang = translation.get_language()
        request.portal_lang = lang
        translation.activate(lang)
        try:
            response = self.get_response(request)
            response["Content-Language"] = lang
            return response
        finally:
            if previous_lang:
                translation.activate(previous_lang)
            else:
                translation.deactivate()
