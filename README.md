# Nutrition App

Visit at http://54.243.15.175/ 

# Project Description

A full stack nutrition analysis app that extracts ingredients from any recipe URL and calculates per-serving macronutrient totals using a custom-built food database seeded from USDA FoodData Central. With the calculations, it defines the best option for the restrictions/filters selected with alternatives so anyone can enjoy a recipe regardless of restrictions.

# Problem This Program Addresses

This creates a way for a user to look up any recipe on the web and convert it to helpful nutritional information.

# Cloud Provider & Services Used

This project uses AWS

## Service Purpose

| Service | Purpose |
| :--- | :--- |
| **Amazon EC2** (`t3.micro` / Amazon Linux 2023) | This hosts the full-stack Node.js/Express API and compiled React frontend |
| **Amazon RDS for PostgreSQL 16** (`db.t4g.micro`) | The relational database storing the app's data |
| **Amazon Cognito** (User Pool & Web App Client) | The managed user registration, email verification links, password policies, and JWT authentication |
| **Amazon ECR** | Holds the private Docker container registry which holds the production builds |
| **AWS IAM & GitHub OIDC** | This creates keyless CI/CD authentication with OIDC and least-privilege EC2 instance profile permissions |
| **Amazon VPC & Security Groups** | The network isolation restricts RDS access strictly to the EC2 app's security group |
| **AWS Systems Manager (Session Manager)** | Creates secure, SSH-less admin access to the EC2 instance without exposing port 22 |

# Architecture Diagram & Explanation

## Diagram

![diagram](image.png)

## How it works

1. Frontend & Backend: A Docker image compiles the React/Vite frontend into static assets and is served by the Node.js/Express backend on port 5000, mapped to port 80 on EC2.
2. Authentication Flow: Users sign up and sign in using Amazon Cognito via aws-amplify. Cognito can send a verification link to confirm new accounts and issues a JWT ID token, which the Express backend can verify.
3. Database & Network Isolation: It runs Amazon RDS for PostgreSQL runs with publicly_accessible = false. Its security group accepts inbound TCP traffic on port 5432 exclusively from the EC2 security group, and all the database connections have sslmode=verify-full using AWS's official RDS Root CA certification.
4. Outbound Security Controls: The EC2 security group restricts outbound traffic to TCP 443 (for ECR, SSM, Cognito, OpenRouter) and TCP 5432 (for RDS), while RDS has no outbound internet rules.

# Installation

Required tools:

- Node v24.x (Should come with an npm installation)
- NPM v11.x (or greater)
  - This should be included with the Node.js installation
- An OpenRouter API key
- An AWS account with a Cognito User Pool & PostgreSQL database (Amazon RDS or local PostgreSQL 16+ with `pgvector`)

To install:

1. Download or clone the repo
2. Change directory to the `backend/` directory
   a. Create a `.env` file from the `.env.example` file
      i. Change the `COGNITO_USER_POOL_ID` environment variable to your AWS Cognito User Pool ID
      ii. Change the `COGNITO_CLIENT_ID` environment variable to your AWS Cognito App Client ID
      iii. Change the `connectionstring` environment variable to point at your PostgreSQL database (e.g., local Postgres or Amazon RDS)
      iv. Change the `OPENROUTER_API_KEY` environment variable to be your OpenRouter API key
      v. Set the `PORT` to `5000`
   b. Run `npm install` in the `backend` folder
   c. Run `npx prisma generate` in the `backend` folder
   d. Run `npm run build` to build the backend
   e. Run `npm start` to start the backend
3. Open a new terminal and change directory to the `frontend/` directory
   a. Create a `.env.local` (or `.env`) file from the `.env.example` file
      i. Change the `VITE_COGNITO_USER_POOL_ID` environment variable to your AWS Cognito User Pool ID
      ii. Change the `VITE_COGNITO_CLIENT_ID` environment variable to your AWS Cognito App Client ID
      iii. Set `VITE_API_BASE_URL` to `http://localhost:5000`
   b. Run `npm install`
   c. Run `npm run dev` to start the dev server
