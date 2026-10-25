import { useState } from "react";
import { Alert, Button, Card, Container, Form, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { auth, ensureProfile, AuthError } from "../../lib/auth";

function SignUpPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);

  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setWarning(null);
    setSubmitting(true);

    try {
      const outcome = await auth.signUp({ email, password, name });

      if (outcome.status === "needs-email-confirmation") {
        setPendingEmail(outcome.email);
        return;
      }

      // Warn rather than block: they are signed in, and sign-in will retry.
      try {
        await ensureProfile(auth, name);
      } catch {
        setWarning(
          "Your account was created, but we could not finish setting up your profile. We will retry automatically.",
        );
      }

      navigate("/calculator");
    } catch (caught) {
      setError(
        caught instanceof AuthError
          ? caught.message
          : "Something went wrong creating your account. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (!pendingEmail) return;
    setResendNotice(null);
    setError(null);

    try {
      await auth.resendConfirmation(pendingEmail);
      setResendNotice("Confirmation email sent again.");
    } catch (caught) {
      setError(
        caught instanceof AuthError ? caught.message : "Could not resend the confirmation email.",
      );
    }
  }

  if (pendingEmail) {
    return (
      <Container className="w-50">
        <Card>
          <Card.Header>
            <Card.Title>Confirm your email</Card.Title>
          </Card.Header>
          <Card.Body>
            <p>
              We sent a confirmation link to <strong>{pendingEmail}</strong>. Click it to activate
              your account, then sign in.
            </p>
            {error && <Alert variant="danger">{error}</Alert>}
            {resendNotice && <Alert variant="success">{resendNotice}</Alert>}
            <Button variant="secondary" onClick={handleResend}>
              Resend email
            </Button>{" "}
            <Button variant="link" onClick={() => navigate("/sign-in")}>
              Go to Sign In
            </Button>
          </Card.Body>
        </Card>
      </Container>
    );
  }

  return (
    <Container className="w-50">
      <Card>
        <Card.Header>
          <Card.Title>Sign Up</Card.Title>
        </Card.Header>
        <Card.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          {warning && <Alert variant="warning">{warning}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Jane Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                placeholder="test@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                placeholder="*****"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </Form.Group>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner as="span" animation="border" size="sm" /> Signing Up...
                </>
              ) : (
                "Sign Up"
              )}
            </Button>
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
