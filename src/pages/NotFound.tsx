import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50">
      <div className="animate-bounce-in">
        <Result
          status="404"
          title={
            <span className="font-display text-6xl font-bold" style={{ color: '#1e3a8a' }}>
              404
            </span>
          }
          subTitle={
            <span className="text-gray-600 text-lg">
              抱歉，您访问的页面不存在
            </span>
          }
          extra={
            <Button
              type="primary"
              size="large"
              icon={<Home size={18} />}
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-primary-600 to-primary-700 h-11 px-8 text-base font-medium shadow-lg hover:shadow-xl transition-all duration-300"
            >
              返回首页
            </Button>
          }
        />
      </div>
    </div>
  );
}
