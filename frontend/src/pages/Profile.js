import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import api from '../config/api';
import { useAuth } from '../contexts/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    city: '',
    skills: [],
    interests: [],
  });
  const [cities, setCities] = useState([]);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchData();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await api.get('/auth/profile/');
      const profileData = response.data;
      setFormData({
        first_name: profileData.first_name || '',
        last_name: profileData.last_name || '',
        email: profileData.email || '',
        city: profileData.city?.id?.toString() || '',
        skills: (profileData.skills || []).map((s) => s.id.toString()),
        interests: (profileData.interests || []).map((i) => i.id.toString()),
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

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
    setSuccess('');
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

      const response = await api.patch('/auth/profile/', data);
      updateUser(response.data);
      setSuccess('Профіль успішно оновлено!');
    } catch (error) {
      setError(
        error.response?.data?.first_name?.[0] ||
        error.response?.data?.last_name?.[0] ||
        'Помилка при оновленні профілю'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Card className="mt-4">
        <Card.Body>
          <Card.Title className="mb-4">Мій профіль</Card.Title>
          {error && <Alert variant="danger">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Ім'я користувача</Form.Label>
              <Form.Control type="text" value={user?.username || ''} disabled />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Роль</Form.Label>
              <Form.Control
                type="text"
                value={user?.role === 'volunteer' ? 'Волонтер' : 'Організація'}
                disabled
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Ім'я *</Form.Label>
              <Form.Control
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Прізвище *</Form.Label>
              <Form.Control
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Електронна пошта *</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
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
              {loading ? 'Збереження...' : 'Зберегти зміни'}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default Profile;

