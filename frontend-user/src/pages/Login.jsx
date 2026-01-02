import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import { api, setAuthToken } from '../lib/api'; 
import { toast } from 'react-toastify';
import '../styles/Login.css';

const Login = () => {
  const [currentState, setCurrentState] = useState('Login');
  const { token, setToken, navigate } = useContext(ShopContext);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName]   = useState('');
  const [phoneNum, setPhoneNum]   = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');

  // Hàm xử lý khi bấm nút Google
  const handleGoogleLogin = () => {
    // Chuyển hướng trình duyệt đến endpoint OAuth ở Backend
    // Link này khớp với cấu hình trong app.js: app.use('/api/auth', ...)
    window.location.href = 'http://localhost:3000/api/auth/google';
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      if (currentState === 'Sign Up') {
        const { data } = await api.post('/api/users/register', {
          first_name: firstName,
          last_name: lastName,
          phone_num: phoneNum,
          email,
          password,
        });
        if (data.success) {
          toast.success('Registration successful! Please login.');
          setCurrentState('Login');
          setFirstName(''); setLastName(''); setPhoneNum('');
          setEmail(''); setPassword('');
        } else {
          toast.error(data.message || 'Register failed');
        }
      } else {
        const { data } = await api.post('/api/users/login', { email, password });
        if (data.success) {
          setToken(data.token);
          setAuthToken(data.token);
          localStorage.setItem('token', data.token);
          localStorage.setItem('user_id', data.user.id);
          toast.success('Login successfully');
          navigate('/');
        } else {
          toast.error(data.message || 'Login failed');
        }
      }
    } catch (error) {
      const msg = error?.response?.data?.message || error.message || 'Request error';
      toast.error(msg);
    }
  };

  useEffect(() => {
    if (token) navigate('/');
  }, [token, navigate]);

  return (
    <form onSubmit={onSubmitHandler} className="login-form">
      <div className="login-header">
        <p className="login-title">{currentState}</p>
        <hr />
      </div>

      {currentState === 'Sign Up' && (
        <>
          <input onChange={(e) => setFirstName(e.target.value)} value={firstName} type="text" className="login-input" placeholder="First Name" required />
          <input onChange={(e) => setLastName(e.target.value)}  value={lastName}  type="text" className="login-input" placeholder="Last Name" required />
          <input onChange={(e) => setPhoneNum(e.target.value)}  value={phoneNum}  type="tel"   className="login-input" placeholder="Phone Number" required />
        </>
      )}

      <input  onChange={(e) => setEmail(e.target.value)}    value={email}    type="email"    className="login-input" placeholder="Email"    required />
      <input  onChange={(e) => setPassword(e.target.value)} value={password} type="password" className="login-input" placeholder="Password" required />

      <div className="login-links">
        <p>Forgot your password?</p>
        {currentState === 'Login'
          ? <p onClick={() => setCurrentState('Sign Up')}>Create account</p>
          : <p onClick={() => setCurrentState('Login')}>Login Here</p>}
      </div>

      <button className="login-btn" type="submit">
        {currentState === 'Login' ? 'Sign In' : 'Sign Up'}
      </button>

      {/* Nút Đăng nhập Google */}
      <div className="google-login-container">
        <p className="or-divider"><span>OR</span></p>
        <button 
          type="button" 
          onClick={handleGoogleLogin} 
          className="google-btn"
        >
          <img 
            src="https://cdn1.iconfinder.com/data/icons/google-s-logo/150/Google_Icons-09-512.png" 
            alt="google icon" 
          />
          Continue with Google
        </button>
      </div>
    </form>
  );
};

export default Login;