import { useState } from "react";
import {
  Empty,
  Spin,
  Row,
  Col,
  Modal,
  Descriptions,
  Tag,
  Progress,
  Table,
  Alert,
  Tabs,
  Space,
  Button,
} from "antd";
import {
  Sparkles,
  Info,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
} from "lucide-react";
import type {
  RecommendedPlan,
  TimeConflict,
  CreditOverload,
} from "../../shared/types";
import {
  PROJECT_TYPE_NAMES,
  CONFLICT_RISK_LEVEL_NAMES,
  CONFLICT_RISK_COLORS,
  DAY_OF_WEEK_NAMES,
} from "../../shared/types";
import RecommendationCard from "./RecommendationCard";

interface RecommendationListProps {
  recommendations: RecommendedPlan[];
  loading?: boolean;
  onSelect: (recommendation: RecommendedPlan) => void;
  generatedAt?: string;
  totalCandidates?: number;
  filtersApplied?: string[];
  lastUsedRecommendationId?: string | null;
}

export default function RecommendationList({
  recommendations,
  loading,
  onSelect,
  generatedAt,
  totalCandidates,
  filtersApplied,
  lastUsedRecommendationId,
}: RecommendationListProps) {
  const [selectedForDetails, setSelectedForDetails] = useState<RecommendedPlan | null>(
    null,
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <Spin size="large" />
        <p className="mt-4 text-gray-500">正在为您智能匹配最优方案...</p>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <Empty
        description={
          <div className="text-center">
            <Sparkles className="mx-auto mb-2 text-gray-300" size={48} />
            <p>填写兴趣方向后，系统将为您智能推荐最优方案</p>
            <p className="text-sm text-gray-400 mt-1">
              综合考虑学分负担、时间冲突、兴趣匹配和导师偏好
            </p>
          </div>
        }
      />
    );
  }

  const renderDetailsModal = () => {
    if (!selectedForDetails) return null;

    const {
      projectNames,
      projectTypes,
      totalCredits,
      additionalCredits,
      estimatedCompletionSemester,
      conflictRiskLevel,
      maxSemesterCredits,
      score,
      reasons,
      advisorApprovalRate,
      similarStudentCount,
      conflicts,
      estimatedSemesterCredits,
      sources,
    } = selectedForDetails;

    const timeConflictColumns = [
      {
        title: "项目",
        dataIndex: "projectName",
        key: "projectName",
        render: (text: string) => (
          <span className="font-medium">{text}</span>
        ),
      },
      {
        title: "学期",
        dataIndex: "semester",
        key: "semester",
        width: 80,
        render: (sem: number) => `第${sem}学期`,
      },
      {
        title: "时间",
        dataIndex: "timeSlot",
        key: "timeSlot",
        render: (slot: { dayOfWeek: number; startPeriod: number; endPeriod: number }) =>
          `${DAY_OF_WEEK_NAMES[slot.dayOfWeek]} 第${slot.startPeriod}-${slot.endPeriod}节`,
      },
      {
        title: "冲突课程",
        dataIndex: "conflictingCourses",
        key: "conflictingCourses",
        render: (courses: string[]) => courses.join(", "),
      },
    ];

    const creditOverloadColumns = [
      {
        title: "学期",
        dataIndex: "semester",
        key: "semester",
        width: 100,
        render: (sem: number) => `第${sem}学期`,
      },
      {
        title: "总学分",
        dataIndex: "totalCredits",
        key: "totalCredits",
        width: 100,
      },
      {
        title: "建议学分上限",
        dataIndex: "recommendedMax",
        key: "recommendedMax",
        width: 120,
      },
      {
        title: "超出学分",
        dataIndex: "overloadCredits",
        key: "overloadCredits",
        render: (credits: number) => (
          <Tag color="red">+{credits} 学分</Tag>
        ),
      },
    ];

    return (
      <Modal
        title={
          <div className="flex items-center gap-2">
            <Info size={20} className="text-primary-500" />
            <span className="font-display font-semibold">方案详情</span>
          </div>
        }
        open={!!selectedForDetails}
        onCancel={() => setSelectedForDetails(null)}
        footer={
          <Button
            type="primary"
            onClick={() => {
              onSelect(selectedForDetails);
              setSelectedForDetails(null);
            }}
            className="bg-gradient-to-r from-primary-600 to-primary-700 border-none"
          >
            使用此方案
          </Button>
        }
        width={800}
      >
        <Tabs
          items={[
            {
              key: "overview",
              label: "方案概览",
              children: (
                <div className="space-y-6">
                  <Descriptions
                    title="基本信息"
                    bordered
                    column={2}
                    size="small"
                  >
                    <Descriptions.Item label="项目组合" span={2}>
                      <Space wrap>
                        {projectNames.map((name, idx) => (
                          <Tag
                            key={idx}
                            color={
                              projectTypes[idx] === "double_degree"
                                ? "purple"
                                : projectTypes[idx] === "minor"
                                ? "blue"
                                : "green"
                            }
                          >
                            {PROJECT_TYPE_NAMES[projectTypes[idx]]}: {name}
                          </Tag>
                        ))}
                      </Space>
                    </Descriptions.Item>
                    <Descriptions.Item label="总学分">
                      {totalCredits} 学分
                    </Descriptions.Item>
                    <Descriptions.Item label="额外学分">
                      <span className="text-blue-600 font-medium">
                        {additionalCredits} 学分
                      </span>
                    </Descriptions.Item>
                    <Descriptions.Item label="预计完成学期">
                      <span className="text-green-600 font-medium">
                        {estimatedCompletionSemester} 学期
                      </span>
                    </Descriptions.Item>
                    <Descriptions.Item label="导师审核通过率">
                      <span className="text-amber-600 font-medium">
                        {Math.round(advisorApprovalRate * 100)}%
                      </span>
                    </Descriptions.Item>
                    <Descriptions.Item label="冲突风险" span={2}>
                      <Tag
                        style={{
                          backgroundColor: `${CONFLICT_RISK_COLORS[conflictRiskLevel]}15`,
                          color: CONFLICT_RISK_COLORS[conflictRiskLevel],
                          borderColor: CONFLICT_RISK_COLORS[conflictRiskLevel],
                        }}
                      >
                        {CONFLICT_RISK_LEVEL_NAMES[conflictRiskLevel]}
                      </Tag>
                    </Descriptions.Item>
                  </Descriptions>

                  <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg p-4">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <TrendingUp size={16} className="text-primary-500" />
                      各学期学分分布
                    </h4>
                    <div className="flex items-end gap-2 h-24 mb-2">
                      {Object.entries(estimatedSemesterCredits)
                        .sort(([a], [b]) => parseInt(a) - parseInt(b))
                        .map(([semester, credits]) => (
                          <div key={semester} className="flex-1 text-center">
                            <div
                              className="bg-gradient-to-t from-primary-500 to-blue-400 rounded-t transition-all hover:from-primary-600 hover:to-blue-500"
                              style={{
                                height: `${Math.min((credits / 25) * 100, 100)}%`,
                                minHeight: "4px",
                              }}
                              title={`第${semester}学期: ${credits}学分`}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              {semester}
                            </p>
                          </div>
                        ))}
                    </div>
                    <div className="text-center text-xs text-gray-500">
                      最高学期学分: {maxSemesterCredits} 学分
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">推荐理由</h4>
                    <div className="space-y-2">
                      {reasons.map((reason, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 text-sm"
                        >
                          <CheckCircle
                            size={16}
                            className="text-green-500 mt-0.5 flex-shrink-0"
                          />
                          <span>{reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3">评分维度</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>学分负担</span>
                          <span className="font-medium">
                            {score.creditScore}分
                          </span>
                        </div>
                        <Progress
                          percent={score.creditScore}
                          showInfo={false}
                          strokeColor="#3b82f6"
                          size="small"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>冲突情况</span>
                          <span className="font-medium">
                            {score.conflictScore}分
                          </span>
                        </div>
                        <Progress
                          percent={score.conflictScore}
                          showInfo={false}
                          strokeColor="#10b981"
                          size="small"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>兴趣匹配</span>
                          <span className="font-medium">
                            {score.interestScore}分
                          </span>
                        </div>
                        <Progress
                          percent={score.interestScore}
                          showInfo={false}
                          strokeColor="#8b5cf6"
                          size="small"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>导师偏好</span>
                          <span className="font-medium">
                            {score.advisorPreferenceScore}分
                          </span>
                        </div>
                        <Progress
                          percent={score.advisorPreferenceScore}
                          showInfo={false}
                          strokeColor="#f59e0b"
                          size="small"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>时间分布</span>
                          <span className="font-medium">
                            {score.timeDistributionScore}分
                          </span>
                        </div>
                        <Progress
                          percent={score.timeDistributionScore}
                          showInfo={false}
                          strokeColor="#ec4899"
                          size="small"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: "conflicts",
              label: (
                <span className="flex items-center gap-1">
                  <AlertTriangle size={14} />
                  冲突详情
                  {conflicts.totalWarnings > 0 && (
                    <Tag color="red" className="ml-1">
                      {conflicts.totalWarnings}
                    </Tag>
                  )}
                </span>
              ),
              children: (
                <div className="space-y-4">
                  {conflicts.timeConflicts.length === 0 &&
                  conflicts.creditOverload.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle
                        size={48}
                        className="mx-auto text-green-500 mb-2"
                      />
                      <p className="text-green-600 font-medium">
                        无时间冲突和学分超载
                      </p>
                      <p className="text-gray-400 text-sm">
                        该方案课程安排非常合理
                      </p>
                    </div>
                  ) : (
                    <>
                      {conflicts.timeConflicts.length > 0 && (
                        <div>
                          <Alert
                            message="时间冲突"
                            description="以下课程存在上课时间重叠，需要您进行调整或咨询学院。"
                            type="warning"
                            showIcon
                            className="mb-3"
                          />
                          <Table
                            dataSource={
                              conflicts.timeConflicts as unknown as TimeConflict[]
                            }
                            columns={timeConflictColumns}
                            rowKey="projectId"
                            size="small"
                            pagination={false}
                          />
                        </div>
                      )}

                      {conflicts.creditOverload.length > 0 && (
                        <div>
                          <Alert
                            message="学分超载"
                            description="以下学期学分数超过建议上限，可能学习压力较大。"
                            type="error"
                            showIcon
                            className="mb-3"
                          />
                          <Table
                            dataSource={
                              conflicts.creditOverload as unknown as CreditOverload[]
                            }
                            columns={creditOverloadColumns}
                            rowKey="semester"
                            size="small"
                            pagination={false}
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Modal>
    );
  };

  return (
    <div>
      {(generatedAt || totalCandidates || filtersApplied) && (
        <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center gap-4">
            {totalCandidates && (
              <span>
                从 <span className="font-medium text-primary-600">{totalCandidates}</span> 个候选方案中筛选
              </span>
            )}
            {filtersApplied && filtersApplied.length > 0 && (
              <span>
                已应用 {filtersApplied.length} 个筛选条件
              </span>
            )}
          </div>
          {generatedAt && (
            <span>生成于 {new Date(generatedAt).toLocaleString()}</span>
          )}
        </div>
      )}

      {lastUsedRecommendationId && (
        <Alert
          message="您已使用推荐方案"
          description="可以继续微调项目选择，或重新生成推荐方案。"
          type="info"
          showIcon
          className="mb-4"
        />
      )}

      <Row gutter={[16, 16]}>
        {recommendations.map((rec) => (
          <Col xs={24} lg={12} xl={8} key={rec.id}>
            <RecommendationCard
              recommendation={rec}
              onSelect={onSelect}
              onViewDetails={setSelectedForDetails}
              selected={rec.id === lastUsedRecommendationId}
            />
          </Col>
        ))}
      </Row>

      {renderDetailsModal()}
    </div>
  );
}
