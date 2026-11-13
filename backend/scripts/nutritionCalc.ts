// Standard Food Calories Formula
// Total Calories = (Protein (g) X 4) + (Carbohydrates (g) X 4) + (Fat (g) X 9)
// Sugar cookie calorie recipe calorie calculation
// url = https://www.allrecipes.com/recipe/9870/easy-sugar-cookies/
/*
"2 3/4 cups all-purpose flour",
"1 teaspoon baking soad",
"1/2 teaspoon baking powder",
"1 cup butter, softened",
"1 1/2 cups white sugar",
"1 large egg",
"1 teaspoon vanilla extract"
*/

export function recipeCalc(protein: number, carbs: number, fat: number): number {
    return (protein * 4) + (carbs * 4) + (fat * 9);
}
// All variables are measured in grams. 
var protein = 1;
var carbs = 12;
var fat = 4;

var totalCal = recipeCalc(protein, carbs, fat);
console.log(`Total calories for cookie reciepe: ${totalCal} calories`);