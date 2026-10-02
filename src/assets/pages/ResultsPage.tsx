import { Container, Row, Col,  } from 'react-bootstrap'
import { useLocation, Navigate } from 'react-router-dom';

function ResultsPage() {
    const { state } = useLocation();
    const url = state?.urlVal as String | undefined;
    const activeFilters = state?.activeFilters as String[] | undefined;
    console.log(url);
    if (!url) {
        return <Navigate to="/Calculator" replace />;
    }


  return (
    <>
        <Container className="py-4">
            <h2 className="text-center mb-4">Results</h2>

            <Row className="align-items-start g-4">
                <Col md={4}>
                    <div
                    className="w-100 rounded"
                    style={{
                        aspectRatio: "1 / 1",
                        backgroundColor: "#f0f0f0",
                        backgroundImage:
                        "linear-gradient(45deg, #e0e0e0 25%, transparent 25%, transparent 75%, #e0e0e0 75%), linear-gradient(45deg, #e0e0e0 25%, transparent 25%, transparent 75%, #e0e0e0 75%)",
                        backgroundSize: "20px 20px",
                        backgroundPosition: "0 0, 10px 10px",
                    }}
                    />
                </Col>

                {/* details */}
                <Col md={8}>
                    <div className="d-flex align-items-baseline gap-3 mb-3">
                        <span className="fs-5">Recipe Title</span>
                        <small className="text-muted">Serving Size: number</small>
                    </div>

                    <div className="border border-dark rounded-3 p-3">
                        <div className="fs-5 mb-1">Ingredients:</div>
                            <div key={1} className="small">
                                Ingredient 1
                            </div>
                            <div key={2} className="small">
                                Ingredient 2
                            </div>
                            <div key={3} className="small">
                                Ingredient 3
                            </div>
                            <div key={4} className="small">
                                Ingredient 4
                            </div>
                            <div key={5} className="small">
                                Ingredient 5
                            </div>
                            <div key={6} className="small">
                                Ingredient 6
                            </div>
                            <div key={7} className="small">
                                Ingredient 7
                            </div>
                    </div>
                    <div className="border border-dark rounded-3 p-3">
                    <div className="fs-5 mb-1">Filters Selected:</div>
                        {activeFilters && activeFilters.map((filter) => <div key={1} className="small">{filter}</div>)}
                        {!activeFilters && <p>No Filters Selected</p>}
                    </div>
                </Col>
            </Row>
        </Container>
    </>
  )
}

export default ResultsPage
