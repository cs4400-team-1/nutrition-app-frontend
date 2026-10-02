import type { DietaryTag, Recipe, SortMode } from '../types/recipe';

/**
 * Stand-in for the saved-recipes API. Replace this export with the real fetch
 * once the back end lands — nothing else in the library needs to change.
 */
export const PLACEHOLDER_RECIPES: Recipe[] = [
  { id: '1', name: 'Avocado Toast', tags: ['Vegetarian', 'Dairy-Free'], dateSaved: '2026-09-28' },
  { id: '2', name: 'Chicken Burrito Bowl', tags: ['High-Protein', 'Gluten-Free'], dateSaved: '2026-09-21' },
  { id: '3', name: 'Lentil Curry', tags: ['Vegan', 'Vegetarian', 'Gluten-Free'], dateSaved: '2026-09-14' },
  { id: '4', name: 'Greek Yogurt Parfait', tags: ['Vegetarian', 'High-Protein'], dateSaved: '2026-09-09' },
  { id: '5', name: 'Salmon & Asparagus', tags: ['High-Protein', 'Low-Carb', 'Keto'], dateSaved: '2026-09-02' },
  { id: '6', name: 'Banana Oat Pancakes', tags: ['Vegetarian', 'Nut-Free'], dateSaved: '2026-08-27' },
  { id: '7', name: 'Steak Lettuce Wraps', tags: ['Keto', 'Low-Carb', 'Dairy-Free'], dateSaved: '2026-08-19' },
  { id: '8', name: 'Tofu Stir Fry', tags: ['Vegan', 'Vegetarian', 'Dairy-Free'], dateSaved: '2026-08-11' },
];

/**
 * Keeps a recipe when it matches at least one active tag.
 * An empty selection means "no filter", so everything is kept.
 */
export function filterRecipes(recipes: Recipe[], activeTags: DietaryTag[]): Recipe[] {
  if (activeTags.length === 0) return recipes;
  return recipes.filter((recipe) => recipe.tags.some((tag) => activeTags.includes(tag)));
}

/** Returns a new sorted array; never mutates the input. */
export function sortRecipes(recipes: Recipe[], mode: SortMode): Recipe[] {
  const sorted = [...recipes];

  switch (mode) {
    case 'newest':
      return sorted.sort((a, b) => b.dateSaved.localeCompare(a.dateSaved));
    case 'oldest':
      return sorted.sort((a, b) => a.dateSaved.localeCompare(b.dateSaved));
    case 'a-z':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'z-a':
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
  }
}

export function formatDateSaved(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
