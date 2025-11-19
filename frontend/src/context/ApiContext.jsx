import React, { createContext, useContext } from 'react'

// Get API base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Create API endpoints object
const API_ENDPOINTS = {
  // Auth endpoints
  SIGNUP: `${API_BASE_URL}/signup`,
  SIGNIN: `${API_BASE_URL}/signin`,
  
  // Book endpoints
  BOOKS: `${API_BASE_URL}/books`,
  BOOK_BY_ID: (id) => `${API_BASE_URL}/books/${id}`,
  ADD_BOOK: `${API_BASE_URL}/book`,
  MY_BOOKS: `${API_BASE_URL}/mybooks`,
  UPDATE_BOOK: (id) => `${API_BASE_URL}/book/${id}`,
  DELETE_BOOK: (id) => `${API_BASE_URL}/book/${id}`,
  
  // Cart endpoints
  CART: `${API_BASE_URL}/cart`,
  ADD_TO_CART: `${API_BASE_URL}/cart/add`,
  UPDATE_CART: `${API_BASE_URL}/cart/update`,
  REMOVE_FROM_CART: (bookId) => `${API_BASE_URL}/cart/remove/${bookId}`,
  CLEAR_CART: `${API_BASE_URL}/cart/clear`,
}

// Create the context
const ApiContext = createContext()

// Custom hook to use the API context
export const useApi = () => {
  const context = useContext(ApiContext)
  if (!context) {
    throw new Error('useApi must be used within an ApiProvider')
  }
  return context
}

// API Provider component
export const ApiProvider = ({ children }) => {
  // Helper function to get auth headers
  const getAuthHeaders = () => {
    const token = localStorage.getItem('token')
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    }
  }

  // Helper function for authenticated requests
  const apiRequest = async (url, options = {}) => {
    const headers = {
      ...getAuthHeaders(),
      ...options.headers
    }

    const response = await fetch(url, {
      ...options,
      headers
    })

    return response
  }

  const value = {
    API_BASE_URL,
    API_ENDPOINTS,
    getAuthHeaders,
    apiRequest
  }

  return (
    <ApiContext.Provider value={value}>
      {children}
    </ApiContext.Provider>
  )
}

export default ApiContext

