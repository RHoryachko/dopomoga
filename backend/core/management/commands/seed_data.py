from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from core.models import City, Skill, Interest
from organizations.models import Organization
from opportunities.models import Opportunity
from applications.models import Application
import random

User = get_user_model()


class Command(BaseCommand):
    help = 'Заповнює базу даних тестовими даними'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Початок заповнення бази даних...'))

        # Створення міст
        cities = self.create_cities()
        self.stdout.write(self.style.SUCCESS(f'Створено {len(cities)} міст'))

        # Створення навичок
        skills = self.create_skills()
        self.stdout.write(self.style.SUCCESS(f'Створено {len(skills)} навичок'))

        # Створення інтересів
        interests = self.create_interests()
        self.stdout.write(self.style.SUCCESS(f'Створено {len(interests)} інтересів'))

        # Створення користувачів
        volunteers = self.create_volunteers(cities, skills, interests)
        self.stdout.write(self.style.SUCCESS(f'Створено {len(volunteers)} волонтерів'))

        # Створення організацій
        organizations = self.create_organizations(cities)
        self.stdout.write(self.style.SUCCESS(f'Створено {len(organizations)} організацій'))

        # Створення можливостей
        opportunities = self.create_opportunities(organizations, cities, skills, interests)
        self.stdout.write(self.style.SUCCESS(f'Створено {len(opportunities)} можливостей'))

        # Створення заявок
        applications = self.create_applications(volunteers, opportunities)
        self.stdout.write(self.style.SUCCESS(f'Створено {len(applications)} заявок'))

        self.stdout.write(self.style.SUCCESS('\n✅ База даних успішно заповнена!'))

    def create_cities(self):
        """Створення міст"""
        cities_data = [
            'Київ', 'Харків', 'Одеса', 'Дніпро', 'Львів', 'Запоріжжя',
            'Вінниця', 'Полтава', 'Чернівці', 'Миколаїв', 'Луцьк', 'Рівне',
            'Тернопіль', 'Івано-Франківськ', 'Ужгород', 'Хмельницький'
        ]
        
        cities = []
        for city_name in cities_data:
            city, created = City.objects.get_or_create(name=city_name)
            cities.append(city)
        return cities

    def create_skills(self):
        """Створення навичок"""
        skills_data = [
            'Володіння англійською мовою', 'Володіння німецькою мовою',
            'Володіння польською мовою', 'Комп\'ютерна грамотність',
            'Робота з дітьми', 'Робота з людьми похилого віку',
            'Медична допомога', 'Психологічна підтримка',
            'Організація заходів', 'Фотографія', 'Відеозйомка',
            'Графічний дизайн', 'Веб-розробка', 'Соціальні мережі',
            'Бухгалтерія', 'Юриспруденція', 'Переклади',
            'Навчання', 'Тренування', 'Садоводство',
            'Ремонт', 'Кулінарія', 'Музика', 'Малювання'
        ]
        
        skills = []
        for skill_name in skills_data:
            skill, created = Skill.objects.get_or_create(name=skill_name)
            skills.append(skill)
        return skills

    def create_interests(self):
        """Створення інтересів"""
        interests_data = [
            'Освіта', 'Охорона здоров\'я', 'Екологія', 'Соціальна допомога',
            'Культура', 'Спорт', 'Допомога дітям', 'Допомога ветеранам',
            'Допомога переселенцям', 'Допомога тваринам', 'Медицина',
            'Психологія', 'Мистецтво', 'Музика', 'Театр', 'Література',
            'Історія', 'Архітектура', 'Туризм', 'Природа', 'Садоводство',
            'Кулінарія', 'Технології', 'Наука', 'Математика', 'Фізика'
        ]
        
        interests = []
        for interest_name in interests_data:
            interest, created = Interest.objects.get_or_create(name=interest_name)
            interests.append(interest)
        return interests

    def create_volunteers(self, cities, skills, interests):
        """Створення волонтерів"""
        volunteers_data = [
            {'username': 'volunteer1', 'email': 'volunteer1@example.com', 'first_name': 'Олександр', 'last_name': 'Петренко'},
            {'username': 'volunteer2', 'email': 'volunteer2@example.com', 'first_name': 'Марія', 'last_name': 'Іваненко'},
            {'username': 'volunteer3', 'email': 'volunteer3@example.com', 'first_name': 'Дмитро', 'last_name': 'Коваленко'},
            {'username': 'volunteer4', 'email': 'volunteer4@example.com', 'first_name': 'Анна', 'last_name': 'Шевченко'},
            {'username': 'volunteer5', 'email': 'volunteer5@example.com', 'first_name': 'Василь', 'last_name': 'Мельник'},
            {'username': 'volunteer6', 'email': 'volunteer6@example.com', 'first_name': 'Оксана', 'last_name': 'Бондаренко'},
            {'username': 'volunteer7', 'email': 'volunteer7@example.com', 'first_name': 'Ігор', 'last_name': 'Ткаченко'},
            {'username': 'volunteer8', 'email': 'volunteer8@example.com', 'first_name': 'Наталія', 'last_name': 'Мороз'},
            {'username': 'volunteer9', 'email': 'volunteer9@example.com', 'first_name': 'Роман', 'last_name': 'Лисенко'},
            {'username': 'volunteer10', 'email': 'volunteer10@example.com', 'first_name': 'Юлія', 'last_name': 'Романенко'},
        ]
        
        volunteers = []
        for data in volunteers_data:
            user, created = User.objects.get_or_create(
                username=data['username'],
                defaults={
                    'email': data['email'],
                    'first_name': data['first_name'],
                    'last_name': data['last_name'],
                    'role': 'volunteer',
                    'city': random.choice(cities) if cities else None,
                }
            )
            if created:
                user.set_password('password123')
                user.save()
                # Додаємо навички та інтереси
                user.skills.set(random.sample(skills, min(3, len(skills))))
                user.interests.set(random.sample(interests, min(3, len(interests))))
            volunteers.append(user)
        return volunteers

    def create_organizations(self, cities):
        """Створення організацій"""
        organizations_data = [
            {
                'username': 'org1',
                'email': 'org1@example.com',
                'name': 'Благодійний фонд "Допомога дітям"',
                'description': 'Ми допомагаємо дітям з важкими життєвими обставинами, надаємо підтримку та можливості для розвитку.',
                'website': 'https://help-children.org.ua'
            },
            {
                'username': 'org2',
                'email': 'org2@example.com',
                'name': 'Екологічна організація "Зелений світ"',
                'description': 'Захищаємо природу та навколишнє середовище, організовуємо екологічні акції та просвітницькі заходи.',
                'website': 'https://green-world.org.ua'
            },
            {
                'username': 'org3',
                'email': 'org3@example.com',
                'name': 'Центр соціальної допомоги "Відкриті серця"',
                'description': 'Надаємо соціальну підтримку людям, які опинилися в складних життєвих ситуаціях.',
                'website': 'https://open-hearts.org.ua'
            },
            {
                'username': 'org4',
                'email': 'org4@example.com',
                'name': 'Культурний центр "Мистецтво для всіх"',
                'description': 'Розвиваємо культурне життя, організовуємо виставки, концерти та майстер-класи.',
                'website': 'https://art-for-all.org.ua'
            },
            {
                'username': 'org5',
                'email': 'org5@example.com',
                'name': 'Спортивний клуб "Активність"',
                'description': 'Пропагуємо здоровий спосіб життя та активність серед різних вікових груп.',
                'website': 'https://activity-club.org.ua'
            },
        ]
        
        organizations = []
        for data in organizations_data:
            user, created = User.objects.get_or_create(
                username=data['username'],
                defaults={
                    'email': data['email'],
                    'role': 'organization',
                    'city': random.choice(cities) if cities else None,
                }
            )
            if created:
                user.set_password('password123')
                user.save()
            
            org, created = Organization.objects.get_or_create(
                user=user,
                defaults={
                    'name': data['name'],
                    'description': data['description'],
                    'website': data['website'],
                }
            )
            organizations.append(org)
        return organizations

    def create_opportunities(self, organizations, cities, skills, interests):
        """Створення можливостей"""
        opportunities_data = [
            {
                'title': 'Допомога дітям у навчальному центрі',
                'description': 'Шукаємо волонтерів для допомоги дітям з домашнім завданням та організації дозвілля. Потрібні люди з досвідом роботи з дітьми.',
                'volunteers_needed': 5,
                'category': 'education',
            },
            {
                'title': 'Екологічна акція "Чисте місто"',
                'description': 'Організовуємо прибирання парків та зелених зон міста. Допоможіть зробити наше місто чистішим!',
                'volunteers_needed': 20,
                'category': 'environment',
            },
            {
                'title': 'Підтримка людей похилого віку',
                'description': 'Допомога літнім людям з покупками, прибиранням та соціальною підтримкою. Потрібні терплячі та відповідальні волонтери.',
                'volunteers_needed': 10,
                'category': 'social',
            },
            {
                'title': 'Медична допомога на подіях',
                'description': 'Шукаємо медичних працівників або людей з базовими медичними знаннями для надання першої допомоги на масових заходах.',
                'volunteers_needed': 8,
                'category': 'healthcare',
            },
            {
                'title': 'Організація культурного фестивалю',
                'description': 'Допоможіть організувати культурний фестиваль: підготовка, координація, робота з гостями.',
                'volunteers_needed': 15,
                'category': 'culture',
            },
            {
                'title': 'Спортивні тренування для дітей',
                'description': 'Проведення спортивних тренувань та ігор для дітей різного віку. Потрібні активні та енергійні люди.',
                'volunteers_needed': 6,
                'category': 'sports',
            },
            {
                'title': 'Психологічна підтримка переселенців',
                'description': 'Надання психологічної підтримки та консультацій людям, які переїхали через війну.',
                'volunteers_needed': 12,
                'category': 'social',
            },
            {
                'title': 'Навчання комп\'ютерній грамотності',
                'description': 'Проведення курсів з основ комп\'ютерної грамотності для людей похилого віку.',
                'volunteers_needed': 4,
                'category': 'education',
            },
            {
                'title': 'Допомога тваринам у притулку',
                'description': 'Догляд за тваринами, вигулювання, прибирання та соціалізація тварин у притулку.',
                'volunteers_needed': 10,
                'category': 'other',
            },
            {
                'title': 'Організація благодійного концерту',
                'description': 'Допомога в організації благодійного концерту: координація, продаж квитків, технічна підтримка.',
                'volunteers_needed': 8,
                'category': 'culture',
            },
            {
                'title': 'Екологічне навчання для школярів',
                'description': 'Проведення уроків та майстер-класів з екології для школярів різного віку.',
                'volunteers_needed': 5,
                'category': 'education',
            },
            {
                'title': 'Медичний скринінг населення',
                'description': 'Допомога в організації та проведенні медичного скринінгу для мешканців міста.',
                'volunteers_needed': 15,
                'category': 'healthcare',
            },
        ]
        
        opportunities = []
        for data in opportunities_data:
            org = random.choice(organizations)
            opportunity = Opportunity.objects.create(
                organization=org,
                title=data['title'],
                description=data['description'],
                volunteers_needed=data['volunteers_needed'],
                category=data['category'],
                city=random.choice(cities) if cities else None,
            )
            # Додаємо навички та інтереси
            opportunity.skills.set(random.sample(skills, min(2, len(skills))))
            opportunity.interests.set(random.sample(interests, min(2, len(interests))))
            opportunities.append(opportunity)
        return opportunities

    def create_applications(self, volunteers, opportunities):
        """Створення заявок"""
        applications = []
        motivation_letters = [
            'Дуже хочу допомогти та зробити свій внесок у розвиток суспільства.',
            'Маю досвід роботи з подібними проектами та готовий поділитися своїми знаннями.',
            'Це чудова можливість для мене розвинути свої навички та допомогти іншим.',
            'Вважаю важливим підтримувати такі ініціативи та бути частиною позитивних змін.',
            'Готовий присвятити свій час та енергію цьому проекту.',
            'Маю багато ентузіазму та бажання допомогти.',
            'Це відповідає моїм інтересам та цінностям, тому хочу взяти участь.',
            'Вважаю, що можу принести користь цьому проекту своїми навичками.',
        ]
        
        # Створюємо заявки для різних можливостей
        for opportunity in opportunities[:8]:  # Беремо перші 8 можливостей
            # Кожна можливість отримує 2-4 заявки
            num_applications = random.randint(2, 4)
            selected_volunteers = random.sample(volunteers, min(num_applications, len(volunteers)))
            
            for volunteer in selected_volunteers:
                # Перевіряємо, чи не існує вже заявка
                if not Application.objects.filter(volunteer=volunteer, opportunity=opportunity).exists():
                    status = random.choice(['pending', 'pending', 'pending', 'approved', 'rejected'])
                    application = Application.objects.create(
                        volunteer=volunteer,
                        opportunity=opportunity,
                        motivation_letter=random.choice(motivation_letters),
                        status=status,
                    )
                    applications.append(application)
        
        return applications

