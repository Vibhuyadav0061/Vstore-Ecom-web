import React, { useState, useEffect } from 'react'
import './User.css'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

function User() {
  const navigate = useNavigate()
  const { API_ENDPOINTS } = useApi()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [myBooks, setMyBooks] = useState([])
  const [booksLoading, setBooksLoading] = useState(false)
  const [cartCount, setCartCount] = useState(0)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (e) {
        console.error('Error parsing user data:', e)
      }
    } else {
      navigate('/signin')
    }
    setLoading(false)
  }, [navigate])

  useEffect(() => {
    if (user) {
      fetchMyBooks()
      fetchCartCount()
    }
  }, [user])

  const fetchCartCount = async () => {
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      const response = await fetch(API_ENDPOINTS.CART, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const cart = await response.json()
        const totalItems = cart.items?.reduce((sum, item) => sum + item.qty, 0) || 0
        setCartCount(totalItems)
      }
    } catch (error) {
      console.error('Error fetching cart:', error)
    }
  }

  const fetchMyBooks = async () => {
    setBooksLoading(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        navigate('/signin')
        return
      }

      const response = await fetch(API_ENDPOINTS.MY_BOOKS, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setMyBooks(data)
      } else if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/signin')
      }
    } catch (error) {
      console.error('Error fetching books:', error)
    } finally {
      setBooksLoading(false)
    }
  }

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return
    }

    try {
      const token = localStorage.getItem('token')
      const response = await fetch(API_ENDPOINTS.DELETE_BOOK(bookId), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (response.ok) {
        alert('Book deleted successfully!')
        fetchMyBooks() // Refresh the list
      } else {
        alert(data.message || 'Failed to delete book')
      }
    } catch (error) {
      alert('Network error. Please try again.')
      console.error('Error:', error)
    }
  }

  if (loading) {
    return <div className="user-loading">Loading...</div>
  }

  if (!user) {
    return null
  }

  return (
    <div className='user-container'>
      <div className="user-profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            <i className="fa-solid fa-user"></i>
          </div>
          <h2>{user.username || 'User'}</h2>
          <p className="user-email">{user.email}</p>
        </div>

        <div className="profile-stats">
          <div className="stat-card">
            <i className="fa-solid fa-book"></i>
            <div>
              <h3>{myBooks.length}</h3>
              <p>Books Listed</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fa-solid fa-shopping-cart"></i>
            <div>
              <h3>{cartCount}</h3>
              <p>In Cart</p>
            </div>
          </div>
          <div className="stat-card">
            <i className="fa-solid fa-heart"></i>
            <div>
              <h3>0</h3>
              <p>Favorites</p>
            </div>
          </div>
        </div>

        <div className="profile-actions">
          <button className="action-btn primary" onClick={() => navigate('/newbook')}>
            <i className="fa-solid fa-plus"></i>
            Add New Book
          </button>
          <button className="action-btn secondary" onClick={() => navigate('/')}>
            <i className="fa-solid fa-home"></i>
            Browse Books
          </button>
        </div>

        <div className="profile-section">
          <h3>My Books</h3>
          <div className="bookown">
            {booksLoading ? (
              <div className="loading-state">Loading your books...</div>
            ) : myBooks.length === 0 ? (
              <div className="empty-state">
                <i className="fa-solid fa-book-open"></i>
                <p>No books listed yet</p>
                <button onClick={() => navigate('/newbook')} className="empty-state-btn">
                  Add Your First Book
                </button>
              </div>
            ) : (
              <div className="my-books-grid">
                {myBooks.map((book) => (
                  <div key={book._id} className="my-book-card">
                    <img src={book.bookImage} alt={book.bookName} />
                    <div className="book-info">
                      <h4>{book.bookName}</h4>
                      <p className="book-author">{book.author}</p>
                      <p className="book-price">${book.price}</p>
                      <span className={`book-condition ${book.condition}`}>
                        {book.condition}
                      </span>
                    </div>
                    <div className="book-actions">
                      <button 
                        className="delete-btn"
                        onClick={() => handleDeleteBook(book._id)}
                      >
                        <i className="fa-solid fa-trash"></i> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default User
