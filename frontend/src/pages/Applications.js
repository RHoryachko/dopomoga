import React, { useState, useEffect, useCallback } from 'react';
import { Container, Card, Badge, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';
import { useAuth } from '../contexts/AuthContext';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isOrganization, isAdmin } = useAuth();
  const navigate = useNavigate();

  const fetchApplications = useCallback(async () => {
    try {
      const response = await api.get('/applications/my_applications/');
      const apps = response.data.results || response.data;
      console.log('Applications data:', apps);
      if (apps.length > 0 && apps[0].volunteer) {
        console.log('First application volunteer:', apps[0].volunteer);
        console.log('Volunteer skills:', apps[0].volunteer.skills);
        console.log('Volunteer interests:', apps[0].volunteer.interests);
        console.log('isOrganization:', isOrganization);
        console.log('isAdmin:', isAdmin);
      }
      setApplications(apps);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  }, [isOrganization, isAdmin]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await api.patch(`/applications/${applicationId}/`, { status: newStatus });
      fetchApplications();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Помилка при оновленні статусу');
    }
  };

  const statusLabels = {
    pending: { label: 'Очікує', variant: 'warning' },
    approved: { label: 'Схвалено', variant: 'success' },
    rejected: { label: 'Відхилено', variant: 'danger' },
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container>
      <h2 className="mb-4">
        {isOrganization || isAdmin ? 'Заявки на мої можливості' : 'Мої заявки'}
      </h2>
      {applications.length === 0 ? (
        <Card>
          <Card.Body>
            <p className="text-center">Заявки не знайдено</p>
          </Card.Body>
        </Card>
      ) : (
        applications.map((application) => (
          <Card key={application.id} className="mb-3">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start">
                <div className="flex-grow-1">
                  <Card.Title>
                    {application.opportunity?.title || 'Можливість'}
                  </Card.Title>
                  {(isOrganization || isAdmin) && application.volunteer ? (
                    <>
                      <p className="mb-2">
                        <strong>Волонтер:</strong> {application.volunteer.first_name}{' '}
                        {application.volunteer.last_name} ({application.volunteer.username})
                      </p>
                      <div className="mb-2">
                        <strong>Навички:</strong>
                        {application.volunteer.skills && Array.isArray(application.volunteer.skills) && application.volunteer.skills.length > 0 ? (
                          <div className="mt-1">
                            {application.volunteer.skills.map((skill, idx) => (
                              <Badge key={skill?.id || idx} bg="primary" className="me-1">
                                {skill?.name || 'Unknown'}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted ms-2">Не вказано</span>
                        )}
                      </div>
                      <div className="mb-2">
                        <strong>Інтереси:</strong>
                        {application.volunteer.interests && Array.isArray(application.volunteer.interests) && application.volunteer.interests.length > 0 ? (
                          <div className="mt-1">
                            {application.volunteer.interests.map((interest, idx) => (
                              <Badge key={interest?.id || idx} bg="info" className="me-1">
                                {interest?.name || 'Unknown'}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted ms-2">Не вказано</span>
                        )}
                      </div>
                    </>
                  ) : null}
                  <p className="mb-2">
                    <strong>Мотиваційний лист:</strong>
                  </p>
                  <p className="mb-2">{application.motivation_letter}</p>
                  <div className="mb-2">
                    <Badge bg={statusLabels[application.status]?.variant || 'secondary'}>
                      {statusLabels[application.status]?.label || application.status}
                    </Badge>
                  </div>
                  <p className="text-muted mb-0">
                    <small>
                      Подано: {new Date(application.created_at).toLocaleDateString('uk-UA')}
                    </small>
                  </p>
                </div>
                {(isOrganization || isAdmin) && application.status === 'pending' && (
                  <div className="ms-3">
                    <Button
                      variant="success"
                      size="sm"
                      className="me-2"
                      onClick={() => handleStatusChange(application.id, 'approved')}
                    >
                      Схвалити
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleStatusChange(application.id, 'rejected')}
                    >
                      Відхилити
                    </Button>
                  </div>
                )}
                {!isOrganization && !isAdmin && (
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={() => navigate(`/opportunities/${application.opportunity?.id}`)}
                  >
                    Переглянути можливість
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        ))
      )}
    </Container>
  );
};

export default Applications;

