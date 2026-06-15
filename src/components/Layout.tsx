import { Layout as AntLayout, Menu, Dropdown, Avatar, Badge } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen,
  History,
  FileCheck,
  BarChart3,
  LogOut,
  User,
  Bell,
} from "lucide-react";
import { useStore } from "../store/useStore";
import { PLAN_STATUS_NAMES, PLAN_STATUS_COLORS } from "../../shared/types";

const { Header, Content, Sider } = AntLayout;

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout, plans } = useStore();

  const menuItems = [
    currentUser?.role === "student" && {
      key: "/student/planner",
      icon: <BookOpen size={18} />,
      label: "学业规划",
      onClick: () => navigate("/student/planner"),
    },
    currentUser?.role === "student" && {
      key: "/student/history",
      icon: <History size={18} />,
      label: "历史方案",
      onClick: () => navigate("/student/history"),
    },
    (currentUser?.role === "advisor" || currentUser?.role === "admin") && {
      key: "/advisor/review",
      icon: <FileCheck size={18} />,
      label: "方案审核",
      onClick: () => navigate("/advisor/review"),
    },
    (currentUser?.role === "admin" || currentUser?.role === "advisor") && {
      key: "/admin/statistics",
      icon: <BarChart3 size={18} />,
      label: "统计分析",
      onClick: () => navigate("/admin/statistics"),
    },
  ].filter(Boolean);

  const pendingCount = plans.filter((p) => p.status === "pending").length;
  const needsRevisionCount =
    currentUser?.role === "student"
      ? plans.filter(
          (p) =>
            p.studentId === currentUser.id && p.status === "needs_revision",
        ).length
      : 0;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const userMenuItems = [
    {
      key: "profile",
      icon: <User size={16} />,
      label: "个人信息",
    },
    {
      type: "divider" as const,
    },
    {
      key: "logout",
      icon: <LogOut size={16} />,
      label: "退出登录",
      onClick: handleLogout,
    },
  ];

  return (
    <AntLayout className="min-h-screen">
      <Header className="bg-white/90 backdrop-blur-md border-b border-gray-200 px-6 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center">
            <BookOpen className="text-white" size={22} />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-primary-800 m-0">
              跨学科立交桥
            </h1>
            <p className="text-xs text-gray-500 m-0">学业规划系统</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Badge count={pendingCount + needsRevisionCount} size="small">
            <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors relative">
              <Bell size={20} className="text-gray-600" />
            </button>
          </Badge>

          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 px-3 py-1.5 rounded-lg transition-colors">
              <Avatar className="bg-primary-600" size={36}>
                {currentUser?.name?.charAt(0)}
              </Avatar>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-800 m-0">
                  {currentUser?.name}
                </p>
                <p className="text-xs text-gray-500 m-0">
                  {currentUser?.department}
                </p>
              </div>
            </div>
          </Dropdown>
        </div>
      </Header>

      <AntLayout>
        <Sider
          width={220}
          className="bg-white/80 backdrop-blur-sm border-r border-gray-200"
          theme="light"
        >
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            items={menuItems as any}
            className="border-none mt-4"
            style={{ height: "100%" }}
          />
        </Sider>

        <Content className="p-6 overflow-auto">
          <div className="max-w-7xl mx-auto">{children}</div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
}
