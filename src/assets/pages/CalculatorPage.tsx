import { InputGroup, Form, Button, Container } from 'react-bootstrap'
import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function CalculatorPage() {
    const url = useRef<HTMLInputElement>(null);
    const navigate = useNavigate(); 
    function parseURL(){
        const urlVal = url.current?.value;
        console.log("urlVal" + urlVal);
        navigate("/Results", { state: { urlVal } });
    }

    return (
        <>
            <Container className='d-flex flex-column justify-content-center align-items-center' style={{ minHeight: "calc(100vh - 160px)" }}>
                <h3 className='text-center'>Calculator page</h3>
                <InputGroup>
                    <Form.Control
                    type="url"
                    placeholder="https://example.com"
                    ref={url}
                    />
                    <Button className='styledBtn' onClick={parseURL}>Add</Button>
                </InputGroup>
            </Container>
        </>
  )
}

export default CalculatorPage
