import { z } from "zod";

const StringOrNum = z.union([z.string(), z.number()]);

const Image = z.union([
  z.url(),
  z
    .record(z.string(), z.unknown())
    .transform((image) => {
      const urlField = z.url().safeParse(image.url);

      if (urlField.success) {
        return urlField.data;
      } else {
        return Object.values(image).find(
          (value) => z.url().safeParse(value).success,
        );
      }
    })
    .pipe(z.url()),
]);

export const RecipeSchema = z.object({
  "@type": z.union([
    z.literal("Recipe"),
    z.array(z.string()).refine((types) => types.includes("Recipe")),
  ]),
  name: z.string(),
  description: z.string().nullish(),
  image: z.union([Image, z.array(Image)]).nullish(),
  recipeIngredient: z.array(z.string()),
  recipeYield: z.union([z.string(), z.number(), z.array(z.string())]).nullish(),
  suitableForDiet: z.union([z.string(), z.array(z.string())]).nullish(),
  nutrition: z
    .object({
      servingSize: StringOrNum.nullish(),
      calories: StringOrNum.nullish(),
      proteinContent: StringOrNum.nullish(),
      carbohydrateContent: StringOrNum.nullish(),
      fatContent: StringOrNum.nullish(),
      saturatedFatContent: StringOrNum.nullish(),
      transFatContent: StringOrNum.nullish(),
      unsaturatedFatContent: StringOrNum.nullish(),
      fiberContent: StringOrNum.nullish(),
      sugarContent: StringOrNum.nullish(),
      sodiumContent: StringOrNum.nullish(),
      cholesterolContent: StringOrNum.nullish(),
    })
    .nullish(),
});

export type ExtractedRecipe = z.infer<typeof RecipeSchema>;

const GraphSchema = z.object({ "@graph": z.array(z.unknown()) });

export function extractRecipe(jsonLd: unknown): ExtractedRecipe | null {
  const blocks = (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).flat(8);

  const candidates = blocks
    .map((block) => {
      const graph = GraphSchema.safeParse(block);
      return graph.success ? graph.data["@graph"] : block;
    })
    .filter((block) => block != null)
    .flat();

  for (const candidate of candidates) {
    const recipe = RecipeSchema.safeParse(candidate);
    if (recipe.success) return recipe.data;
  }

  return null;
}
