import React, { useState, useEffect } from 'react'
import './BookShow.css'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

function BookShow() {
  const navigate = useNavigate()
  const location = useLocation()
  const { API_ENDPOINTS, apiRequest } = useApi()
  const [booksData, setBooksData] = useState([])
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState({})
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    // Get search query from URL
    const params = new URLSearchParams(location.search)
    const search = params.get('search') || ''
    setSearchQuery(search)
    fetchBooks(search)
  }, [location.search])

  const fetchBooks = async (search = '') => {
    setLoading(true)
    try {
      let url = API_ENDPOINTS.BOOKS
      if (search && search.trim()) {
        url += `?search=${encodeURIComponent(search.trim())}`
      }
      
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setBooksData(data)
      } else {
        console.error('Failed to fetch books')
        setBooksData([])
      }
    } catch (err) {
      console.error("Error fetching books:", err)
      setBooksData([])
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async (bookId, e) => {
    e.preventDefault()
    e.stopPropagation()

    const token = localStorage.getItem('token')
    if (!token) {
      alert('Please login to add items to cart')
      navigate('/signin')
      return
    }

    setAddingToCart({ ...addingToCart, [bookId]: true })

    try {
      const response = await apiRequest(API_ENDPOINTS.ADD_TO_CART, {
        method: 'POST',
        body: JSON.stringify({ bookId, quantity: 1 })
      })

      const data = await response.json()
      
      if (response.ok) {
        alert('Book added to cart!')
      } else {
        alert(data.message || 'Failed to add to cart')
      }
    } catch (error) {
      alert('Network error. Please try again.')
      console.error(error)
    } finally {
      setAddingToCart({ ...addingToCart, [bookId]: false })
    }
  }

  return (
    <>
      {searchQuery && (
        <div className="search-results-header">
          <h2>Search Results for "{searchQuery}"</h2>
          <button onClick={() => navigate('/')} className="clear-search-btn">
            Clear Search
          </button>
        </div>
      )}
      <div className='bookShowContainer'>
        {loading ? (
          <div className="loading">Loading books...</div>
        ) : booksData && booksData.length > 0 ? (
          booksData.map((book) => (
            <div className="book_container" key={book._id}>
              <Link to={`/book/${book._id}`} className="book-link">
                <img src={book.bookImage} alt={book.bookName} />
                <div className="book-info">
                  <h3>{book.bookName}</h3>
                  <p className="author">By {book.author}</p>
                  <p className="price">₹{book.price}</p>
                </div>
              </Link>
              <div className="book-actions">
                <Link to={`/book/${book._id}`} className="btn-view">
                  View Details
                </Link>
                <button 
                  onClick={(e) => handleAddToCart(book._id, e)}
                  className="btn-add-cart"
                  disabled={addingToCart[book._id]}
                >
                  {addingToCart[book._id] ? 'Adding...' : 'Add to Cart'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="no-books">
            {searchQuery ? `No books found for "${searchQuery}"` : 'No books found.'}
          </div>
        )}
      </div>

      <div className="addbookButton">
        <Link to={"/newbook"}>
          <i className="fa-solid fa-plus fa-2xl"></i>
        </Link>
      </div>
    </>
  )
}

export default BookShow
