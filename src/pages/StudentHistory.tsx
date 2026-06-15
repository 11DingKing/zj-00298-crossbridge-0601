import { useMemo } from "react";
import { Table, Card, Tag, Space, Button, Empty } from "antd";
import { Eye, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../store/useStore";
import Layout from "../components/Layout";
import StatusBadge from "../components/StatusBadge";
import { PROJECT_TYPE_NAMES } from "../../shared/types";
import type { StudentPlan } from "../../shared/types";
import dayjs from "dayjs";

export default function StudentHistory() {
  const navigate = useNavigate();
  const { plans, currentUser, projects, loadPlan } = useStore();

  const myPlans = useMemo(() => {
    return plans
      .filter((p) => p.studentId === currentUser?.id)
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [plans, currentUser?.id]);

  const getProjectNames = (plan: StudentPlan) => {
    return plan.selectedProjects
      .map((id) => projects.find((p) => p.id === id)?.name || "未知项目")
      .join("、");
  };

  const getProjectTypes = (plan: StudentPlan) => {
    const types = new Set(
      plan.selectedProjects
        .map((id) => projects.find((p) => p.id === id)?.type)
        .filter(Boolean),
    );
    return Array.from(types).map(
      (t) => PROJECT_TYPE_NAMES[t as keyof typeof PROJECT_TYPE_NAMES],
    );
  };

  const handleView = async (plan: StudentPlan) => {
    await loadPlan(plan.id);
    navigate("/student/planner");
  };

  const columns = [
    {
      title: "方案编号",
      dataIndex: "id",
      key: "id",
      width: 180,
      render: (id: string) => (
        <span className="font-mono text-sm text-gray-600">{id}</span>
      ),
    },
    {
      title: "项目组合",
      dataIndex: "selectedProjects",
      key: "projects",
      render: (_: string[], record: StudentPlan) => (
        <div>
          <p className="text-sm font-medium text-gray-800 m-0">
            {getProjectNames(record)}
          </p>
          <div className="flex gap-1 mt-1">
            {getProjectTypes(record).map((type, idx) => (
              <Tag key={idx} color="blue" className="m-0 text-xs">
                {type}
              </Tag>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "总学分",
      dataIndex: "totalCredits",
      key: "totalCredits",
      width: 100,
      render: (credits: number) => (
        <span className="font-bold text-primary-600">{credits}</span>
      ),
    },
    {
      title: "冲突数",
      dataIndex: "detectedConflicts",
      key: "conflicts",
      width: 100,
      render: (conflicts: StudentPlan["detectedConflicts"]) => (
        <span
          className={
            conflicts.totalWarnings > 0
              ? "text-danger-600 font-medium"
              : "text-success-600"
          }
        >
          {conflicts.totalWarnings > 0
            ? `${conflicts.totalWarnings} 项`
            : "无冲突"}
        </span>
      ),
    },
    {
      title: "状态",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status: StudentPlan["status"]) => (
        <StatusBadge status={status} />
      ),
    },
    {
      title: "版本",
      dataIndex: "version",
      key: "version",
      width: 80,
      render: (v: number) => `v${v}`,
    },
    {
      title: "更新时间",
      dataIndex: "updatedAt",
      key: "updatedAt",
      width: 180,
      render: (date: string) => (
        <span className="text-sm text-gray-500">
          {dayjs(date).format("YYYY-MM-DD HH:mm")}
        </span>
      ),
    },
    {
      title: "操作",
      key: "action",
      width: 100,
      render: (_: unknown, record: StudentPlan) => (
        <Button
          type="link"
          icon={<Eye size={14} />}
          onClick={() => handleView(record)}
        >
          查看
        </Button>
      ),
    },
  ];

  return (
    <Layout>
      <div className="animate-fade-in-up opacity-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800 m-0">
              历史方案
            </h1>
            <p className="text-sm text-gray-500 mt-1 m-0">
              查看你创建的所有学业规划方案
            </p>
          </div>
          <Button type="primary" onClick={() => navigate("/student/planner")}>
            创建新方案
          </Button>
        </div>

        <Card className="glass-card border-0">
          {myPlans.length > 0 ? (
            <Table
              columns={columns}
              dataSource={myPlans}
              rowKey="id"
              pagination={{
                pageSize: 10,
                showSizeChanger: false,
                showTotal: (total) => `共 ${total} 条记录`,
              }}
            />
          ) : (
            <Empty
              description={
                <div className="text-center py-8">
                  <Clock size={48} className="text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">暂无历史方案</p>
                  <p className="text-sm text-gray-400 mt-1">
                    去创建你的第一份学业规划吧
                  </p>
                </div>
              }
            />
          )}
        </Card>
      </div>
    </Layout>
  );
}