4. Visit the site at `http://localhost:5173/`


# How to configure and deploy the solution

1. First clone the Repository
```
git clone https://github.com/cs4400-team-1/nutrition-app-frontend/tree/assignment
```
2. Add ENV Configuration

Create frontend/.env.local and backend/.env for local development:
frontend/.env.local
env
```
VITE_COGNITO_USER_POOL_ID=
VITE_COGNITO_CLIENT_ID=
VITE_API_BASE_URL=
```
backend/.env
env
```
connectionstring=postgresql://<input: user>:password@localhost:5432/<input: dbname>
PORT=5000
OPENROUTER_API_KEY=
COGNITO_USER_POOL_ID=
COGNITO_CLIENT_ID=
```

3. Add GitHub Action's Secrets & Variables
In the GitHub repository under Settings > Secrets and variables > Actions:
- Repository Secrets:
	- AWS_ROLE_ARN: ARN of the IAM role trusted by GitHub OIDC
	- VITE_COGNITO_USER_POOL_ID: Cognito User Pool ID outputted by Terraform
	- VITE_COGNITO_CLIENT_ID: Cognito App Client ID outputtted by Terraform
- Repository Variables:
	- ECR_REPOSITORY: 

# Terraform deployment instructions

1. Create terraform.tfvars which holds the secrets needed (keep in mind that it should never be pushed and should be in .gitignore.)
- dbpassword = 
- openrouter_api_key =
2. Initialize, validate, plan, and apply Terraform
```
terraform init
terraform validate
terraform fmt
terraform plan
terraform apply
```
4. Initialize the Database Schema (for first time Setup):
Connect to the EC2 instance with Session Manager (SSM) and push the Prisma schema to RDS
```
IMAGE=$(sudo docker inspect app --format='{{.Config.Image}}')
sudo docker run --rm --env-file /etc/app.env $IMAGE npx prisma db push
```

# Identity management and required permissions

## This follows the Principle of Least Privilege:
1. CI/CD Identity Role:
	- This uses OpenID Connect (githubusercontent.com) scoped only to the nutrition-app-frontend repo and assignment branch.
	- The permissions are scoped to ECR authentication and image push actions.
2. EC2 Runtime Identity Role:
	- It has AmazonEC2ContainerRegistryReadOnly which allows EC2 to pull container images from ECR without write or delete access.
	- It has AmazonSSMManagedInstanceCore which enables encrypted shell access with AWS Systems Manager Session Manager.
3. End-User Identity Role (for Amazon Cognito):
	- This enforces email verification and password rules (like minimum 8 characters with uppercase, lowercase, and numeric characters).
	- The backend API routes are protected by JWT verification middleware.

# How to run the tests

## Backend Tests

Uses Node's built-in test runner (node:test):
```
cd backend
npm ci
npm test
```

## Frontend Tests

Uses Vitest for unit tests and Playwright (Chromium) for browser E2E tests:
```
cd frontend
npm ci
npm run test:unit
npx playwright install --with-deps chromium
npm test
```

# How the CI/CD pipeline works

## Automated workflows are in .github/workflows/:
1. Test Workflow (test.yml):
	• This is triggered automatically on pull requests on the branch assignment.
	• It runs npm run test:unit and Playwright E2E tests for frontend/, and npm test for backend/ at the same time.
2. Security Scanning & Deployment Workflow (deploy.yml):
	• Triggers on pushes to assignment branch only after all test.yml jobs pass.
	• It authenticates to AWS with OIDC and builds the Docker image (including AWS's RDS Root CA certificate).
	• It runs Trivy Infrastructure-as-Code (config) and Trivy Container Image (image) security scans (severity: CRITICAL, exit-code: 1), blocking deployment if any critical misconfiguration.
	• Pushes the  image tagged with both latest to Amazon ECR.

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
