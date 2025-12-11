import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BootstrapNavbar, Nav, Container, Button } from 'react-bootstrap';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated, isOrganization } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <BootstrapNavbar bg="primary" variant="dark" expand="lg">
      <Container>
        <BootstrapNavbar.Brand as={Link} to="/">
          Dopomoga
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/">
              Головна
            </Nav.Link>
            <Nav.Link as={Link} to="/opportunities">
              Можливості
            </Nav.Link>
            {isAuthenticated && (
              <>
                <Nav.Link as={Link} to="/applications">
                  Заявки
                </Nav.Link>
                {isOrganization && (
                  <>
                    <Nav.Link as={Link} to="/my-opportunities">
                      Мої можливості
                    </Nav.Link>
                    <Nav.Link as={Link} to="/create-opportunity">
                      Створити можливість
                    </Nav.Link>
                  </>
                )}
                <Nav.Link as={Link} to="/profile">
                  Профіль
                </Nav.Link>
              </>
            )}
          </Nav>
          <Nav>
            {isAuthenticated ? (
              <>
                <BootstrapNavbar.Text className="me-3">
                  Привіт, {user?.first_name || user?.username}!
                </BootstrapNavbar.Text>
                <Button variant="outline-light" onClick={handleLogout}>
                  Вийти
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline-light"
                  className="me-2"
                  onClick={() => navigate('/login')}
                >
                  Увійти
                </Button>
                <Button variant="light" onClick={() => navigate('/register')}>
                  Реєстрація
                </Button>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;

