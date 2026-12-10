import { Container, Row, Col,  } from 'react-bootstrap'
import { useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Spinner from '../components/spinner'
import { type recipe} from '../models/recipe';
import { type FilterOptions, filters } from '../components/filters';

function ResultsPage() {
    const { state } = useLocation();
    const [recipe, setRecipe] = useState<recipe>();
    const [loading, setLoading] = useState(false);
    const url = state?.urlVal as String | undefined;
    const activeFilters = state?.activeFilters as String[] | undefined;
    const filterOptions = state?.filterOptions as FilterOptions | undefined;
    const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';
    console.log("url is " + url);
    if (!url) {
        return <Navigate to="/Calculator" replace />;
    }

    const servings = Number(recipe?.servingSize);
    const proteinPerServing = recipe?.protein != null && servings > 0 ? recipe.protein / servings : null;
    const meetsProtein = proteinPerServing != null && filterOptions?.minProtein != null && proteinPerServing >= filterOptions?.minProtein;
    const carbPerServing = recipe?.carbs != null && servings > 0 ? recipe.carbs / servings : null;
    const meetsCarb = carbPerServing != null && filterOptions?.maxCarbs != null && carbPerServing <= filterOptions?.maxCarbs;
    const caloriesPerServing = recipe?.calories != null && servings > 0 ? recipe.calories / servings : null;
    const meetsCalories = caloriesPerServing != null && filterOptions?.maxCalories != null && caloriesPerServing <= filterOptions.maxCalories;

    type Amount = number | { min: number; max: number } | null;

    const formatAmount = (amount: Amount): string => {
        if (amount === null) return '';
        if (typeof amount === 'number') return String(amount);
        return `${amount.min}-${amount.max}`;
    };

    type Img = string | string[] | null | undefined;

    const getImg = (img: Img): string | undefined =>
        Array.isArray(img) ? img[0] : img ?? undefined;

    useEffect(() => {
        async function getResults(){
            setLoading(true);
            const res = await fetch(`${API_BASE}/api/process-recipe`, {
                method: 'POST',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url }),
            });
            const parsedRecipe: any = await res.json();
            console.log(parsedRecipe);
            setLoading(false);
            setRecipe(parsedRecipe);
        }
        getResults();
        
    }, []);


  return (
    <>
        {loading ? (
            <div style={{ height: 300, textAlign: 'center' }}>
                <Spinner fullPage={false} />
                <span >Calculating nutritional information ...</span>
            </div>
        ) : (
        <Container className="py-4">
            <h2 className="text-center mb-4">Results</h2>

            <Row className="align-items-start g-4">
                <Col md={4}>
                    <div
                    className="w-100 rounded"
                    style={{
                        aspectRatio: "1 / 1",
                        backgroundColor: "#f0f0f0",
                        backgroundImage: `url(${getImg(recipe?.img)})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                    }}
                    />
                </Col>

                {/* details */}
                <Col md={8}>
                    <div className="d-flex align-items-baseline gap-3 mb-3">
                        <span className="fs-5">{recipe?.title}</span>
                        {recipe?.servingSize && (<small className="text-muted">Serving Size: {recipe?.servingSize}</small>)}
                    </div>

                    <div className="border border-dark rounded-3 p-3">
                        <div className="fs-5 mb-1">Ingredients:</div>
                            {recipe?.ingredients && recipe?.ingredients.length > 0 && recipe?.ingredients.map((ingred: any, index) => (
                                <div key={index} className="small">
                                    {formatAmount(ingred.amount)} {ingred.unit} {ingred.name}<br/>
                                    {ingred.notes && (<span>note: {ingred.notes}</span>)}
                                </div>
                                )
                        )}
                    </div>
                    <div className="border border-dark rounded-3 p-3">
                    <div className="fs-5 mb-1">Filters Selected:</div>
                        {activeFilters && activeFilters.includes("dairyFree") && (<span className={`tag ${recipe?.dairyFree ? 'green' : 'red'}`}>{filters.find(o => o.id === "dairyFree")?.label ?? "dairyFree"}</span>)}
                        {activeFilters && activeFilters.includes("glutenFree") && (<span className={`tag ${recipe?.glutenFree ? 'green' : 'red'}`}>{filters.find(o => o.id === "glutenFree")?.label ?? "glutenFree"}</span>)}
                        {activeFilters && activeFilters.includes("vegan") && (<span className={`tag ${recipe?.vegan ? 'green' : 'red'}`}>{filters.find(o => o.id === "vegan")?.label ?? "vegan"}</span>)}
                        {activeFilters && activeFilters.includes("highProtein") && (<span className={`tag ${meetsProtein ? 'green' : 'red'}`}>{filters.find(o => o.id === "highProtein")?.label ?? "highProtein"} {filterOptions?.minProtein}g</span>)}
                        {activeFilters && activeFilters.includes("lowCarb") && (<span className={`tag ${meetsCarb ? 'green' : 'red'}`}>{filters.find(o => o.id === "lowCarb")?.label ?? "lowCarb"} {filterOptions?.maxCarbs}g</span>)}
                        {activeFilters && activeFilters.includes("lowCalorie") && (<span className={`tag ${meetsCalories ? 'green' : 'red'}`}>{filters.find(o => o.id === "lowCalorie")?.label ?? "lowCalorie"} {filterOptions?.maxCalories}</span>)}
                        {!activeFilters && <p>No Filters Selected</p>}
                    </div>
                </Col>
            </Row>
        </Container>
        )}
    </>
  )
}

export default ResultsPage
