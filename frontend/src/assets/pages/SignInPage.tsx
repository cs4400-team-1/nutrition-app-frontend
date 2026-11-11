import { useState } from "react";
import { Alert, Button, Card, Container, Form, Spinner } from "react-bootstrap";
import { useLocation, useNavigate } from "react-router-dom";
import { auth, ensureProfile, AuthError } from "../../lib/auth";

function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();

  // The page RequireAuth sent us from, if any.
  const from = (location.state as { from?: string } | null)?.from;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resendNotice, setResendNotice] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setUnconfirmed(false);
    setResendNotice(null);
    setSubmitting(true);

    try {
      const user = await auth.signIn({ email, password });

      // Ignored on purpose: a failure here shouldn't block a valid login.
      // AuthProvider surfaces it and retries next sign-in.
      try {
        await ensureProfile(auth, user.name);
      } catch {}

      navigate(from ?? "/calculator", { replace: true });
    } catch (caught) {
      if (caught instanceof AuthError && caught.code === "email-not-confirmed") {
        setUnconfirmed(true);
      }
      setError(
        caught instanceof AuthError ? caught.message : "Could not sign you in. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResendNotice(null);
    try {
      await auth.resendConfirmation(email);
      setResendNotice("Confirmation email sent.");
    } catch (caught) {
      setError(
        caught instanceof AuthError ? caught.message : "Could not resend the confirmation email.",
      );
    }
  }

  return (
    <Container className="w-50">
      <Card>
        <Card.Header>
          <Card.Title>Sign In</Card.Title>
        </Card.Header>
        <Card.Body>
          {error && (
            <Alert variant="danger">
              {error}
              {unconfirmed && (
                <div className="mt-2">
                  <Button variant="outline-dark" size="sm" onClick={handleResend}>
                    Resend confirmation email
                  </Button>
                </div>
              )}
            </Alert>
          )}
          {resendNotice && <Alert variant="success">{resendNotice}</Alert>}
          <Form onSubmit={handleSubmit}>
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
              />
            </Form.Group>
            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <Spinner as="span" animation="border" size="sm" /> Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </Form>
          <hr />
          <Button variant="secondary" onClick={() => navigate("/sign-up")}>
            Or, Sign Up
          </Button>
        </Card.Body>
      </Card>
    </Container>
  );
}

export default SignInPage;
