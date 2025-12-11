import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';

const CreateOpportunity = () => {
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
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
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
      console.error('Error fetching data:', error);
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
        ...formData,
        city_id: formData.city || null,
        skills_ids: formData.skills,
        interests_ids: formData.interests,
      };
      delete data.city;
      delete data.skills;
      delete data.interests;

      await api.post('/opportunities/', data);
      navigate('/opportunities');
    } catch (error) {
      setError(
        error.response?.data?.title?.[0] ||
        error.response?.data?.description?.[0] ||
        'Помилка при створенні можливості'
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

  return (
    <Container>
      <Card className="mt-4">
        <Card.Body>
          <Card.Title className="mb-4">Створити можливість</Card.Title>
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
              {skills.map((skill) => (
                <Form.Check
                  key={skill.id}
                  type="checkbox"
                  label={skill.name}
                  checked={formData.skills.includes(skill.id.toString())}
                  onChange={() => handleMultiSelect('skills', skill.id.toString())}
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
                  checked={formData.interests.includes(interest.id.toString())}
                  onChange={() => handleMultiSelect('interests', interest.id.toString())}
                />
              ))}
            </Form.Group>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Створення...' : 'Створити можливість'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default CreateOpportunity;

