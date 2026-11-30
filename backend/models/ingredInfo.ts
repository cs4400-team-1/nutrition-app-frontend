export interface ingredients {
    amount: number | { min: number; max: number; } | null,
    name: string,
    unit: string | null
}

export interface recipe {
    img: string | string[] | null | undefined, // url?
    servingSize: string | number | null | undefined,
    title: string,
    ingredients: ingredients[],
    calories: number,
    protein: number,
    fat: number,
    carbs: number,
    glutenFree: boolean,
    dairyFree: boolean,
    vegan: boolean
}

export type Portion = { unit: string; amount: number; grams: number };
export type NutrientMap = Record<string, number>;
export type Macros = { calories: number; protein: number; fat: number; carbs: number };