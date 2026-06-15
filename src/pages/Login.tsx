import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, Tabs, message, Spin } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { BookOpen, GraduationCap, UserCheck, BarChart3 } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { UserRole } from '../../shared/types';

const roleIcons: Record<string, React.ReactNode> = {
  student: <GraduationCap size={20} />,
  advisor: <UserCheck size={20} />,
  admin: <BarChart3 size={20} />
};

const roleNames: Record<string, string> = {
  student: '学生',
  advisor: '导师',
  admin: '管理员'
};

const demoAccounts = [
  { role: 'student' as UserRole, username: 'student1', password: '123456', name: '张明' },
  { role: 'advisor' as UserRole, username: 'advisor1', password: '123456', name: '王教授' },
  { role: 'admin' as UserRole, username: 'admin1', password: '123456', name: '管理员' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login, currentUser, isLoading, error } = useStore();
  const [activeRole, setActiveRole] = useState<UserRole>('student');
  const [form] = Form.useForm();

  useEffect(() => {
    if (currentUser) {
      const routes: Record<string, string> = {
        student: '/student/planner',
        advisor: '/advisor/review',
        admin: '/admin/statistics'
      };
      navigate(routes[currentUser.role], { replace: true });
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    if (error) {
      message.error(error);
    }
  }, [error]);

  const handleRoleChange = (role: string) => {
    setActiveRole(role as UserRole);
    const account = demoAccounts.find(a => a.role === role);
    if (account) {
      form.setFieldsValue({
        username: account.username,
        password: account.password
      });
    }
  };

  const handleSubmit = async (values: { username: string; password: string }) => {
    const success = await login(values.username, values.password, activeRole);
    if (success) {
      message.success(`欢迎回来，${roleNames[activeRole]}！`);
    }
  };

  const handleDemoLogin = async (account: typeof demoAccounts[0]) => {
    setActiveRole(account.role);
    const success = await login(account.username, account.password, account.role);
    if (success) {
      message.success(`已登录为 ${account.name}（${roleNames[account.role]}）`);
    }
  };

  const tabItems = [
    {
      key: 'student',
      label: (
        <span className="flex items-center gap-2">
          {roleIcons.student}
          学生登录
        </span>
      )
    },
    {
      key: 'advisor',
      label: (
        <span className="flex items-center gap-2">
          {roleIcons.advisor}
          导师登录
        </span>
      )
    },
    {
      key: 'admin',
      label: (
        <span className="flex items-center gap-2">
          {roleIcons.admin}
          管理员登录
        </span>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-800 via-primary-700 to-primary-900 flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-accent-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />
      </div>

      <div className="absolute top-10 left-10 flex items-center gap-3 text-white/80">
        <div className="w-12 h-12 bg-white/10 backdrop-blur rounded-xl flex items-center justify-center">
          <BookOpen size={28} />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold m-0">跨学科立交桥</h1>
          <p className="text-sm text-white/60 m-0">学业规划系统</p>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="glass-card p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              {roleIcons[activeRole]}
            </div>
            <h2 className="text-2xl font-display font-bold text-gray-800 m-0">
              {roleNames[activeRole]}登录
            </h2>
            <p className="text-sm text-gray-500 mt-2">欢迎使用跨学科立交桥学业规划系统</p>
          </div>

          <Tabs
            activeKey={activeRole}
            onChange={handleRoleChange}
            items={tabItems}
            centered
            className="mb-6"
          />

          <Form
            form={form}
            onFinish={handleSubmit}
            layout="vertical"
            initialValues={{
              username: 'student1',
              password: '123456'
            }}
          >
            <Form.Item
              name="username"
              label="用户名"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input
                prefix={<UserOutlined className="text-gray-400" />}
                placeholder="请输入用户名"
                size="large"
                className="rounded-lg"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label="密码"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-gray-400" />}
                placeholder="请输入密码"
                size="large"
                className="rounded-lg"
              />
            </Form.Item>

            <Form.Item className="mb-4">
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                block
                loading={isLoading}
                className="h-12 text-base font-medium bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 border-none shadow-lg hover:shadow-xl transition-all duration-300"
              >
                {isLoading ? <Spin size="small" /> : '登 录'}
              </Button>
            </Form.Item>
          </Form>

          <div className="mt-6">
            <p className="text-xs text-gray-400 text-center mb-3">演示账号快速登录</p>
            <div className="grid grid-cols-3 gap-2">
              {demoAccounts.map(account => (
                <button
                  key={account.role}
                  onClick={() => handleDemoLogin(account)}
                  disabled={isLoading}
                  className="flex flex-col items-center gap-1 p-3 rounded-lg bg-gray-50 hover:bg-primary-50 hover:border-primary-300 border border-gray-200 transition-all duration-200 disabled:opacity-50"
                >
                  <span className="text-primary-600">{roleIcons[account.role]}</span>
                  <span className="text-xs font-medium text-gray-700">{account.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-xs text-gray-400 text-center">
              默认密码：123456
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
