import React, { useState } from 'react'
import {Link, useNavigate} from 'react-router-dom'
import './SignUp.css'
import { useApi } from '../context/ApiContext.jsx'

function SignIn() {
    const navigate = useNavigate();
    const { API_ENDPOINTS } = useApi();
    const [formData , setFormData] = useState({
        email:'',
        password:''
    });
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
        
        if(!formData.email || !formData.password){
            setError('Please fill all fields');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(API_ENDPOINTS.SIGNIN,{
                method:"POST",
                headers:{
                  'Content-Type':"application/json"
                },
                body:JSON.stringify(formData),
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
                setError(data.message || data.error || 'Login failed');
            }
        } catch (e) {
            setError('Network error. Please check your connection and try again.');
            console.error('Signin error:', e);
        } finally {
            setLoading(false);
        }
    }
    
  return (
    <div className="auth-container">
     <form onSubmit={handleSubmit} className="auth-form">
        <h2>Sign In</h2>
        {error && <div className="error-message">{error}</div>}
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
            placeholder='Password'
            name='password'
            value={formData.password}
            onChange={handleChange}
            required
        />
        <button type='submit' disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
        </button>
        <p className="auth-link">
            Don't have an account? <Link to="/signup">Sign Up</Link>
        </p>
     </form>
    </div>
  )
}

export default SignIn
