# Dopomoga - Платформа для волонтерів та організацій

Веб-платформа для поєднання волонтерів та організацій, що потребують підтримки.

## Технології

- **Backend**: Django + Django REST Framework
- **Frontend**: React
- **Database**: PostgreSQL (SQLite3 для development)
- **Containerization**: Docker Compose
- **UI**: Bootstrap 5

## Запуск проекту

### З Docker Compose (рекомендовано)

```bash
docker-compose up --build
```

Проект буде доступний:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Admin панель: http://localhost:8000/admin

### Без Docker

#### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

#### Frontend

```bash
cd frontend
npm install
npm start
```

## Структура проекту

```
dopomoga/
├── backend/          # Django проект
│   ├── dopomoga/     # Основна конфігурація
│   ├── accounts/     # Управління користувачами
│   ├── organizations/ # Управління організаціями
│   ├── opportunities/ # Управління можливостями
│   ├── applications/  # Управління заявками
│   └── core/         # Довідкові дані (навички, інтереси, міста)
├── frontend/         # React додаток
└── docker-compose.yml
```

## API Endpoints

Документація доступна за адресою: http://localhost:8000/api/docs/

## Ролі користувачів

- **Volunteer** - може переглядати можливості та подавати заявки
- **Organization** - може створювати та управляти можливостями
- **Admin** - повний доступ до системи

## Заповнення бази даних тестовими даними

Для заповнення бази даних тестовими даними використовуйте management команду:

```bash
# В Docker контейнері
docker-compose exec backend python manage.py seed_data

# Або локально
cd backend
python manage.py seed_data
```

Команда створить:
- 16 міст України
- 24 навички
- 26 інтересів
- 10 волонтерів (пароль: `password123`)
- 5 організацій (пароль: `password123`)
- 12 можливостей для волонтерства
- Заявки від волонтерів

### Очищення тестових даних

Для очищення бази даних від тестових даних:

```bash
# Видалити тільки користувачів, можливості та заявки
docker-compose exec backend python manage.py clear_data

# Видалити все включно з містами, навичками та інтересами
docker-compose exec backend python manage.py clear_data --all
```

**Примітка:** Суперкористувачі не видаляються при очищенні.

