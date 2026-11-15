import { Container, Navbar, Nav } from 'react-bootstrap'
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

export default function TopNav () {
    const navigate = useNavigate();
    const { user, signOut } = useAuth();

    const handleSignOut = async () => {
        await signOut();
        navigate("/sign-in");
    };

    return (
        <>
            <Navbar
                expand="md"
                fixed="top"
                className="bg-body-tertiary shadow-sm py-3 descriptionTxt"
            >
                <Container>
                <Navbar.Brand
                    onClick={() => navigate("/")}
                    role="button"
                    className="headerTxt fw-bold fs-4"
                >
                    Nutrition App
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="main-nav" />

                <Navbar.Collapse id="main-nav" className='justify-content-between'>
                    <Nav className="">
                    <Nav.Link onClick={() => navigate("/Calculator")}>Calculator</Nav.Link>
                    {user && (
                        <Nav.Link onClick={() => navigate("/library")}>Library</Nav.Link>
                    )}
                    </Nav>

                    <Nav className="align-items-md-center gap-2">
                    {user ? (
                        <>
                        <Nav.Link onClick={() => navigate("/user")} className="fw-medium">
                            Profile
                        </Nav.Link>
                        <Nav.Link onClick={handleSignOut} className="fw-medium">
                            Sign out
                        </Nav.Link>
                        </>
                    ) : (
                        <>
                        <Nav.Link onClick={() => navigate("/sign-in")} className="fw-medium">
                            Sign in
                        </Nav.Link>
                        <Nav.Link onClick={() => navigate("/sign-up")} className='fw-medium'>
                            Sign up
                        </Nav.Link>
                        </>
                    )}
                    </Nav>
                </Navbar.Collapse>
                </Container>
            </Navbar>

            <div style={{ paddingTop: 90 }}>
                <Outlet />
            </div>
        </>
    )
}
