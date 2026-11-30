import { InputGroup, Form, Button, Container } from 'react-bootstrap'
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type FilterOptions } from '../components/filters';
import FilterModal from '../components/filters';

function CalculatorPage() {
    const [activeFilters, setActiveFilters] = useState<string[]>([]);
    const toggleFilter = (id: string) => {
        const updateFilters = activeFilters.includes(id) ? activeFilters.filter(f => f !== id) : [...activeFilters, id];
        setActiveFilters(updateFilters);
    };

    const [filterOptions, setFilterOptions] = useState<FilterOptions>(():FilterOptions => {
        const savedOptions = localStorage.getItem('filterQuantity');
        return savedOptions ? JSON.parse(savedOptions) : {minProtein: 20,
        maxCarbs: 50,
        maxCalories: 500
        };
    });

    const saveOptions = (filters: FilterOptions) => {
        setFilterOptions(filters);
    }
    const url = useRef<HTMLInputElement>(null);
    const navigate = useNavigate(); 
    function parseURL(){
        const urlVal = url.current?.value;
        console.log("urlVal" + urlVal);
        navigate("/Results", { state: { urlVal, activeFilters, filterOptions } });
    }

    return (
        <>
            <Container className='d-flex flex-column justify-content-center align-items-center gap-3' style={{ minHeight: "calc(100vh - 160px)" }}>
                <h3 className='text-center'>Calculator page</h3>
                <InputGroup>
                    <Form.Control
                    type="url"
                    placeholder="https://example.com"
                    ref={url}
                    />
                    <Button className='styledBtn' onClick={parseURL}>Add</Button>
                </InputGroup>
                <FilterModal activeFilters={activeFilters} onToggleFilter={toggleFilter} onClearFilters={() => setActiveFilters([])} filterOptions={filterOptions} onFilterOptionsChange={saveOptions}></FilterModal>
            </Container>
        </>
  )
}

export default CalculatorPage
