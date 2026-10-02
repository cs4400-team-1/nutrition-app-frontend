import { useMemo, useState } from 'react';
import RecipeCard from '../components/RecipeCard';
import { PLACEHOLDER_RECIPES, filterRecipes, sortRecipes } from '../../lib/recipes';
import { DIETARY_TAGS, SORT_LABELS, type DietaryTag, type Recipe, type SortMode } from '../../types/recipe';
import './libraryPage.css';

export default function LibraryPage() {
  const [recipes] = useState<Recipe[]>(PLACEHOLDER_RECIPES);
  const [activeTags, setActiveTags] = useState<DietaryTag[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [showFilters, setShowFilters] = useState(false);

  const visible = useMemo(
    () => sortRecipes(filterRecipes(recipes, activeTags), sortMode),
    [recipes, activeTags, sortMode],
  );

  const toggleTag = (tag: DietaryTag) =>
    setActiveTags((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
    );

  //TODO navigate to the recipe page once it exists
  const openRecipe = (recipe: Recipe) =>
    console.log(`Opening recipe page for "${recipe.name}" (id ${recipe.id})`);

  return (
    <div className="library">
      <div className="library__bar">
        <p className="library__count">
          {activeTags.length > 0
            ? `${visible.length} of ${recipes.length} saved recipes`
            : `${recipes.length} saved recipes`}
        </p>

        <div className="library__controls">
          <button
            type="button"
            className={showFilters ? 'library__button library__button--active' : 'library__button'}
            aria-expanded={showFilters}
            onClick={() => setShowFilters(!showFilters)}
          >
            Filter{activeTags.length > 0 ? ` · ${activeTags.length}` : ''}
          </button>

          <select
            className="library__select"
            aria-label="Sort recipes"
            value={sortMode}
            onChange={(event) => setSortMode(event.target.value as SortMode)}
          >
            {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
              <option key={mode} value={mode}>
                {SORT_LABELS[mode]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showFilters && (
        <div className="library__filters">
          {DIETARY_TAGS.map((tag) => {
            const on = activeTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                className={on ? 'library__chip library__chip--on' : 'library__chip'}
                aria-pressed={on}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            );
          })}

          {activeTags.length > 0 && (
            <button type="button" className="library__clear" onClick={() => setActiveTags([])}>
              Clear
            </button>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <p className="library__empty">No saved recipes match those tags.</p>
      ) : (
        <div className="library__grid">
          {visible.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onOpen={openRecipe} />
          ))}
        </div>
      )}
    </div>
  );
}
