# System Designer: React Frontend

Welcome to **System Designer's** React frontend - a tool to visualise your server architecture visually.

Website - https://system.aditya-r.com/  
Backend - https://github.com/adityaranganathan/systemdesigner

## Features

- Create, modify, and visualize server systems
- Visualise load balancing

## Tech Stack

- **React.js** for UI.
- **Chakra UI** for design.
- **Golang** for backend

## Run and build

Run `npm ci` and `npm run dev`. The development build expects the Go API at `http://localhost:5000`. Run `npm run build` for the production bundle. nginx serves `dist/` and proxies `/api/` on the same origin. See the [backend deployment instructions](https://github.com/adityaranganathan/systemdesigner) for the service, health check, and rollback.
