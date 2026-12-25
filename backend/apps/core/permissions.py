"""Extensible RBAC permissions ready for Student, Teacher, Admin, and Director panels."""

from rest_framework.permissions import BasePermission

from apps.users.constants import UserRole


class HasRole(BasePermission):
    """Allow access only to authenticated users holding one of `allowed_roles`."""

    allowed_roles: tuple[str, ...] = ()

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser:
            return True
        return user.role in self.allowed_roles


class IsStudent(HasRole):
    allowed_roles = (UserRole.STUDENT,)


class IsSupportTeacher(HasRole):
    allowed_roles = (UserRole.SUPPORT_TEACHER,)


class IsMainTeacher(HasRole):
    allowed_roles = (UserRole.MAIN_TEACHER,)


class IsTeacher(HasRole):
    """Allow access to either main teachers or support teachers."""

    allowed_roles = (UserRole.MAIN_TEACHER, UserRole.SUPPORT_TEACHER)


class IsAdminRole(HasRole):
    allowed_roles = (UserRole.ADMIN,)


class IsDirector(HasRole):
    allowed_roles = (UserRole.DIRECTOR,)


class IsPortalStaff(HasRole):
    allowed_roles = (
        UserRole.SUPPORT_TEACHER,
        UserRole.MAIN_TEACHER,
        UserRole.ADMIN,
        UserRole.DIRECTOR,
    )


class IsGroupTeacher(BasePermission):
    """Object-level check ensuring teacher is assigned as main or support teacher of the group."""

    def has_object_permission(self, request, view, obj) -> bool:
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser:
            return True
        group = obj if hasattr(obj, "main_teacher_id") else getattr(obj, "group", None)
        if group is None:
            return False
        return user.id in (group.main_teacher_id, group.support_teacher_id)


class IsOwner(BasePermission):
    """Object-level permission verifying `obj.user_id == request.user.id` or `obj.student_id`."""

    def has_object_permission(self, request, view, obj) -> bool:
        if request.user.is_superuser:
            return True
        owner_id = getattr(obj, "user_id", None) or getattr(obj, "student_id", None)
        return owner_id == request.user.id
