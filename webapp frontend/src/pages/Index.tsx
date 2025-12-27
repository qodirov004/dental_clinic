import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { initTelegramApp } from '@/lib/telegram';

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    initTelegramApp();
    navigate('/home', { replace: true });
  }, [navigate]);

  return null;
};

export default Index;
