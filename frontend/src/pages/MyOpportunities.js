import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Button, Badge, Spinner, Alert, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';
import { useAuth } from '../contexts/AuthContext';

const MyOpportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({ show: false, opportunity: null });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { isOrganization, isAdmin } = useAuth();

  const fetchOpportunities = useCallback(async () => {
    try {
      const response = await api.get('/opportunities/my_opportunities/');
      setOpportunities(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
      setError('Помилка при завантаженні можливостей');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOrganization || isAdmin) {
      fetchOpportunities();
    }
  }, [fetchOpportunities, isOrganization, isAdmin]);

  const handleDelete = async () => {
    if (!deleteModal.opportunity) return;

    try {
      await api.delete(`/opportunities/${deleteModal.opportunity.id}/`);
      setSuccess('Можливість успішно видалено');
      setDeleteModal({ show: false, opportunity: null });
      fetchOpportunities();
    } catch (error) {
      setError('Помилка при видаленні можливості');
      console.error('Error deleting opportunity:', error);
    }
  };

  const handleEdit = (opportunity) => {
    navigate(`/edit-opportunity/${opportunity.id}`);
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

  if (!isOrganization && !isAdmin) {
    return (
      <Container className="mt-5">
        <Alert variant="warning">Доступ заборонено. Тільки організації можуть переглядати свої можливості.</Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Мої можливості</h2>
        <Button variant="primary" onClick={() => navigate('/create-opportunity')}>
          Створити нову можливість
        </Button>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {opportunities.length === 0 ? (
        <Card>
          <Card.Body>
            <p className="text-center">У вас поки немає створених можливостей</p>
            <div className="text-center">
              <Button variant="primary" onClick={() => navigate('/create-opportunity')}>
                Створити першу можливість
              </Button>
            </div>
          </Card.Body>
        </Card>
      ) : (
        opportunities.map((opportunity) => (
          <Card key={opportunity.id} className="mb-3">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  <Card.Title>{opportunity.title}</Card.Title>
                  <p>{opportunity.description}</p>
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
                  {opportunity.skills && opportunity.skills.length > 0 && (
                    <div className="mb-2">
                      <strong>Навички:</strong>
                      {opportunity.skills.map((skill) => (
                        <Badge key={skill.id} bg="secondary" className="me-1">
                          {skill.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {opportunity.interests && opportunity.interests.length > 0 && (
                    <div className="mb-2">
                      <strong>Інтереси:</strong>
                      {opportunity.interests.map((interest) => (
                        <Badge key={interest.id} bg="warning" className="me-1">
                          {interest.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <p className="text-muted mb-0">
                    <small>
                      Створено: {new Date(opportunity.created_at).toLocaleDateString('uk-UA')}
                    </small>
                  </p>
                </div>
                <div className="ms-3">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    className="me-2 mb-2"
                    onClick={() => navigate(`/opportunities/${opportunity.id}`)}
                  >
                    Переглянути
                  </Button>
                  <Button
                    variant="outline-warning"
                    size="sm"
                    className="me-2 mb-2"
                    onClick={() => handleEdit(opportunity)}
                  >
                    Редагувати
                  </Button>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    className="mb-2"
                    onClick={() => setDeleteModal({ show: true, opportunity })}
                  >
                    Видалити
                  </Button>
                </div>
              </div>
            </Card.Body>
          </Card>
        ))
      )}

      <Modal show={deleteModal.show} onHide={() => setDeleteModal({ show: false, opportunity: null })}>
        <Modal.Header closeButton>
          <Modal.Title>Підтвердження видалення</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Ви впевнені, що хочете видалити можливість "{deleteModal.opportunity?.title}"?
          <br />
          <strong>Цю дію неможливо скасувати!</strong>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setDeleteModal({ show: false, opportunity: null })}>
            Скасувати
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Видалити
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default MyOpportunities;

