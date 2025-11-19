# Frontend Setup Guide

## Environment Variables

This project uses environment variables for API configuration. Follow these steps to set up:

### 1. Create `.env` file

Create a `.env` file in the `frontend` directory (same level as `package.json`) with the following content:

```env
VITE_API_BASE_URL=http://localhost:8000
```

### 2. Environment Variable Format

- **VITE_API_BASE_URL**: The base URL for your backend API
  - For local development: `http://localhost:8000`
  - For production: Replace with your production API URL (e.g., `https://api.yourdomain.com`)

### 3. Important Notes

- All environment variables in Vite must be prefixed with `VITE_` to be accessible in the client-side code
- After creating or modifying the `.env` file, restart your development server
- The `.env` file should NOT be committed to version control (it's already in `.gitignore`)
- Use `.env.example` as a template for other developers

### 4. Using the API Context

The project uses a Context API to manage API endpoints. All components use the `useApi` hook:

```jsx
import { useApi } from '../context/ApiContext.jsx'

function MyComponent() {
  const { API_ENDPOINTS, apiRequest } = useApi()
  
  // Use API_ENDPOINTS for URLs
  const response = await fetch(API_ENDPOINTS.BOOKS)
  
  // Use apiRequest for authenticated requests
  const response = await apiRequest(API_ENDPOINTS.ADD_TO_CART, {
    method: 'POST',
    body: JSON.stringify({ bookId, quantity: 1 })
  })
}
```

### 5. Available API Endpoints

The Context API provides the following endpoints:

- `API_ENDPOINTS.SIGNUP` - User registration
- `API_ENDPOINTS.SIGNIN` - User login
- `API_ENDPOINTS.BOOKS` - Get all books
- `API_ENDPOINTS.BOOK_BY_ID(id)` - Get book by ID
- `API_ENDPOINTS.ADD_BOOK` - Add new book
- `API_ENDPOINTS.CART` - Get user's cart
- `API_ENDPOINTS.ADD_TO_CART` - Add item to cart
- `API_ENDPOINTS.UPDATE_CART` - Update cart item quantity
- `API_ENDPOINTS.REMOVE_FROM_CART(bookId)` - Remove item from cart
- `API_ENDPOINTS.CLEAR_CART` - Clear entire cart

### 6. Running the Application

1. Install dependencies: `npm install`
2. Create `.env` file with your API URL
3. Start development server: `npm run dev`
4. The app will be available at `http://localhost:5173` (or the port Vite assigns)

