import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../config/api';
import { useAuth } from '../contexts/AuthContext';

const EditOpportunity = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isOrganization, isAdmin } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    volunteers_needed: 1,
    category: 'other',
    city: '',
    skills: [],
    interests: [],
  });
  const [cities, setCities] = useState([]);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!isOrganization && !isAdmin) {
      navigate('/opportunities');
      return;
    }
    fetchData();
  }, [id, isOrganization, isAdmin, navigate]);

  const fetchData = async () => {
    try {
      const [opportunityRes, citiesRes, skillsRes, interestsRes] = await Promise.all([
        api.get(`/opportunities/${id}/`),
        api.get('/core/cities/'),
        api.get('/core/skills/'),
        api.get('/core/interests/'),
      ]);

      const opportunity = opportunityRes.data;
      setFormData({
        title: opportunity.title || '',
        description: opportunity.description || '',
        volunteers_needed: opportunity.volunteers_needed || 1,
        category: opportunity.category || 'other',
        city: opportunity.city?.id?.toString() || '',
        skills: opportunity.skills?.map(s => s.id.toString()) || [],
        interests: opportunity.interests?.map(i => i.id.toString()) || [],
      });

      setCities(citiesRes.data.results || citiesRes.data);
      setSkills(skillsRes.data.results || skillsRes.data);
      setInterests(interestsRes.data.results || interestsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError('Помилка при завантаженні даних');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleMultiSelect = (name, value) => {
    const current = formData[name];
    const index = current.indexOf(value);
    if (index > -1) {
      setFormData({
        ...formData,
        [name]: current.filter((item) => item !== value),
      });
    } else {
      setFormData({
        ...formData,
        [name]: [...current, value],
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = {
        title: formData.title,
        description: formData.description,
        volunteers_needed: parseInt(formData.volunteers_needed),
        category: formData.category,
        city_id: formData.city ? parseInt(formData.city) : null,
        skills_ids: formData.skills.map(id => parseInt(id)),
        interests_ids: formData.interests.map(id => parseInt(id)),
      };

      await api.patch(`/opportunities/${id}/`, data);
      navigate('/my-opportunities');
    } catch (error) {
      setError(
        error.response?.data?.title?.[0] ||
        error.response?.data?.description?.[0] ||
        'Помилка при оновленні можливості'
      );
    } finally {
      setLoading(false);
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

  if (fetching) {
    return (
      <Container className="text-center mt-5">
        <Spinner animation="border" />
      </Container>
    );
  }

  return (
    <Container>
      <Card className="mt-4">
        <Card.Body>
          <Card.Title className="mb-4">Редагувати можливість</Card.Title>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Назва *</Form.Label>
              <Form.Control
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Опис *</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Кількість волонтерів *</Form.Label>
              <Form.Control
                type="number"
                name="volunteers_needed"
                value={formData.volunteers_needed}
                onChange={handleChange}
                min="1"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Категорія *</Form.Label>
              <Form.Select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                {Object.entries(categoryLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Місто</Form.Label>
              <Form.Select
                name="city"
                value={formData.city}
                onChange={handleChange}
              >
                <option value="">Оберіть місто</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Навички</Form.Label>
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ced4da', borderRadius: '0.375rem', padding: '0.5rem' }}>
                {skills.map((skill) => (
                  <Form.Check
                    key={skill.id}
                    type="checkbox"
                    label={skill.name}
                    checked={formData.skills.includes(skill.id.toString())}
                    onChange={() => handleMultiSelect('skills', skill.id.toString())}
                  />
                ))}
              </div>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Інтереси</Form.Label>
              <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ced4da', borderRadius: '0.375rem', padding: '0.5rem' }}>
                {interests.map((interest) => (
                  <Form.Check
                    key={interest.id}
                    type="checkbox"
                    label={interest.name}
                    checked={formData.interests.includes(interest.id.toString())}
                    onChange={() => handleMultiSelect('interests', interest.id.toString())}
                  />
                ))}
              </div>
            </Form.Group>
            <div className="d-flex gap-2">
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? 'Збереження...' : 'Зберегти зміни'}
              </Button>
              <Button variant="secondary" onClick={() => navigate('/my-opportunities')}>
                Скасувати
              </Button>
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default EditOpportunity;


