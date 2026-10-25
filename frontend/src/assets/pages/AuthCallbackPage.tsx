import { useEffect, useRef, useState } from "react";
import { Alert, Button, Card, Container, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { auth, ensureProfile } from "../../lib/auth";

// Where the Supabase confirmation email link lands.
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  // Stops the effect running twice in React strict mode.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    let active = true;

    (async () => {
      try {
        const user = await auth.completeRedirect();

        if (!user) {
          if (active) {
            setError(
              "That confirmation link is no longer valid. Try signing in, or request a new link.",
            );
          }
          return;
        }

        // Ignored on purpose, same as sign-in.
        try {
          await ensureProfile(auth, user.name);
        } catch {}

        if (active) navigate("/calculator", { replace: true });
      } catch (caught) {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "We could not confirm your email. Please try again.",
          );
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <Container className="w-50">
      <Card>
        <Card.Header>
          <Card.Title>Confirming your email</Card.Title>
        </Card.Header>
        <Card.Body>
          {error ? (
            <>
              <Alert variant="danger">{error}</Alert>
              <Button onClick={() => navigate("/sign-in")}>Go to Sign In</Button>{" "}
              <Button variant="secondary" onClick={() => navigate("/sign-up")}>
                Sign Up Again
              </Button>
            </>
          ) : (
            <p>
              <Spinner as="span" animation="border" size="sm" /> One moment...
            </p>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}
