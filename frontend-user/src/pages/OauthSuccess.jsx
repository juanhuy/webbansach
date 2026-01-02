import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { setAuthToken } from '../lib/api';
import { toast } from 'react-toastify';

const OauthSuccess = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { setToken } = useContext(ShopContext);

    useEffect(() => {
        const token = searchParams.get('token');
        const userId = searchParams.get('userId');

        if (token) {
            localStorage.setItem('token', token);
            if (userId) localStorage.setItem('user_id', userId);

            setToken(token);
            setAuthToken(token);

            toast.success('Đăng nhập Google thành công!');
            navigate('/');
        } else {
            toast.error('Đăng nhập thất bại!');
            navigate('/login');
        }
    }, [searchParams, navigate, setToken]);

    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h2>Đang hoàn tất đăng nhập...</h2>
        </div>
    );
};


export default OauthSuccess;