import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './BookView.css'
import { useApi } from '../context/ApiContext.jsx'

function BookView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { API_ENDPOINTS, apiRequest } = useApi()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addingToCart, setAddingToCart] = useState(false)
  const [showBuyForm, setShowBuyForm] = useState(false)
  const [buyerData, setBuyerData] = useState({
    address: '',
    contact: ''
  })
  
  useEffect(() => {
    const fetchBookById = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.BOOK_BY_ID(id))
        if (!response.ok) {
          throw new Error('Failed to fetch book')
        }
        const data = await response.json()
        setBook(data)
        setLoading(false)
      } catch (error) {
        console.error("Error fetching book:", error)
        setError('Failed to load book details')
        setLoading(false)
      }
    }

    fetchBookById()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleAddToCart = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Please login to add items to cart')
      navigate('/signin')
      return
    }

    setAddingToCart(true)
    setError('')

    try {
      const response = await apiRequest(API_ENDPOINTS.ADD_TO_CART, {
        method: 'POST',
        body: JSON.stringify({ bookId: id, quantity: 1 })
      })

      const data = await response.json()
      
      if (response.ok) {
        alert('Book added to cart successfully!')
      } else {
        setError(data.message || 'Failed to add to cart')
      }
    } catch (error) {
      setError('Network error. Please try again.')
      console.error(error)
    } finally {
      setAddingToCart(false)
    }
  }

  const handleBuyNow = () => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Please login to buy')
      navigate('/signin')
      return
    }
    setShowBuyForm(true)
  }

  const handleChange = (e) => {
    setBuyerData({ ...buyerData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!buyerData.address || !buyerData.contact) {
      alert('Please fill all fields')
      return
    }
    
    // Here you would typically process the order
    // For now, we'll just add to cart and show a message
    await handleAddToCart()
    alert('Order placed! (This is a demo - order processing not implemented)')
    setShowBuyForm(false)
  }

  if (loading) {
    return (
      <div className="book-view-container">
        <div className="loading">Loading book details...</div>
      </div>
    )
  }

  if (error && !book) {
    return (
      <div className="book-view-container">
        <div className="error">{error}</div>
      </div>
    )
  }

  if (!book) {
    return (
      <div className="book-view-container">
        <div className="error">No book found.</div>
      </div>
    )
  }

  return (
    <div className="book-view-container">
      <div className="book-details">
        <div className="book-image-section">
          <img src={book.bookImage} alt={book.bookName} />
        </div>
        <div className="book-info-section">
          <h1>{book.bookName}</h1>
          <p className="author">By {book.author}</p>
          <p className="price">₹{book.price}</p>
          {error && <div className="error-message">{error}</div>}
          <div className="action-buttons">
            <button 
              onClick={handleBuyNow} 
              className="btn btn-primary"
            >
              BUY NOW
            </button>
            <button 
              onClick={handleAddToCart} 
              className="btn btn-secondary"
              disabled={addingToCart}
            >
              {addingToCart ? 'Adding...' : 'ADD TO CART'}
            </button>
          </div>
          
          {showBuyForm && (
            <form onSubmit={handleSubmit} className="buy-form">
              <h3>Shipping Details</h3>
              <input 
                type="text"
                placeholder='Address'
                name='address'
                value={buyerData.address}
                onChange={handleChange}
                required
              />
              <input 
                type="tel"
                placeholder='Contact Number'
                name='contact'
                value={buyerData.contact}
                onChange={handleChange}
                required
              />
              <div className="form-buttons">
                <button type='submit' className="btn btn-primary">Place Order</button>
                <button 
                  type='button' 
                  onClick={() => setShowBuyForm(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default BookView
