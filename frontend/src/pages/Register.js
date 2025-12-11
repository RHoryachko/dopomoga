import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
    role: 'volunteer',
    first_name: '',
    last_name: '',
    city: '',
    skills: [],
    interests: [],
    organization_name: '',
    organization_description: '',
    organization_website: '',
  });
  const [cities, setCities] = useState([]);
  const [skills, setSkills] = useState([]);
  const [interests, setInterests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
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
      } catch (err) {
        console.error('Error fetching data:', err);
      }
    };
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSkillChange = (skillId) => {
    const skillIdStr = skillId.toString();
    setFormData(prev => {
      const currentSkills = prev.skills || [];
      const newSkills = currentSkills.includes(skillIdStr)
        ? currentSkills.filter(id => id !== skillIdStr)
        : [...currentSkills, skillIdStr];
      return { ...prev, skills: newSkills };
    });
  };

  const handleInterestChange = (interestId) => {
    const interestIdStr = interestId.toString();
    setFormData(prev => {
      const currentInterests = prev.interests || [];
      const newInterests = currentInterests.includes(interestIdStr)
        ? currentInterests.filter(id => id !== interestIdStr)
        : [...currentInterests, interestIdStr];
      return { ...prev, interests: newInterests };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.password2) {
      setError('Паролі не співпадають');
      setLoading(false);
      return;
    }

    // Підготовка даних для відправки
    const submitData = {
      ...formData,
      city: formData.city ? parseInt(formData.city) : null,
      skills: (formData.skills || []).map(id => parseInt(id)),
      interests: (formData.interests || []).map(id => parseInt(id)),
    };
    
    const result = await register(submitData);
    
    if (result.success) {
      navigate('/');
    } else {
      if (typeof result.error === 'string') {
        setError(result.error);
      } else if (result.error && typeof result.error === 'object') {
        const errorMessages = Object.values(result.error).flat().join(', ');
        setError(errorMessages || 'Помилка реєстрації');
      } else {
        setError('Помилка реєстрації');
      }
    }
    
    setLoading(false);
  };

  return (
    <Container>
      <Row className="justify-content-center mt-5">
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title className="text-center mb-4">Реєстрація</Card.Title>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Ім'я користувача *</Form.Label>
                      <Form.Control
                        type="text"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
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
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Пароль *</Form.Label>
                      <Form.Control
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        minLength={6}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Підтвердження пароля *</Form.Label>
                      <Form.Control
                        type="password"
                        name="password2"
                        value={formData.password2}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6}>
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
                  </Col>
                  <Col md={6}>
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
                  </Col>
                </Row>
                <Form.Group className="mb-3">
                  <Form.Label>Роль *</Form.Label>
                  <Form.Select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  >
                    <option value="volunteer">Волонтер</option>
                    <option value="organization">Організація</option>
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
                {formData.role === 'volunteer' && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>Навички</Form.Label>
                      <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ced4da', borderRadius: '0.375rem', padding: '0.5rem' }}>
                        {skills.map((skill) => (
                          <Form.Check
                            key={skill.id}
                            type="checkbox"
                            id={`skill-${skill.id}`}
                            label={skill.name}
                            checked={formData.skills?.includes(skill.id.toString())}
                            onChange={() => handleSkillChange(skill.id)}
                          />
                        ))}
                      </div>
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Інтереси (хобі)</Form.Label>
                      <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ced4da', borderRadius: '0.375rem', padding: '0.5rem' }}>
                        {interests.map((interest) => (
                          <Form.Check
                            key={interest.id}
                            type="checkbox"
                            id={`interest-${interest.id}`}
                            label={interest.name}
                            checked={formData.interests?.includes(interest.id.toString())}
                            onChange={() => handleInterestChange(interest.id)}
                          />
                        ))}
                      </div>
                    </Form.Group>
                  </>
                )}
                {formData.role === 'organization' && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>Назва організації *</Form.Label>
                      <Form.Control
                        type="text"
                        name="organization_name"
                        value={formData.organization_name}
                        onChange={handleChange}
                        required
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Опис організації</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        name="organization_description"
                        value={formData.organization_description}
                        onChange={handleChange}
                      />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label>Веб-сайт</Form.Label>
                      <Form.Control
                        type="url"
                        name="organization_website"
                        value={formData.organization_website}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </>
                )}
                <Button
                  variant="primary"
                  type="submit"
                  className="w-100"
                  disabled={loading}
                >
                  {loading ? 'Реєстрація...' : 'Зареєструватися'}
                </Button>
              </Form>
              <div className="text-center mt-3">
                <p>
                  Вже маєте обліковий запис?{' '}
                  <Link to="/login">Увійти</Link>
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;

