import { formatDateSaved } from '../../lib/recipes';
import type { Recipe } from '../../types/recipe';
import './RecipeCard.css';

type RecipeCardProps = {
  recipe: Recipe;
  /** Omit to render a read-only card (no pointer, no hover, not focusable). */
  onOpen?: (recipe: Recipe) => void;
};

export default function RecipeCard({ recipe, onOpen }: RecipeCardProps) {
  const clickable = Boolean(onOpen);

  return (
    <article
      className={clickable ? 'recipe-card recipe-card--clickable' : 'recipe-card'}
      role={clickable ? 'button' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={() => onOpen?.(recipe)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen?.(recipe);
        }
      }}
    >
      <div className="recipe-card__media">
        {recipe.imageUrl ? (
          <img src={recipe.imageUrl} alt={recipe.name} />
        ) : (
          /* Placeholder until recipes carry real photos */
          <span role="img" aria-label="No photo yet">
            &#127859;
          </span>
        )}
      </div>

      <div className="recipe-card__body">
        <h3 className="recipe-card__name">{recipe.name}</h3>

        <div className="recipe-card__tags">
          {recipe.tags.map((tag) => (
            <span key={tag} className="recipe-card__tag">
              {tag}
            </span>
          ))}
        </div>

        <p className="recipe-card__date">Saved {formatDateSaved(recipe.dateSaved)}</p>
      </div>
    </article>
  );
}
