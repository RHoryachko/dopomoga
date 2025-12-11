# Інструкція з налаштування проекту Dopomoga

## Передумови

- Docker та Docker Compose встановлені
- Або Python 3.11+ та Node.js 18+ для локального запуску

## Запуск з Docker Compose

1. Клонуйте репозиторій або переконайтеся, що всі файли на місці

2. Запустіть проект:
```bash
docker-compose up --build
```

3. Створіть суперкористувача (в іншому терміналі):
```bash
docker-compose exec backend python manage.py createsuperuser
```

4. Відкрийте браузер:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/api
   - Admin панель: http://localhost:8000/admin
   - Swagger документація: http://localhost:8000/api/docs/

## Локальний запуск (без Docker)

### Backend

1. Перейдіть до директорії backend:
```bash
cd backend
```

2. Створіть віртуальне середовище:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

3. Встановіть залежності:
```bash
pip install -r requirements.txt
```

4. Виконайте міграції:
```bash
python manage.py migrate
```

5. Створіть суперкористувача:
```bash
python manage.py createsuperuser
```

6. Запустіть сервер:
```bash
python manage.py runserver
```

### Frontend

1. Перейдіть до директорії frontend:
```bash
cd frontend
```

2. Встановіть залежності:
```bash
npm install
```

3. Запустіть додаток:
```bash
npm start
```

## Перші кроки

1. Створіть суперкористувача через admin панель або команду createsuperuser
2. Увійдіть в admin панель та додайте:
   - Міста
   - Навички
   - Інтереси
3. Зареєструйтеся як волонтер або організація через веб-інтерфейс
4. Створюйте можливості та подавайте заявки!

## Структура API

- `/api/auth/` - Автентифікація (register, login, logout, profile)
- `/api/organizations/` - Управління організаціями
- `/api/opportunities/` - Управління можливостями
- `/api/applications/` - Управління заявками
- `/api/core/` - Довідкові дані (міста, навички, інтереси)

## Примітки

- База даних SQLite3 використовується за замовчуванням
- Для production змініть SECRET_KEY та DEBUG=False
- JWT токени дійсні 60 хвилин (access) та 7 днів (refresh)

