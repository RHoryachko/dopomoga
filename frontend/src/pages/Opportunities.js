import React, { useState, useEffect, useCallback } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';

const Opportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cities, setCities] = useState([]);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [filters, setFilters] = useState({
    city: '',
    category: '',
    skills: [],
    interests: [],
  });
  const navigate = useNavigate();

  const fetchFilters = async () => {
    try {
      const [citiesRes, skillsRes, interestsRes] = await Promise.all([
        api.get('/core/cities/'),
        api.get('/core/skills/'),
        api.get('/core/interests/'),
      ]);
      setCities(citiesRes.data.results || citiesRes.data);
      setSkills(skillsRes.data.results || skillsRes.data);
      setInterests(interestsRes.data.results || interestsRes.data);
    } catch (error) {
      console.error('Error fetching filters:', error);
    }
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.city) params.append('city', filters.city);
      if (filters.category) params.append('category', filters.category);
      filters.skills.forEach((skill) => params.append('skills', skill));
      filters.interests.forEach((interest) => params.append('interests', interest));

      const response = await api.get(`/opportunities/?${params.toString()}`);
      setOpportunities(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching opportunities:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleFilterChange = (name, value) => {
    if (name === 'skills' || name === 'interests') {
      const current = filters[name];
      const index = current.indexOf(value);
      if (index > -1) {
        setFilters({
          ...filters,
          [name]: current.filter((item) => item !== value),
        });
      } else {
        setFilters({
          ...filters,
          [name]: [...current, value],
        });
      }
    } else {
      setFilters({
        ...filters,
        [name]: value,
      });
    }
  };

  const clearFilters = () => {
    setFilters({
      city: '',
      category: '',
      skills: [],
      interests: [],
    });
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

  return (
    <Container>
      <Row>
        <Col md={3}>
          <Card className="mb-4">
            <Card.Header>
              <h5>Фільтри</h5>
            </Card.Header>
            <Card.Body>
              <Form.Group className="mb-3">
                <Form.Label>Місто</Form.Label>
                <Form.Select
                  value={filters.city}
                  onChange={(e) => handleFilterChange('city', e.target.value)}
                >
                  <option value="">Всі міста</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Категорія</Form.Label>
                <Form.Select
                  value={filters.category}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="">Всі категорії</option>
                  {Object.entries(categoryLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Навички</Form.Label>
                {skills.map((skill) => (
                  <Form.Check
                    key={skill.id}
                    type="checkbox"
                    label={skill.name}
                    checked={filters.skills.includes(skill.id.toString())}
                    onChange={() => handleFilterChange('skills', skill.id.toString())}
                  />
                ))}
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label>Інтереси</Form.Label>
                {interests.map((interest) => (
                  <Form.Check
                    key={interest.id}
                    type="checkbox"
                    label={interest.name}
                    checked={filters.interests.includes(interest.id.toString())}
                    onChange={() => handleFilterChange('interests', interest.id.toString())}
                  />
                ))}
              </Form.Group>
              <Button variant="outline-secondary" onClick={clearFilters} className="w-100">
                Очистити фільтри
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={9}>
          <h2 className="mb-4">Можливості для волонтерства</h2>
          {loading ? (
            <div className="text-center">
              <Spinner animation="border" />
            </div>
          ) : opportunities.length === 0 ? (
            <Card>
              <Card.Body>
                <p className="text-center">Можливості не знайдено</p>
              </Card.Body>
            </Card>
          ) : (
            opportunities.map((opportunity) => (
              <Card key={opportunity.id} className="mb-3">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <Card.Title>{opportunity.title}</Card.Title>
                      <Card.Text>{opportunity.description}</Card.Text>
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
                      {opportunity.organization && (
                        <p className="text-muted mb-0">
                          Організація: {opportunity.organization.name}
                        </p>
                      )}
                    </div>
                    <Button
                      variant="primary"
                      onClick={() => navigate(`/opportunities/${opportunity.id}`)}
                    >
                      Деталі
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            ))
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Opportunities;

