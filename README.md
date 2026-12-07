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
  c. Run `npx prisma generate` in the backend folder
  d. Run npm run build to build the backend
  e. Run npm start to start the backend
4. Open a new terminal and change directory to the frontend/ directory
  a. Create a .env file from the .env.example file
    i. Change the VITE_SUPABASE_URL environment variable to point at your Supabase project
   ii. Change the VITE_SUPABASE_PUBLISHABLE_KEY environment variable to be your Supabase publishable key
  b. Run npm install
  c. Run npm run dev to start the dev server
5. Visit the site at http://localhost:5173/
# User Guide

If this is your first time using the app, click the sign up button in the top right corner as shown below.

![home_page](assets/signup_highlight.png)

On the next screen enter your preferred name, a valid email address, and a password that is 6 or more characters long. After that click the Sign up button.

![signup_page](assets/signup.png)

If you’re a returning or frequent user click the sign in button on the page below, only if you’re not signed in already. 
![home_page](assets/signin_highlight.png)

Next enter your email address and password used when signing up.

![signin_page](assets/signin.png)

Users will then land on the page below where you can enter a recipe's URL to view it's nutritional information. 
Below the URL input field are the filter options, and users can select any filter by clicking on it. The filter will be displayed on the nutritional information page.

![home page](assets/home.png)

The results page will display an image from the recipe's URL along with the ingredients, serving size, and title. 
Below this information will be the filters selected, indicating to the user what filters match, highlighted in red meaning no match or green meaning perfect match.

![results page](assets/results.png)

Clicking on the word Library in the dashboard will take users to the library page. 
This page displays all saved recipes as cards, including the recipe name, the filters it matches, a photo of the food, and the date it was saved. 
Hovering over a recipe will highlight the card with a blue outline.

![library_page](assets/library.png)

Clicking on the word Profile in the top right of the dashboard will take users to the user page. 
On this page users can edit their profile info such as their username, email address, language, theme, or even delete the account. 
The theme cycles through matching the browser system theme, light, and dark themes with each click. 

![home_page](assets/profile_highlight.png)

![profile_page](assets/profile.png)

When changing the username or email address, a dialog box will appear asking the user to enter the new username or email address. 
After entering the new name or email, clicking the OK button will display it on the user page. 
Clicking the Cancel button will stop the process. 

![profile_page](assets/profile_update.png)

You can exit any page at any time by clicking go back one page on the browser, or exit to the home page by clicking the Nutrition App title or Calculator button at the top of the screen. 

![home_page](assets/home_return.png)

You can also sign out at anytime by clicking the sign out button in the top right corner at anytime time. 
Doing so will take you back to the sign in page. 

![home_page](assets/signout_highlight.png)
