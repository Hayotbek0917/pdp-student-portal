"""Idempotent management command to seed realistic PDP Student Portal demo data."""

from datetime import date, time, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.academics.models import (
    AttendanceRecord,
    Branch,
    Course,
    ExternalTask,
    ExtraLessonBooking,
    GradeRecord,
    Group,
    Homework,
    HomeworkSubmission,
    Lesson,
    LessonProgress,
    Module,
    ScheduleSlot,
    WeeklyStudyActivity,
)
from apps.assessments.models import MockModule, MockQuestion, TrialQuestion
from apps.communication.models import (
    ChatMessage,
    ChatParticipant,
    ChatRoom,
    Notification,
)
from apps.content.models import Event, LibraryResource, ServiceItem, Vacancy
from apps.finance.models import PaymentTransaction
from apps.gamification.models import (
    Certificate,
    CoinTransaction,
    MiniGame,
    MiniGameProgress,
    ShopCategory,
    ShopProduct,
)
from apps.users.constants import UserRole
from apps.users.models import ParentContact, Referral, StudentProfile, TeacherProfile, User


class Command(BaseCommand):
    help = "Seeds PostgreSQL with realistic PDP Student Portal data matching the frontend."

    @transaction.atomic
    def handle(self, *args, **options):
        self.stdout.write("Seeding PDP Student Portal database...")

        # 1. Branches
        sergeli, _ = Branch.objects.get_or_create(
            name="PDP Academy — Sergeli filiali",
            defaults={"address": "Sergeli tumani, Yangi Sergeli 12", "city": "Toshkent"},
        )
        chilonzor, _ = Branch.objects.get_or_create(
            name="PDP Academy — Chilonzor filiali",
            defaults={"address": "Chilonzor tumani, Bunyodkor 42", "city": "Toshkent"},
        )
        yunusobod, _ = Branch.objects.get_or_create(
            name="PDP Academy — Yunusobod filiali",
            defaults={"address": "Yunusobod tumani, Amir Temur 107", "city": "Toshkent"},
        )

        # 2. Staff Users (scaffolded roles for upcoming panels)
        main_teacher, created = User.objects.get_or_create(
            phone="+998901112233",
            defaults={
                "full_name": "Sardorbek Alimov",
                "email": "sardor.alimov@pdp.uz",
                "role": UserRole.MAIN_TEACHER,
            },
        )
        if created:
            main_teacher.set_password("Teacher123!")
            main_teacher.save()

        support_teacher, created = User.objects.get_or_create(
            phone="+998902223344",
            defaults={
                "full_name": "Dilshod Rahimov",
                "email": "dilshod.rahimov@pdp.uz",
                "role": UserRole.SUPPORT_TEACHER,
            },
        )
        if created:
            support_teacher.set_password("Support123!")
            support_teacher.save()

        TeacherProfile.objects.get_or_create(
            user=main_teacher,
            defaults={
                "branch": chilonzor,
                "role_title": "Senior Frontend & Backend Mentor",
                "specialization": "React, TypeScript, Django",
                "city": "Toshkent, Chilonzor",
                "telegram": "@sardor_alimov",
            },
        )
        TeacherProfile.objects.get_or_create(
            user=support_teacher,
            defaults={
                "branch": chilonzor,
                "role_title": "Support Mentor",
                "specialization": "Frontend, JavaScript, React",
                "city": "Toshkent, Chilonzor",
                "telegram": "@dilshod_support",
            },
        )

        # 3. Courses & Group
        frontend_course, _ = Course.objects.get_or_create(
            slug="frontend-development",
            defaults={
                "title": "Frontend Development",
                "total_modules": 12,
                "description": "React, TypeScript, Tailwind CSS va zamonaviy web arxitektura.",
            },
        )

        group_n32, _ = Group.objects.get_or_create(
            name="Frontend N32",
            defaults={
                "course": frontend_course,
                "branch": chilonzor,
                "main_teacher": main_teacher,
                "support_teacher": support_teacher,
                "room": "Xona 302",
                "schedule_text": "Du-Chor-Ju · 19:00",
                "next_lesson_title": "React · State management",
                "next_lesson_at": timezone.now() + timedelta(days=2),
            },
        )
        if not group_n32.room:
            group_n32.room = "Xona 302"
            group_n32.save(update_fields=["room"])

        for wd in (0, 2, 4):
            ScheduleSlot.objects.get_or_create(
                group=group_n32,
                weekday=wd,
                start_time=time(19, 0),
                defaults={"end_time": time(21, 0), "room": "Xona 302"},
            )

        # 4. Primary Demo Student (Azizbek Karimov) + Peers for Leaderboard
        student, created = User.objects.get_or_create(
            phone="+998901234567",
            defaults={
                "full_name": "Azizbek Karimov",
                "email": "azizbek.karimov@pdp.uz",
                "role": UserRole.STUDENT,
            },
        )
        if created:
            student.set_password("Password123!")
            student.save()

        profile, _ = StudentProfile.objects.get_or_create(
            user=student,
            defaults={
                "branch": chilonzor,
                "group": group_n32,
                "role_title": "Frontend · Junior",
                "bio": "Frontend dasturlash va UI/UX dizaynga qiziquvchi PDP talabasi.",
                "city": "Toshkent",
                "location": "Toshkent, Chilonzor",
                "birth_date": date(2000, 3, 15),
                "backup_email": "azizbek.backup@gmail.com",
                "telegram": "@azizbek_k",
                "skills": ["React", "TypeScript", "Tailwind CSS", "Next.js", "Git"],
                "coins": 2450,
                "points": 12840,
                "level": 8,
                "streak_days": 14,
                "rating_delta": 3,
                "rank_label": "Junior",
                "active_days_count": 48,
                "completed_courses_count": 8,
                "balance_uzs": Decimal("1450000.00"),
                "upcoming_exam_date": timezone.localdate() + timedelta(days=21),
            },
        )

        peers_data = [
            ("+998903334455", "Madina Usmonova", "Frontend · Middle", 14280, 3100, 62, chilonzor),
            ("+998904445566", "Javohir Toshmatov", "Backend · Junior", 13650, 2800, 55, chilonzor),
            ("+998905556677", "Sarvarbek Qodirov", "UI/UX · Junior", 11900, 1950, 44, sergeli),
            ("+998906667788", "Malika Nazarova", "Mobile · Junior", 11200, 1700, 41, yunusobod),
        ]
        peer_users = []
        for phone, name, role_title, pts, coins, days, br in peers_data:
            u, u_created = User.objects.get_or_create(
                phone=phone,
                defaults={"full_name": name, "role": UserRole.STUDENT},
            )
            if u_created:
                u.set_password("Password123!")
                u.save()
            StudentProfile.objects.get_or_create(
                user=u,
                defaults={
                    "branch": br,
                    "group": group_n32,
                    "role_title": role_title,
                    "points": pts,
                    "coins": coins,
                    "active_days_count": days,
                },
            )
            peer_users.append(u)

        ParentContact.objects.get_or_create(
            student=student,
            relation=ParentContact.Relation.FATHER,
            phone="+998909998877",
            defaults={"full_name": "Karimov Baxtiyor", "is_primary": True},
        )
        ParentContact.objects.get_or_create(
            student=student,
            relation=ParentContact.Relation.MOTHER,
            phone="+998909998866",
            defaults={"full_name": "Karimova Dilfuza", "is_primary": False},
        )

        # 5. Modules & Lessons
        mod8, _ = Module.objects.get_or_create(
            course=frontend_course,
            order=8,
            defaults={"title": "React & State Management"},
        )
        lessons_seed = [
            (1, "8.1", "8.1 — Component Lifecycle & Hooks", "useEffect, custom hooks", LessonProgress.Status.DONE, Lesson.LessonStatus.DONE, 100),
            (2, "8.2", "8.2 — Context API & Zustand", "Global state boshqaruvi", LessonProgress.Status.DONE, Lesson.LessonStatus.DONE, 100),
            (3, "8.3", "8.3 — REST API & TanStack Query", "Server state va caching", LessonProgress.Status.CONTINUE, Lesson.LessonStatus.CURRENT, 68),
            (4, "8.4", "8.4 — React Router & Code Splitting", "Lazy loading", LessonProgress.Status.START, Lesson.LessonStatus.UPCOMING, 0),
            (5, "8.5", "8.5 — WebSockets bilan Real-Time UI", "Chat va Notificationlar", LessonProgress.Status.LOCKED, Lesson.LessonStatus.UPCOMING, 0),
        ]
        for order, num, title, sub, l_status, t_status, pct in lessons_seed:
            lesson, _ = Lesson.objects.get_or_create(
                module=mod8,
                order=order,
                defaults={
                    "lesson_number": num,
                    "title": title,
                    "subtitle": sub,
                    "duration_minutes": 60,
                    "status": t_status,
                    "is_published": True,
                    "published_at": timezone.now(),
                    "created_by": main_teacher,
                },
            )
            LessonProgress.objects.get_or_create(
                student=student,
                lesson=lesson,
                defaults={"status": l_status, "progress_percent": pct, "activity_logged": l_status == LessonProgress.Status.DONE},
            )

        # 6. Homeworks & External Tasks
        hw1, _ = Homework.objects.get_or_create(
            group=group_n32,
            title="8.3 — REST API",
            defaults={
                "subject": "REST API",
                "description": "Axios va TanStack Query yordamida student portal API integratsiyasi.",
                "deadline": timezone.now() + timedelta(days=3),
            },
        )
        HomeworkSubmission.objects.get_or_create(
            homework=hw1,
            student=student,
            defaults={"status": HomeworkSubmission.Status.PENDING, "progress": 68},
        )
        hw2, _ = Homework.objects.get_or_create(
            group=group_n32,
            title="8.1 — Custom Hooks",
            defaults={
                "subject": "React Hooks",
                "description": "useDebounce va useLocalStorage hooklarini TypeScript da yozing.",
                "deadline": timezone.now() - timedelta(days=2),
            },
        )
        HomeworkSubmission.objects.get_or_create(
            homework=hw2,
            student=student,
            defaults={
                "status": HomeworkSubmission.Status.CHECKED,
                "progress": 100,
                "score": 95,
            },
        )

        for title, diff, link in [
            ("Two Sum (LeetCode #1)", ExternalTask.Difficulty.EASY, "https://leetcode.com/problems/two-sum/"),
            ("Valid Parentheses (LeetCode #20)", ExternalTask.Difficulty.MEDIUM, "https://leetcode.com/problems/valid-parentheses/"),
            ("Debounce Implementation", ExternalTask.Difficulty.MEDIUM, "https://bigfrontend.dev/problem/implement-basic-debounce"),
        ]:
            ExternalTask.objects.get_or_create(
                course=frontend_course,
                title=title,
                defaults={"difficulty": diff, "link": link},
            )

        # 7. Attendance, Grades & Weekly Activity
        today = timezone.localdate()
        for u in [student, *peer_users]:
            AttendanceRecord.objects.get_or_create(
                student=u,
                group=group_n32,
                date=today,
                defaults={"status": AttendanceRecord.Status.PRESENT},
            )
            GradeRecord.objects.get_or_create(
                student=u,
                group=group_n32,
                title="8-modul imtihoni",
                recorded_date=today,
                defaults={
                    "score": 92 if u == student else 88,
                    "medal": GradeRecord.Medal.GOLD if u == peer_users[0] else GradeRecord.Medal.SILVER if u == student else "",
                },
            )

        start_week = today - timedelta(days=today.weekday())
        for idx, hrs in enumerate([2.0, 4.0, 3.0, 5.0, 4.5, 8.0, 3.0]):
            WeeklyStudyActivity.objects.get_or_create(
                student=student,
                date=start_week + timedelta(days=idx),
                defaults={"hours": Decimal(str(hrs))},
            )

        # 8. Extra Lesson Bookings
        ExtraLessonBooking.objects.get_or_create(
            student=student,
            mentor=support_teacher,
            date=today + timedelta(days=2),
            time_slot="16:00",
            defaults={
                "topic": "TanStack Query & Optimistic Updates",
                "status": ExtraLessonBooking.Status.CONFIRMED,
            },
        )
        ExtraLessonBooking.objects.get_or_create(
            student=student,
            mentor=support_teacher,
            date=today - timedelta(days=5),
            time_slot="14:30",
            defaults={
                "topic": "TypeScript Generics takrorlash",
                "status": ExtraLessonBooking.Status.COMPLETED,
            },
        )

        # 9. Mini-Games, Coin Transactions, Shop & Certificates
        games_seed = [
            ("Duel", "Guruhdoshlar bilan 1v1 tezkor savol-javob bellashuvi", "Swords", 50, "O'rta", 0.72),
            ("Tezkor Savol", "60 soniya ichida maksimal savollarga javob bering", "Puzzle", 20, "Oson", 0.88),
            ("Kod Jangi", "Algoritmik masalalarni tez va to'g'ri yeching", "Gamepad2", 100, "Qiyin", 0.45),
        ]
        for title, desc, icon, reward, diff, prog in games_seed:
            g, _ = MiniGame.objects.get_or_create(
                title=title,
                defaults={
                    "description": desc,
                    "icon": icon,
                    "reward_coins": reward,
                    "difficulty": diff,
                },
            )
            MiniGameProgress.objects.get_or_create(student=student, game=g, defaults={"progress": prog})

        if not CoinTransaction.objects.filter(student=student).exists():
            CoinTransaction.objects.create(
                student=student,
                amount=180,
                balance_after=profile.coins,
                source=CoinTransaction.Source.GAME,
                reason="Bugungi mini-o'yinlar va faollik bonusi",
            )

        cat_clothes, _ = ShopCategory.objects.get_or_create(slug="kiyimlar", defaults={"name": "Kiyimlar"})
        cat_acc, _ = ShopCategory.objects.get_or_create(slug="aksessuarlar", defaults={"name": "Aksessuarlar"})
        cat_tech, _ = ShopCategory.objects.get_or_create(slug="texnika", defaults={"name": "Texnika"})

        for title, cat, price in [
            ("PDP Oversize Hoodie", cat_clothes, 1200),
            ("PDP Developer T-Shirt", cat_clothes, 750),
            ("PDP Termokrujka", cat_acc, 450),
            ("PDP Mechanical Keyboard", cat_tech, 3200),
        ]:
            ShopProduct.objects.get_or_create(
                title=title,
                defaults={
                    "category": cat,
                    "price_coins": price,
                    "available_sizes": ["XS", "S", "M", "L", "XL"],
                    "stock": 15,
                    "description": f"Rasmiy {title} — PDP Academy talabalar do'koni.",
                },
            )

        Certificate.objects.get_or_create(
            student=student,
            title="Foundation C++",
            defaults={"progress": 100, "issued_at": date(2025, 6, 15)},
        )
        Certificate.objects.get_or_create(
            student=student,
            title="Frontend React & TypeScript",
            defaults={"progress": 66},
        )

        # 10. Library, Events, Vacancies, Services
        import json
        from pathlib import Path

        from apps.content.library_catalog import ALL_BOOKS, CATEGORY_LABELS

        covers_file = Path(__file__).resolve().parents[3] / "content" / "library_covers.json"
        book_covers = (
            json.loads(covers_file.read_text(encoding="utf-8"))
            if covers_file.exists()
            else {}
        )

        for title, author, rtype, meta, in_stock in [
            ("PDP Podcast #14 — Senior Engineering", "PDP Media", "podcast", "42 daqiqa", True),
            ("Clean Architecture in React", "PDP Video", "video", "18 dars", True),
        ]:
            LibraryResource.objects.get_or_create(
                title=title,
                defaults={
                    "author": author,
                    "resource_type": rtype,
                    "meta": meta,
                    "in_stock": in_stock,
                    "stock_count": 6 if in_stock else 0,
                },
            )

        for entry in ALL_BOOKS:
            img_url = book_covers.get(entry["title"], "")
            LibraryResource.objects.update_or_create(
                title=entry["title"],
                defaults={
                    "author": entry["author"],
                    "resource_type": "book",
                    "meta": f"{entry['year']} · {CATEGORY_LABELS[entry['category']]}",
                    "description": entry["summary"],
                    "image_url": img_url if len(img_url) <= 200 else "",
                    "in_stock": True,
                    "stock_count": 6,
                },
            )

        Event.objects.get_or_create(
            ticket_code="№379955",
            defaults={
                "title": "System Design & Highload Architecture",
                "event_type": "Master-klass",
                "event_date": today + timedelta(days=7),
                "time_range": "15:00 - 17:00",
                "location": "PDP University Main Hall",
                "speaker": "Sardorbek Alimov",
                "is_free": True,
            },
        )
        Event.objects.get_or_create(
            ticket_code="№112233",
            defaults={
                "title": "Frontend Career Day 2026",
                "event_type": "Konferensiya",
                "event_date": today + timedelta(days=14),
                "time_range": "11:00 - 16:00",
                "location": "PDP Academy Chilonzor",
                "speaker": "HR & Tech Leads",
                "is_free": True,
            },
        )

        for i in range(1, 13):
            Vacancy.objects.get_or_create(
                title=f"Junior/Middle Frontend Developer #{i}",
                defaults={
                    "company": f"Tech Partner {i} LLC",
                    "salary": "$600 - $1,500",
                    "link": "https://hh.ru",
                },
            )

        services_seed = [
            ("Sinov suhbati", "Пробное собеседование", "Trial Interview", "Texnik suhbatga tayyorlaning", "Подготовка к техсобеседованию", "Prepare for technical interviews", "MessageSquare", "/exam", 1),
            ("PDP Do'kon", "PDP Магазин", "PDP Shop", "Tangalarni sovg'alarga almashtiring", "Обменяйте монеты на мерч", "Redeem coins for merch", "ShoppingBag", "/shop", 2),
            ("Sertifikatlar", "Сертификаты", "Certificates", "Kurs sertifikatlarini yuklab oling", "Скачайте сертификаты курса", "Download course certificates", "Award", "/profile", 3),
            ("Tadbirlar", "События", "Events", "Bepul master-klass va konferensiyalar", "Бесплатные мастер-классы", "Free masterclasses & meetups", "Award", "/events", 4),
            ("Do'stni taklif qilish", "Пригласить друга", "Invite a Friend", "Har bir do'stingiz uchun bonus oling", "Получайте бонус за каждого друга", "Earn rewards for inviting friends", "Users", "/invite-friend", 5),
        ]
        for tuz, tru, ten, duz, dru, den, icon, link, order in services_seed:
            ServiceItem.objects.get_or_create(
                order=order,
                defaults={
                    "title_uz": tuz,
                    "title_ru": tru,
                    "title_en": ten,
                    "description_uz": duz,
                    "description_ru": dru,
                    "description_en": den,
                    "icon": icon,
                    "link": link,
                },
            )

        # 11. Finance & Referrals
        if not PaymentTransaction.objects.filter(student=student).exists():
            PaymentTransaction.objects.create(
                reference_code="TRX-8821",
                student=student,
                amount_uzs=Decimal("150000.00"),
                direction=PaymentTransaction.Direction.IN,
                method=PaymentTransaction.Method.CLICK,
                status=PaymentTransaction.Status.SUCCESS,
                description="Click orqali balans to'ldirildi",
                paid_at=timezone.now() - timedelta(days=3),
            )
            PaymentTransaction.objects.create(
                reference_code="INV-2026-001",
                student=student,
                amount_uzs=Decimal("1500000.00"),
                direction=PaymentTransaction.Direction.OUT,
                method=PaymentTransaction.Method.COURSE_FEE,
                status=PaymentTransaction.Status.PAID,
                description="Frontend N32 oylik kurs to'lovi",
                paid_at=timezone.now() - timedelta(days=10),
            )

        Referral.objects.get_or_create(
            inviter=student,
            phone="+998909876543",
            defaults={
                "first_name": "Jasur",
                "last_name": "Karimov",
                "direction": "Backend",
                "status": Referral.Status.JOINED,
                "reward_uzs": Decimal("100000.00"),
            },
        )

        # 12. Assessments (Mock Exams & Trial Questions)
        mock_mod, _ = MockModule.objects.get_or_create(
            course=frontend_course,
            key="m1",
            defaults={
                "group": group_n32,
                "order": 1,
                "title": "React & TypeScript Architecture",
                "subtitle": "Hooks, state va API integratsiya",
                "duration_minutes": 45,
                "is_unlocked": True,
                "created_by": main_teacher,
            },
        )
        MockQuestion.objects.get_or_create(
            module=mock_mod,
            order=1,
            defaults={
                "heading": "useEffect va custom hooklar qanday ishlaydi?",
                "subtitle": "Dependency array va cleanup funksiyasi",
                "body": "React component lifecycle da useEffect qachon ishga tushadi va memory leak oldini olish uchun nima qilinadi?",
                "code_snippet": "useEffect(() => {\n  const id = setInterval(tick, 1000);\n  return () => clearInterval(id);\n}, []);",
                "created_by": main_teacher,
            },
        )
        from apps.assessments.trial_questions_catalog import ALL_TRIAL_QUESTIONS

        for entry in ALL_TRIAL_QUESTIONS:
            TrialQuestion.objects.update_or_create(
                course=frontend_course,
                tier=entry["tier"],
                title=entry["title"],
                defaults={
                    "order": entry["order"],
                    "level": entry["level"],
                    "stat": entry["stat"],
                    "short_answer": entry["short_answer"],
                    "code_example": entry["code_example"],
                    "tip": entry["tip"],
                    "created_by": main_teacher,
                },
            )

        # 13. Real-time Chat & Notifications
        if not ChatRoom.objects.filter(participants=student, room_type=ChatRoom.RoomType.DIRECT).exists():
            room = ChatRoom.objects.create(title="Dilshod Rahimov (Support)", room_type=ChatRoom.RoomType.DIRECT)
            ChatParticipant.objects.create(room=room, user=student)
            ChatParticipant.objects.create(room=room, user=support_teacher)
            ChatMessage.objects.create(
                room=room,
                sender=support_teacher,
                text="Assalomu alaykum Azizbek! 8.3 uyga vazifada savol bo'lsa bemalol yozing.",
            )
        group_room, gr_created = ChatRoom.objects.get_or_create(
            group=group_n32,
            room_type=ChatRoom.RoomType.GROUP,
            defaults={"title": f"P37 ({group_n32.name})"},
        )
        for member in (main_teacher, support_teacher, student, *peer_users):
            ChatParticipant.objects.get_or_create(room=group_room, user=member)
        if gr_created:
            ChatMessage.objects.create(
                room=group_room,
                sender=main_teacher,
                text="Hammaga salom! Bugungi video dars portalga yuklandi.",
            )

        if not Notification.objects.filter(recipient=student).exists():
            Notification.objects.create(
                recipient=student,
                title="Qo'shimcha dars tasdiqlandi",
                description="Dilshod Rahimov bilan qo'shimcha darsingiz tasdiqlandi.",
                notif_type=Notification.NotificationType.SUCCESS,
                is_read=False,
            )
            Notification.objects.create(
                recipient=student,
                title="Uyga vazifa muddati yaqinlashmoqda",
                description="8.3 — REST API topshirig'ini yakunlashni unutmang.",
                notif_type=Notification.NotificationType.WARNING,
                is_read=False,
            )

        self.stdout.write(self.style.SUCCESS("Seed complete! Demo student: +998901234567 / Password123!"))
