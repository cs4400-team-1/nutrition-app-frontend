import { Button, Card, Container, Form } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
function SignUpPage() {
  const navigate = useNavigate();

  return (
    <Container className="w-50">
      <Card>
        <Card.Header>
          <Card.Title>Sign Up</Card.Title>
        </Card.Header>
        <Card.Body>
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              navigate("/calculator");
            }}
          >
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control type="email" placeholder="test@example.com" />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control type="password" placeholder="*****" />
            </Form.Group>
            <Button type="submit">Sign Up</Button>
          </Form>
          <hr />
          <Button variant="secondary" onClick={() => navigate("/sign-in")}>
            Or, Sign In
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default SignUpPage;
