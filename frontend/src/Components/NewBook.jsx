import React, { useState } from 'react'
import './NewBook.css'
import { useNavigate } from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

function NewBook() {
  const navigate = useNavigate()
  const { API_ENDPOINTS } = useApi()
  const [formData, setFormData] = useState({
    bookImage: "",
    bookName: '',
    price: '',
    author: '',
    category: '',
    condition: 'old'
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Validation
    if (!formData.bookImage || !formData.bookName || !formData.price || !formData.author) {
      setError('Please fill all required fields')
      setLoading(false)
      return
    }

    if (isNaN(formData.price) || parseFloat(formData.price) <= 0) {
      setError('Please enter a valid price')
      setLoading(false)
      return
    }

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setError('Please login to add a book')
        setLoading(false)
        navigate('/signin')
        return
      }

      const response = await fetch(API_ENDPOINTS.ADD_BOOK, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price)
        }),
      })

      const data = await response.json()

      if (response.ok) {
        alert('Book added successfully!')
        navigate('/')
      } else {
        if (response.status === 401 || response.status === 403) {
          setError('Session expired. Please login again.')
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          setTimeout(() => navigate('/signin'), 2000)
        } else {
          setError(data.message || 'Failed to add book')
        }
      }
    } catch (error) {
      setError('Network error. Please try again.')
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='addbook-container'>
      <div className='addbook-form-wrapper'>
        <h2>Add New Book</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="addbook-form">
          <input
            type="url"
            placeholder='Book Image URL *'
            name='bookImage'
            value={formData.bookImage}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            placeholder='Book Name *'
            name='bookName'
            value={formData.bookName}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            placeholder='Price *'
            name='price'
            value={formData.price}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />
          <input
            type="text"
            placeholder='Author Name *'
            name='author'
            value={formData.author}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            placeholder='Category (optional)'
            name='category'
            value={formData.category}
            onChange={handleChange}
          />
          <div className="condition-group">
            <label>Condition:</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  name='condition'
                  value="new"
                  checked={formData.condition === "new"}
                  onChange={handleChange}
                />
                New
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  name='condition'
                  value="old"
                  checked={formData.condition === "old"}
                  onChange={handleChange}
                />
                Old
              </label>
            </div>
          </div>
          <button type='submit' disabled={loading} className="submit-btn">
            {loading ? 'Adding...' : 'Add Book'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default NewBook
