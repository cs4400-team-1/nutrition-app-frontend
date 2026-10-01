/** Dietary tags a recipe can carry. Drives the filter chips and card badges. */
export const DIETARY_TAGS = [
  'Vegetarian',
  'Vegan',
  'Gluten-Free',
  'Dairy-Free',
  'Nut-Free',
  'High-Protein',
  'Low-Carb',
  'Keto',
] as const;

export type DietaryTag = (typeof DIETARY_TAGS)[number];

export type Recipe = {
  id: string;
  name: string;
  tags: DietaryTag[];
  /** ISO date (YYYY-MM-DD) so it sorts correctly as a plain string. */
  dateSaved: string;
  imageUrl?: string;
};

export type SortMode = 'newest' | 'oldest' | 'a-z' | 'z-a';

export const SORT_LABELS: Record<SortMode, string> = {
  newest: 'Newest saved',
  oldest: 'Oldest saved',
  'a-z': 'Name (A–Z)',
  'z-a': 'Name (Z–A)',
};
