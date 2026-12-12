"""Local development settings."""

from .base import *  # noqa: F403

DEBUG = True

# Allow Browsable API alongside JSONRenderer in local development if desired
REST_FRAMEWORK["DEFAULT_RENDERER_CLASSES"] = (  # noqa: F405
    "rest_framework.renderers.JSONRenderer",
    "rest_framework.renderers.BrowsableAPIRenderer",
)
