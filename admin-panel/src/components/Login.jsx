// AdminLogin.jsx
import axios from 'axios'
import React, { useState } from 'react'
import { backendUrl } from '../App'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'

const AdminLogin = ({ setToken }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async () => {
    const payload = { email: email.trim(), password }
    const { data } = await axios.post(`${backendUrl}/api/users/admin`, payload, { timeout: 15000 })
    if (data?.success && data?.token) {
      localStorage.setItem('token', data.token)
      axios.defaults.headers.common.Authorization = `Bearer ${data.token}`
      setToken(data.token)
      toast.success('Login successful!')
      navigate('/dashboard', { replace: true })  // không dùng full URL
    } else {
      toast.error(data?.message || 'Login failed')
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) return toast.error('Fill all fields')
    setIsLoading(true)
    try { await handleLogin() } finally { setIsLoading(false) }
  }

  return (
    <div className='min-h-screen flex items-center justify-center w-full'>
      <div className='bg-white shadow-md rounded-lg px-8 py-6 max-w-md w-full'>
        <h1 className='text-2xl font-bold mb-4'>Admin Panel</h1>
        <form onSubmit={onSubmit}>
          <div className='mb-3 min-w-72'>
            <p className='text-sm font-medium text-gray-700 mb-2'>Email</p>
            <input type='email' value={email} onChange={e=>setEmail(e.target.value)}
              className='rounded-md w-full px-3 py-2 border border-gray-300 outline-none' required />
          </div>
          <div className='mb-3 min-w-72'>
            <p className='text-sm font-medium text-gray-700 mb-2'>Password</p>
            <input type='password' value={password} onChange={e=>setPassword(e.target.value)}
              className='rounded-md w-full px-3 py-2 border border-gray-300 outline-none' required />
          </div>
          <button className='mt-2 w-full py-2 px-4 rounded-md text-white bg-black disabled:bg-gray-400' type='submit' disabled={isLoading}>
            {isLoading ? 'Please wait...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default AdminLogin
