# Installation

Required tools:

- Node v24.x (Should come with an npm installation)
- NPM v11.x (or greater)
    -This should be included with the Node.js installation
- An OpenRouter API key
- A Supabase project


To install:

1. Download or clone the repo
2. Change directory to the backend/ directory
  a. Create a .env file from the .env.example file
     i. Change the SUPABASE_URL environment variable to point at your Supabase project
     ii. Change the connectionstring environment variable to point at your Supabase database (You may have to use the connection pool URL)
     iii. Change the OPENROUTER_API_KEY environment variable to be your OpenRouter API key
     iv. Set the PORT to 5000
  b. Run `npm install` in the backend folder
  c. Run npm run build to build the backend
  d. Run npm start to start the backend
3. Open a new terminal and change directory to the frontend/ directory
  a. Create a .env file from the .env.example file
    i. Change the VITE_SUPABASE_URL environment variable to point at your Supabase project
   ii. Change the VITE_SUPABASE_PUBLISHABLE_KEY environment variable to be your Supabase publishable key
  b. Run npm install
  c. Run npm run dev to start the dev server
4. Visit the site at http://localhost:5173/
# User Guide

Users land on the page below where you can enter a recipe's URL to view it's nutritional information. Below the URL input field are the filter options, and users can select any filter by clicking on it. The filter will be displayed in the nutritional information page and will clearly indicate with red/green colors whether the recipe fits the selected preferences of the user.

![home page](assets/home.png)

The results page will display an image from the recipe's URL along with the ingredients, serving size, and title. Below this information will be the filters selected indicating to the user what filters match, hightlighted with red or green.

![results page](assets/results.png)
