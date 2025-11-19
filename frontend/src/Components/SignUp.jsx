import React, { useState } from 'react'
import './SignUp.css'
import {Link, useNavigate} from 'react-router-dom'
import { useApi } from '../context/ApiContext.jsx'

function SignUp() {
    const navigate = useNavigate();
    const { API_ENDPOINTS } = useApi();
    const [formData , setFormData]=useState({
        username:'',
        email:'',
        password:''
    })
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e)=>{
      setFormData({...formData , [e.target.name]:e.target.value})
      setError(''); // Clear error on input change
    }
    const handleSubmit = async (e)=>{
      e.preventDefault();
      setError('');
      setLoading(true);

      if(!formData.username || !formData.email || !formData.password){
          setError('Please fill all fields');
          setLoading(false);
          return;
      }

      if(formData.password.length < 6){
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
      }

      try {
        const response = await fetch(API_ENDPOINTS.SIGNUP,{
          method:'POST',
          headers:{
            'Content-Type':'application/json'
          },
          body: JSON.stringify(formData)
        });
        
        let data;
        try {
          data = await response.json();
        } catch (jsonError) {
          setError('Invalid response from server. Please try again.');
          setLoading(false);
          return;
        }
        
        if(response.ok && data.token){
          localStorage.setItem("token", data.token);
          if(data.user){
              localStorage.setItem("user", JSON.stringify(data.user));
          }
          // Navigate to home page
          navigate('/', { replace: true });
        } else {
          setError(data.message || data.error || 'Sign up failed');
        }
      } catch (e) {
        setError('Network error. Please check your connection and try again.');
        console.error('Signup error:', e);
      } finally {
        setLoading(false);
      }
    }
  return (
    <div className="auth-container">
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Sign Up</h2>
        {error && <div className="error-message">{error}</div>}
        <input 
          type="text" 
          placeholder='Username'
          name='username'
          value={formData.username}
          onChange={handleChange}
          required
        />
        <input 
          type="email" 
          placeholder='Email'
          name='email'
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input 
          type="password" 
          placeholder='Password (min 6 characters)'
          name='password'
          value={formData.password}
          onChange={handleChange}
          required
          minLength={6}
        />
        <button type='submit' disabled={loading}>
          {loading ? 'Signing Up...' : 'Sign Up'}
        </button>
        <p className="auth-link">
          Already have an account? <Link to="/signin">Sign In</Link>
        </p>
      </form>
    </div>
  )
}

export default SignUp
