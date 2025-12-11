import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Badge, Alert, Form, Modal } from 'react-bootstrap';
import api from '../config/api';
import { useAuth } from '../contexts/AuthContext';

const OpportunityDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isVolunteer } = useAuth();
  const [opportunity, setOpportunity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [motivationLetter, setMotivationLetter] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchOpportunity = useCallback(async () => {
    try {
      const response = await api.get(`/opportunities/${id}/`);
      setOpportunity(response.data);
    } catch (error) {
      console.error('Error fetching opportunity:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOpportunity();
  }, [fetchOpportunity]);

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/applications/', {
        opportunity: id,
        motivation_letter: motivationLetter,
      });
      setSuccess('Заявку успішно подано!');
      setShowModal(false);
      setMotivationLetter('');
    } catch (error) {
      setError(
        error.response?.data?.opportunity?.[0] ||
        error.response?.data?.motivation_letter?.[0] ||
        'Помилка при поданні заявки'
      );
    }
  };

  const categoryLabels = {
    education: 'Освіта',
    healthcare: 'Охорона здоров\'я',
    environment: 'Екологія',
    social: 'Соціальна допомога',
    culture: 'Культура',
    sports: 'Спорт',
    other: 'Інше',
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <p>Завантаження...</p>
      </Container>
    );
  }

  if (!opportunity) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">Можливість не знайдено</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Button variant="outline-secondary" className="mb-3" onClick={() => navigate(-1)}>
        Назад
      </Button>
      <Card>
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <Card.Title className="display-6">{opportunity.title}</Card.Title>
              <div className="mb-2">
                <Badge bg="primary" className="me-2">
                  {categoryLabels[opportunity.category] || opportunity.category}
                </Badge>
                {opportunity.city && (
                  <Badge bg="info" className="me-2">
                    {opportunity.city.name}
                  </Badge>
                )}
                <Badge bg="success">
                  Потрібно: {opportunity.volunteers_needed} волонтерів
                </Badge>
              </div>
            </div>
            {isAuthenticated && isVolunteer && (
              <Button variant="primary" onClick={() => setShowModal(true)}>
                Подати заявку
              </Button>
            )}
          </div>
          <Card.Text className="mb-3">{opportunity.description}</Card.Text>
          {opportunity.organization && (
            <div className="mb-3">
              <h5>Організація</h5>
              <p className="mb-1">
                <strong>Назва:</strong> {opportunity.organization.name}
              </p>
              {opportunity.organization.description && (
                <p className="mb-1">
                  <strong>Опис:</strong> {opportunity.organization.description}
                </p>
              )}
              {opportunity.organization.website && (
                <p className="mb-0">
                  <strong>Веб-сайт:</strong>{' '}
                  <a href={opportunity.organization.website} target="_blank" rel="noopener noreferrer">
                    {opportunity.organization.website}
                  </a>
                </p>
              )}
            </div>
          )}
          {opportunity.skills && opportunity.skills.length > 0 && (
            <div className="mb-3">
              <h5>Навички</h5>
              {opportunity.skills.map((skill) => (
                <Badge key={skill.id} bg="secondary" className="me-1">
                  {skill.name}
                </Badge>
              ))}
            </div>
          )}
          {opportunity.interests && opportunity.interests.length > 0 && (
            <div className="mb-3">
              <h5>Інтереси</h5>
              {opportunity.interests.map((interest) => (
                <Badge key={interest.id} bg="warning" className="me-1">
                  {interest.name}
                </Badge>
              ))}
            </div>
          )}
          <p className="text-muted">
            <small>
              Створено: {new Date(opportunity.created_at).toLocaleDateString('uk-UA')}
            </small>
          </p>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Подати заявку</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitApplication}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            <Form.Group className="mb-3">
              <Form.Label>Мотиваційний лист *</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={motivationLetter}
                onChange={(e) => setMotivationLetter(e.target.value)}
                required
                placeholder="Розкажіть, чому ви хочете долучитися до цього проекту..."
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Скасувати
            </Button>
            <Button variant="primary" type="submit">
              Подати заявку
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default OpportunityDetail;

