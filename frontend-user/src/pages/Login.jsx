import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/Login.css'; // 👉 import CSS

const Login = () => {
  const [currentState, setCurrentState] = useState('Login');
  const { token, setToken, navigate, backendUrl } = useContext(ShopContext);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNum, setPhoneNum] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    try {
      if (currentState === 'Sign Up') {
        const response = await axios.post(backendUrl + '/api/users/register', {
          first_name: firstName,
          last_name: lastName,
          phone_num: phoneNum,
          email,
          password,
        });
        if (response.data.success) {
          toast.success('Registration successful! Please login.');
          localStorage.setItem('user_id', response.data.user.id);
          setCurrentState('Login');
          setFirstName('');
          setLastName('');
          setPhoneNum('');
          setEmail('');
          setPassword('');
        } else {
          toast.error(response.data.message);
        }
      } else {
        const response = await axios.post(backendUrl + '/api/users/login', { email, password });
        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user_id', response.data.user.id);
          toast.success('Login successfully');
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      navigate('/');
    }
  }, [token]);

  return (
    <form onSubmit={onSubmitHandler} className="login-form">
      <div className="login-header">
        <p className="login-title">{currentState}</p>
        <hr />
      </div>
      {currentState === 'Sign Up' && (
        <>
          <input
            onChange={(e) => setFirstName(e.target.value)}
            value={firstName}
            type="text"
            className="login-input"
            placeholder="First Name"
            required
          />
          <input
            onChange={(e) => setLastName(e.target.value)}
            value={lastName}
            type="text"
            className="login-input"
            placeholder="Last Name"
            required
          />
          <input
            onChange={(e) => setPhoneNum(e.target.value)}
            value={phoneNum}
            type="tel"
            className="login-input"
            placeholder="Phone Number"
            required
          />
        </>
      )}
      <input
        onChange={(e) => setEmail(e.target.value)}
        value={email}
        type="email"
        className="login-input"
        placeholder="Email"
        required
      />
      <input
        onChange={(e) => setPassword(e.target.value)}
        value={password}
        type="password"
        className="login-input"
        placeholder="Password"
        required
      />
      <div className="login-links">
        <p>Forgot your password?</p>
        {currentState === 'Login' ? (
          <p onClick={() => setCurrentState('Sign Up')}>Create account</p>
        ) : (
          <p onClick={() => setCurrentState('Login')}>Login Here</p>
        )}
      </div>
      <button className="login-btn">
        {currentState === 'Login' ? 'Sign In' : 'Sign Up'}
      </button>
    </form>
  );
};

export default Login;
