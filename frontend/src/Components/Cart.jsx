import React, { useState, useEffect } from 'react'
import './Cart.css'
import { useApi } from '../context/ApiContext.jsx'

function Cart({ cartClose }) {
  const { API_ENDPOINTS, apiRequest } = useApi()
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState({})

  useEffect(() => {
    fetchCart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchCart = async () => {
    const token = localStorage.getItem('token')
    if (!token) {
      setError('Please login to view cart')
      setLoading(false)
      return
    }

    try {
      const response = await apiRequest(API_ENDPOINTS.CART)

      if (response.ok) {
        const cart = await response.json()
        setCartItems(cart.items || [])
      } else {
        setError('Failed to load cart')
      }
    } catch (error) {
      setError('Network error')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const updateQuantity = async (bookId, newQuantity) => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Please login')
      return
    }

    setUpdating({ ...updating, [bookId]: true })

    try {
      const response = await apiRequest(API_ENDPOINTS.UPDATE_CART, {
        method: 'PUT',
        body: JSON.stringify({ bookId, quantity: newQuantity })
      })

      if (response.ok) {
        await fetchCart()
      } else {
        const data = await response.json()
        alert(data.message || 'Failed to update cart')
      }
    } catch (error) {
      alert('Network error')
      console.error(error)
    } finally {
      setUpdating({ ...updating, [bookId]: false })
    }
  }

  const removeItem = async (bookId) => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Please login')
      return
    }

    if (!window.confirm('Remove this item from cart?')) {
      return
    }

    try {
      const response = await apiRequest(API_ENDPOINTS.REMOVE_FROM_CART(bookId), {
        method: 'DELETE'
      })

      if (response.ok) {
        await fetchCart()
      } else {
        const data = await response.json()
        alert(data.message || 'Failed to remove item')
      }
    } catch (error) {
      alert('Network error')
      console.error(error)
    }
  }

  const decrement = (bookId, currentQty) => {
    if (currentQty > 1) {
      updateQuantity(bookId, currentQty - 1)
    } else {
      removeItem(bookId)
    }
  }

  const increment = (bookId, currentQty) => {
    updateQuantity(bookId, currentQty + 1)
  }

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      if (item.book && item.book.price) {
        return total + (item.book.price * item.qty)
      }
      return total
    }, 0)
  }

  if (loading) {
    return (
      <div className="cart-container">
        <div className="cart-header">
          <h3>Cart</h3>
          <button onClick={cartClose} className="close-btn">×</button>
        </div>
        <div className="loading">Loading cart...</div>
      </div>
    )
  }

  return (
    <div className="cart-container">
      <div className="cart-header">
        <h3>Shopping Cart</h3>
        <button onClick={cartClose} className="close-btn">×</button>
      </div>

      {error && !localStorage.getItem('token') ? (
        <div className="cart-error">
          <p>{error}</p>
          <a href="/signin">Login</a>
        </div>
      ) : cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cartItems.map((item, index) => {
              if (!item.book) return null
              const book = item.book
              return (
                <div className="cart-item" key={index}>
                  <img 
                    src={book.bookImage || '/placeholder.jpg'} 
                    alt={book.bookName || 'Book'} 
                  />
                  <div className="cart-item-info">
                    <h4>{book.bookName}</h4>
                    <p className="author">{book.author}</p>
                    <p className="price">₹{book.price}</p>
                  </div>
                  <div className="cart-item-controls">
                    <div className="quantity-control">
                      <button 
                        onClick={() => decrement(book._id, item.qty)}
                        disabled={updating[book._id]}
                      >
                        −
                      </button>
                      <span>{item.qty}</span>
                      <button 
                        onClick={() => increment(book._id, item.qty)}
                        disabled={updating[book._id]}
                      >
                        +
                      </button>
                    </div>
                    <button 
                      onClick={() => removeItem(book._id)}
                      className="remove-btn"
                      disabled={updating[book._id]}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="cart-footer">
            <div className="cart-total">
              <strong>Total: ₹{calculateTotal().toFixed(2)}</strong>
            </div>
            <button className="checkout-btn">Proceed to Checkout</button>
          </div>
        </>
      )}
    </div>
  )
}

export default Cart
