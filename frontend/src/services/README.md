# Services Layer

This folder contains service layers interfacing with the backend database API.

### Recommended Files:
- `api.js`: Axios instance base configuration (with baseURL, custom interceptors for adding Auth bearer tokens).
- `authService.js`: Methods for validating login credentials, parsing JWT tokens, and logging out.
- `duesService.js`: Methods for mobile money (MoMo) integration, paying dues, and fetching payment logs.
- `courseService.js`: Methods for registering courses and downloading lecture slides.
