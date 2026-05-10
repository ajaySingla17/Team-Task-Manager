import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const PrivateRoute = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    } else {
      setIsLoading(false);
    }
  }, [navigate]);

  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  return children;
};

export default PrivateRoute;
