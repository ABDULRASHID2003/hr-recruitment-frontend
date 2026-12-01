# HR Recruitment Frontend

A React frontend for an HR recruitment workflow, with separate experiences for HR users and job applicants. The interface is structured to work with a compatible backend API.

## Current interface areas

### HR

- HR dashboard
- Applications
- Applicants
- Recruitment pipeline

### Applicant

- Applicant dashboard
- Job and application area
- Registration and login

The routes and role-based navigation are defined in src/App.js.

## Technology

- React
- React Router
- Axios
- React Toastify
- Lucide React
- Create React App (react-scripts)

## Requirements

- Node.js
- npm
- A compatible backend API for authentication and live recruitment data

## Run locally

~~~bash
git clone https://github.com/ABDULRASHID2003/hr-recruitment-frontend.git
cd hr-recruitment-frontend
npm install
npm start
~~~

The development server uses the Create React App default local address.

## Backend configuration

The API client in src/utils/api.js uses the REACT_APP_API_URL environment variable and appends /api. If it is not set, the frontend uses the configured development proxy at http://localhost:5000.

Create a local .env file when needed:

~~~env
REACT_APP_API_URL=http://localhost:5000
~~~

Do not commit real credentials, access tokens or private environment files.

The frontend stores the authentication token in browser local storage and sends it as a bearer token with API requests. A compatible backend must implement the expected authentication and recruitment endpoints.

## Production build

~~~bash
npm run build
~~~

The production output is generated in the build/ directory.

## Scope and status

This repository contains the frontend only. It does not include the backend service or prove that authentication, applicant records, job listings or recruitment workflows are operational. Those require a running and compatible API.

No application code or backend behaviour was changed as part of this documentation update.
