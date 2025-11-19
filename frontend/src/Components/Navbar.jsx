import React, { useState, useEffect } from 'react'
import logo from '../assets/logo.png'
import './Navbar.css'
import { useNavigate, useLocation } from 'react-router-dom'

function Navbar({ setShowCart, showCart }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  // Function to update user state from localStorage
  const updateUserState = () => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        setUser(JSON.parse(userStr))
      } catch (e) {
        console.error('Error parsing user data:', e)
        setUser(null)
      }
    } else {
      setUser(null)
    }
  }

  useEffect(() => {
    // Initial load
    updateUserState()
  }, [])

  // Update user state when location changes (e.g., after login/signup)
  useEffect(() => {
    updateUserState()
  }, [location.pathname])

  useEffect(() => {
    // Listen for storage changes (when user logs in/out in another tab)
    const handleStorageChange = () => {
      updateUserState()
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  // Get search query from URL if on home page
  useEffect(() => {
    if (location.pathname === '/') {
      const params = new URLSearchParams(location.search)
      const search = params.get('search')
      if (search) {
        setSearchQuery(search)
      }
    }
  }, [location])

  const cartONOFF = () => setShowCart(prev => !prev)

  const gotoSignIn = () => {
    navigate('/signin')
  }

  const userDashboard = () => {
    if (user) {
      navigate('/dashboard')
    } else {
      navigate('/signin')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    navigate('/', { replace: true })
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      navigate('/')
    }
  }

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
  }

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  const closeMenu = () => {
    setMenuOpen(false)
  }

  const handleNavigation = (path) => {
    navigate(path)
    closeMenu()
  }

  return (
    <>
      <div className="navbar">
        <div className="top-row">
          <div className="menu-icon" onClick={toggleMenu}>
            <i className={`fa-solid ${menuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </div>

          <div className="logo" onClick={() => handleNavigation('/')} style={{ cursor: 'pointer' }}>
            <img src={logo} alt="Logo" />
          </div>

          <div className="userAccount desktop-only">
            {user ? (
              <>
                <div className="user-info">
                  <span>Hello, {user.username}</span>
                </div>
                <i className="fa-solid fa-user" onClick={userDashboard} title="Dashboard"></i>
                <i className="fa-solid fa-cart-shopping" onClick={cartONOFF} title="Cart"></i>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <p onClick={gotoSignIn} className="signinbtn">Hello, Sign In</p>
                <i className="fa-solid fa-user" onClick={userDashboard} title="Sign In"></i>
                <i className="fa-solid fa-cart-shopping" onClick={cartONOFF} title="Cart"></i>
              </>
            )}
          </div>
        </div>

        <div className="search-bar-wrapper">
          <form className="search-bar" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Search books by name, author, or category..." 
              value={searchQuery}
              onChange={handleSearchChange}
            />
            <button type="submit" className="search-btn">
              <i className="fa-solid fa-magnifying-glass"></i>
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Sidebar Menu */}
      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-overlay" onClick={closeMenu}></div>
        <div className="mobile-menu-content">
          <div className="mobile-menu-header">
            <h3>Menu</h3>
            <i className="fa-solid fa-times" onClick={closeMenu}></i>
          </div>

          <nav className="mobile-nav">
            <div className="nav-item" onClick={() => handleNavigation('/')}>
              <i className="fa-solid fa-home"></i>
              <span>Home</span>
            </div>

            {user ? (
              <>
                <div className="nav-item user-section">
                  <i className="fa-solid fa-user-circle"></i>
                  <div>
                    <span className="user-name">{user.username}</span>
                    <span className="user-email">{user.email}</span>
                  </div>
                </div>

                <div className="nav-item" onClick={() => handleNavigation('/dashboard')}>
                  <i className="fa-solid fa-user"></i>
                  <span>My Profile</span>
                </div>

                <div className="nav-item" onClick={() => handleNavigation('/newbook')}>
                  <i className="fa-solid fa-plus-circle"></i>
                  <span>Add New Book</span>
                </div>

                <div className="nav-item" onClick={() => { cartONOFF(); closeMenu(); }}>
                  <i className="fa-solid fa-cart-shopping"></i>
                  <span>My Cart</span>
                </div>

                <div className="nav-item logout" onClick={() => { handleLogout(); closeMenu(); }}>
                  <i className="fa-solid fa-right-from-bracket"></i>
                  <span>Logout</span>
                </div>
              </>
            ) : (
              <>
                <div className="nav-item" onClick={() => handleNavigation('/signin')}>
                  <i className="fa-solid fa-right-to-bracket"></i>
                  <span>Sign In</span>
                </div>

                <div className="nav-item" onClick={() => handleNavigation('/signup')}>
                  <i className="fa-solid fa-user-plus"></i>
                  <span>Sign Up</span>
                </div>

                <div className="nav-item" onClick={() => { cartONOFF(); closeMenu(); }}>
                  <i className="fa-solid fa-cart-shopping"></i>
                  <span>Cart</span>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </>
  )
}

export default Navbar
