import { useState, useMemo } from "react";
import { Tabs, Button, Space, Modal, message, Spin, Divider, Tag } from "antd";
import { Save, Send, RotateCcw, AlertTriangle } from "lucide-react";
import { useStore } from "../store/useStore";
import Layout from "../components/Layout";
import MajorInfoCard from "../components/MajorInfoCard";
import ProjectCard from "../components/ProjectCard";
import CalculationPanel from "../components/CalculationPanel";
import StatusBadge from "../components/StatusBadge";
import StatusTimeline from "../components/StatusTimeline";
import { PROJECT_TYPE_NAMES } from "../../shared/types";
import type { ProjectType } from "../../shared/types";

export default function StudentPlanner() {
  const {
    majorInfo,
    projects,
    selectedProjectIds,
    currentCalculation,
    currentPlan,
    isLoading,
    toggleProject,
    clearSelection,
    saveDraft,
    submitPlan,
    currentUser,
    loadPlan,
  } = useStore();

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const projectsByType = useMemo(() => {
    const grouped: Record<ProjectType, typeof projects> = {
      double_degree: [],
      minor: [],
      micro_major: [],
    };

    projects.forEach((project) => {
      grouped[project.type].push(project);
    });

    return grouped;
  }, [projects]);

  const myPlans = useMemo(() => {
    return useStore
      .getState()
      .plans.filter((p) => p.studentId === currentUser?.id);
  }, [currentUser?.id]);

  const handleProjectToggle = async (projectId: string, checked: boolean) => {
    await toggleProject(projectId);
  };

  const handleSaveDraft = async () => {
    try {
      const planId = await saveDraft();
      message.success(`草稿已保存，方案ID：${planId}`);
      await loadPlan(planId);
    } catch (error: any) {
      message.error(error.message);
    }
  };

  const handleSubmitConfirm = async () => {
    setSubmitting(true);
    try {
      const planId = await submitPlan();
      message.success(`方案已提交审核，方案ID：${planId}`);
      await loadPlan(planId);
      setShowConfirmModal(false);
    } catch (error: any) {
      message.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = () => {
    if (currentCalculation?.conflicts.creditOverload.length) {
      message.warning("存在学期学分超载，请调整后再提交");
      return;
    }
    setShowConfirmModal(true);
  };

  const handleReset = () => {
    Modal.confirm({
      title: "确认重置",
      content: "确定要清空所有选择吗？",
      okText: "确定",
      cancelText: "取消",
      onOk: () => {
        clearSelection();
        message.info("已重置选择");
      },
    });
  };

  const tabItems = (Object.keys(projectsByType) as ProjectType[]).map(
    (type) => ({
      key: type,
      label: (
        <span className="flex items-center gap-2">
          {PROJECT_TYPE_NAMES[type]}
          <Tag color="blue" className="m-0">
            {projectsByType[type].length}个
          </Tag>
        </span>
      ),
      children: (
        <div className="space-y-4">
          {projectsByType[type].map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              selected={selectedProjectIds.includes(project.id)}
              onChange={(checked) => handleProjectToggle(project.id, checked)}
            />
          ))}
        </div>
      ),
    }),
  );

  const selectedProjectsNames = selectedProjectIds
    .map((id) => projects.find((p) => p.id === id)?.name)
    .filter(Boolean);

  if (!majorInfo) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <Spin size="large" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="animate-fade-in-up opacity-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800 m-0 flex items-center gap-3">
              学业规划
              {currentPlan && <StatusBadge status={currentPlan.status} />}
            </h1>
            <p className="text-sm text-gray-500 mt-1 m-0">
              选择双学位、辅修或微专业项目，规划你的跨学科学习路径
            </p>
          </div>
          <Space>
            <Button icon={<RotateCcw size={16} />} onClick={handleReset}>
              重置选择
            </Button>
            <Button
              icon={<Save size={16} />}
              onClick={handleSaveDraft}
              disabled={selectedProjectIds.length === 0}
              loading={isLoading}
            >
              保存草稿
            </Button>
            <Button
              type="primary"
              icon={<Send size={16} />}
              onClick={handleSubmit}
              disabled={selectedProjectIds.length === 0}
              loading={isLoading}
              className="bg-gradient-to-r from-primary-600 to-primary-700 border-none"
            >
              提交审核
            </Button>
          </Space>
        </div>

        {selectedProjectIds.length > 0 && (
          <div className="bg-white/80 backdrop-blur rounded-xl p-4 mb-6 border border-gray-200">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm font-medium text-gray-600">
                已选择：
              </span>
              {selectedProjectsNames.map((name, idx) => (
                <Tag key={idx} color="primary" className="m-0">
                  {name}
                </Tag>
              ))}
            </div>
          </div>
        )}

        {currentPlan && (
          <div className="glass-card p-6 mb-6 border-0">
            <h3 className="text-lg font-display font-semibold text-gray-800 mb-4">
              当前方案
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 mb-2">方案状态</p>
                <StatusBadge status={currentPlan.status} />
                <p className="text-xs text-gray-400 mt-2">
                  版本 v{currentPlan.version} · 创建于{" "}
                  {new Date(currentPlan.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div>
                <StatusTimeline plan={currentPlan} />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-1">
            <MajorInfoCard majorInfo={majorInfo} />
          </div>

          <div className="xl:col-span-2">
            <div className="glass-card border-0 overflow-hidden">
              <div className="p-6 pb-0">
                <h2 className="text-xl font-display font-bold text-gray-800 m-0 mb-2">
                  可选项目
                </h2>
                <p className="text-sm text-gray-500 m-0">
                  勾选你想要修读的项目，系统将实时计算学分负担和课程冲突
                </p>
              </div>
              <Tabs
                items={tabItems}
                defaultActiveKey="double_degree"
                className="px-6"
                size="large"
              />
            </div>
          </div>

          <div className="xl:col-span-1">
            <CalculationPanel
              calculation={currentCalculation}
              majorInfo={majorInfo}
              selectedCount={selectedProjectIds.length}
            />
          </div>
        </div>
      </div>

      <Modal
        title={
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-warning-500" size={20} />
            确认提交审核
          </div>
        }
        open={showConfirmModal}
        onOk={handleSubmitConfirm}
        onCancel={() => setShowConfirmModal(false)}
        confirmLoading={submitting}
        okText="确认提交"
        cancelText="取消"
      >
        <div className="space-y-4">
          <p className="text-gray-600">你即将提交以下规划方案供导师审核：</p>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              已选择项目：
            </p>
            <ul className="text-sm text-gray-600 space-y-1">
              {selectedProjectsNames.map((name, idx) => (
                <li key={idx}>• {name}</li>
              ))}
            </ul>
            <Divider className="my-3" />
            <p className="text-sm">
              <span className="text-gray-500">预计总学分：</span>
              <span className="font-bold text-primary-600 ml-2">
                {currentCalculation?.totalCredits || 0} 学分
              </span>
            </p>
          </div>
          <p className="text-xs text-gray-400">
            提交后方案将进入"待审"状态，导师审核后你将收到通知。
            如需修改，可在审核前撤回或根据导师建议调整后重新提交。
          </p>
        </div>
      </Modal>
    </Layout>
  );
}
