import React from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <Container>
      <Row className="mt-5 mb-5">
        <Col>
          <div className="text-center">
            <h1 className="display-4 mb-4">Ласкаво просимо до Dopomoga!</h1>
            <p className="lead mb-4">
              Платформа для поєднання волонтерів та організацій, що потребують підтримки
            </p>
            {!isAuthenticated && (
              <div>
                <Button
                  variant="primary"
                  size="lg"
                  className="me-2"
                  onClick={() => navigate('/register')}
                >
                  Приєднатися
                </Button>
                <Button
                  variant="outline-primary"
                  size="lg"
                  onClick={() => navigate('/opportunities')}
                >
                  Переглянути можливості
                </Button>
              </div>
            )}
          </div>
        </Col>
      </Row>

      <Row className="mt-5">
        <Col md={4} className="mb-4">
          <Card>
            <Card.Body>
              <Card.Title>Для волонтерів</Card.Title>
              <Card.Text>
                Знайдіть цікаві можливості для волонтерства, які відповідають вашим
                навичкам та інтересам. Подавайте заявки та долучайтеся до важливих проектів.
              </Card.Text>
              <Button
                variant="primary"
                onClick={() => navigate('/opportunities')}
              >
                Переглянути можливості
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card>
            <Card.Body>
              <Card.Title>Для організацій</Card.Title>
              <Card.Text>
                Створюйте волонтерські можливості та знаходьте відповідальних волонтерів
                для ваших проектів. Управляйте заявками та будьте частиною змін.
              </Card.Text>
              {isAuthenticated ? (
                <Button
                  variant="primary"
                  onClick={() => navigate('/create-opportunity')}
                >
                  Створити можливість
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() => navigate('/register')}
                >
                  Зареєструватися
                </Button>
              )}
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-4">
          <Card>
            <Card.Body>
              <Card.Title>Як це працює</Card.Title>
              <Card.Text>
                <ol>
                  <li>Зареєструйтеся як волонтер або організація</li>
                  <li>Створюйте або переглядайте можливості</li>
                  <li>Подавайте заявки та управляйте ними</li>
                  <li>Разом робимо світ кращим!</li>
                </ol>
              </Card.Text>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Home;

