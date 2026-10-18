# Installation

Required tools:

- Node v24.x (Should come with an npm installation)

To install:

- Download or clone the repo
- Run `npm install` in the frontend and the backend folder
- Run `npm run dev` to start the frontned dev server
- Run `npm run build` and `npm run start` to start the backend dev server
- Visit the site at `http://localhost:5173/`

# User Guide

Users land on the page below where you can enter a recipe's URL to view it's nutritional information. Below the URL input field are the filter options, and users can select any filter by clicking on it. The filter will be displayed in the nutritional information page and will clearly indicate with red/green colors whether the recipe fits the selected preferences of the user.

![home page](assets/home.png)

The results page will display an image from the recipe's URL along with the ingredients, serving size, and title. Below this information will be the filters selected indicating to the user what filters match, hightlighted with red or green.

![results page](assets/results.png)