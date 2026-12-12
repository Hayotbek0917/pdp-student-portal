"""User role constants designed for future panel separation."""

from django.db import models


class UserRole(models.TextChoices):
    STUDENT = "student", "Student"
    SUPPORT_TEACHER = "support_teacher", "Support Teacher"
    MAIN_TEACHER = "main_teacher", "Main Teacher"
    ADMIN = "admin", "Administrator"
    DIRECTOR = "director", "Director"
