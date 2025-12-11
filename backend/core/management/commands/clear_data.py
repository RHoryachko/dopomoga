from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import City, Skill, Interest
from organizations.models import Organization
from opportunities.models import Opportunity
from applications.models import Application

User = get_user_model()


class Command(BaseCommand):
    help = 'Очищає базу даних від тестових даних (крім суперкористувачів)'

    def add_arguments(self, parser):
        parser.add_argument(
            '--all',
            action='store_true',
            help='Видалити всі дані включно з базовими (міста, навички, інтереси)',
        )

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING('Початок очищення бази даних...'))

        # Видалення заявок
        applications_count = Application.objects.count()
        Application.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(f'Видалено {applications_count} заявок'))

        # Видалення можливостей
        opportunities_count = Opportunity.objects.count()
        Opportunity.objects.all().delete()
        self.stdout.write(self.style.SUCCESS(f'Видалено {opportunities_count} можливостей'))

        # Видалення організацій та їх користувачів
        organizations = Organization.objects.all()
        org_count = organizations.count()
        for org in organizations:
            org.user.delete()
        self.stdout.write(self.style.SUCCESS(f'Видалено {org_count} організацій та їх користувачів'))

        # Видалення волонтерів (крім суперкористувачів)
        volunteers = User.objects.filter(role='volunteer', is_superuser=False)
        volunteers_count = volunteers.count()
        volunteers.delete()
        self.stdout.write(self.style.SUCCESS(f'Видалено {volunteers_count} волонтерів'))

        # Видалення базових даних (якщо вказано --all)
        if options['all']:
            cities_count = City.objects.count()
            City.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Видалено {cities_count} міст'))

            skills_count = Skill.objects.count()
            Skill.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Видалено {skills_count} навичок'))

            interests_count = Interest.objects.count()
            Interest.objects.all().delete()
            self.stdout.write(self.style.SUCCESS(f'Видалено {interests_count} інтересів'))

        self.stdout.write(self.style.SUCCESS('\n✅ База даних успішно очищена!'))
        if not options['all']:
            self.stdout.write(self.style.WARNING('Примітка: Міста, навички та інтереси залишилися. Використайте --all для повного очищення.'))

