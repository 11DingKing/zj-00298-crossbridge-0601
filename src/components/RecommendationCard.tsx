import { Card, Tag, Progress, Button, Space, Tooltip, Divider, Badge } from "antd";
import {
  Trophy,
  Clock,
  AlertTriangle,
  Users,
  CheckCircle,
  ThumbsUp,
  Star,
  Zap,
  Target,
  Award,
  TrendingUp,
} from "lucide-react";
import type { RecommendedPlan } from "../../shared/types";
import {
  PROJECT_TYPE_NAMES,
  CONFLICT_RISK_LEVEL_NAMES,
  CONFLICT_RISK_COLORS,
  DAY_OF_WEEK_NAMES,
} from "../../shared/types";

interface RecommendationCardProps {
  recommendation: RecommendedPlan;
  onSelect: (recommendation: RecommendedPlan) => void;
  onViewDetails?: (recommendation: RecommendedPlan) => void;
  selected?: boolean;
  disabled?: boolean;
}

const sourceIconMap: Record<string, React.ReactNode> = {
  system: <Zap size={14} />,
  interest_match: <Target size={14} />,
  advisor_preference: <Award size={14} />,
  popular: <TrendingUp size={14} />,
};

const sourceNameMap: Record<string, string> = {
  system: "系统推荐",
  interest_match: "兴趣匹配",
  advisor_preference: "导师偏好",
  popular: "热门选择",
};

export default function RecommendationCard({
  recommendation,
  onSelect,
  onViewDetails,
  selected,
  disabled,
}: RecommendationCardProps) {
  const {
    rank,
    projectNames,
    projectTypes,
    additionalCredits,
    estimatedCompletionSemester,
    conflictRiskLevel,
    maxSemesterCredits,
    score,
    sources,
    reasons,
    advisorApprovalRate,
    similarStudentCount,
    conflicts,
    estimatedSemesterCredits,
  } = recommendation;

  const getRankBadge = () => {
    if (rank === 1) {
      return (
        <Badge.Ribbon
          text={
            <span className="flex items-center gap-1">
              <Trophy size={14} /> 最佳推荐
            </span>
          }
          color="#fbbf24"
        >
          <></>
        </Badge.Ribbon>
      );
    }
    if (rank === 2 || rank === 3) {
      return (
        <Badge.Ribbon
          text={`推荐 #${rank}`}
          color="#60a5fa"
        >
          <></>
        </Badge.Ribbon>
      );
    }
    return null;
  };

  return (
    <Card
      className={`relative transition-all duration-300 ${
        selected
          ? "ring-2 ring-primary-500 shadow-lg"
          : "hover:shadow-md"
      } ${disabled ? "opacity-60" : ""}`}
      styles={{ body: { padding: 0 } }}
    >
      {getRankBadge()}

      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {projectTypes.map((type, idx) => (
                <Tag
                  key={idx}
                  color={
                    type === "double_degree"
                      ? "purple"
                      : type === "minor"
                      ? "blue"
                      : "green"
                  }
                >
                  {PROJECT_TYPE_NAMES[type]}
                </Tag>
              ))}
              <Tag
                style={{
                  backgroundColor: `${CONFLICT_RISK_COLORS[conflictRiskLevel]}15`,
                  color: CONFLICT_RISK_COLORS[conflictRiskLevel],
                  borderColor: CONFLICT_RISK_COLORS[conflictRiskLevel],
                }}
              >
                {CONFLICT_RISK_LEVEL_NAMES[conflictRiskLevel]}
              </Tag>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-1">
              {projectNames.join(" + ")}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              {sources.map((source, idx) => (
                <Tooltip key={idx} title={sourceNameMap[source]}>
                  <Tag
                    icon={sourceIconMap[source]}
                    className="m-0"
                  >
                    {sourceNameMap[source]}
                  </Tag>
                </Tooltip>
              ))}
            </div>
          </div>

          <div className="text-center ml-4">
            <div className="relative w-16 h-16">
              <Progress
                type="circle"
                percent={Math.round(score.totalScore)}
                size={64}
                strokeColor={{
                  "0%": "#60a5fa",
                  "100%": "#1e3a8a",
                }}
                format={(percent) => (
                  <span className="text-xs font-bold">{percent}</span>
                )}
              />
              <Star
                className="absolute top-0 right-0 text-amber-400 fill-amber-400"
                size={16}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">综合评分</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-blue-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {additionalCredits}
            </p>
            <p className="text-xs text-gray-500">额外学分</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-600">
              {estimatedCompletionSemester}
            </p>
            <p className="text-xs text-gray-500">完成学期</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-amber-600">
              {Math.round(advisorApprovalRate * 100)}%
            </p>
            <p className="text-xs text-gray-500">通过率</p>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600 flex items-center gap-1">
              <Clock size={14} /> 最高学期学分
            </span>
            <span className="font-medium">{maxSemesterCredits} 学分</span>
          </div>
          <Progress
            percent={Math.min(
              (maxSemesterCredits / 25) * 100,
              100,
            )}
            showInfo={false}
            strokeColor={
              maxSemesterCredits > 25 ? "#ef4444" : "#10b981"
            }
            strokeWidth={6}
          />
        </div>

        <div className="space-y-2 mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
            <ThumbsUp size={14} className="text-primary-500" /> 推荐理由
          </p>
          {reasons.slice(0, 3).map((reason, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 text-sm text-gray-600"
            >
              <CheckCircle
                size={14}
                className="text-green-500 mt-0.5 flex-shrink-0"
              />
              <span>{reason}</span>
            </div>
          ))}
        </div>

        {conflicts.totalWarnings > 0 && (
          <div className="bg-amber-50 rounded-lg p-3 mb-4">
            <p className="text-sm font-medium text-amber-800 mb-2 flex items-center gap-1">
              <AlertTriangle size={14} /> 注意事项
            </p>
            {conflicts.timeConflicts.length > 0 && (
              <p className="text-xs text-amber-700">
                {conflicts.timeConflicts.length} 处时间冲突
              </p>
            )}
            {conflicts.creditOverload.length > 0 && (
              <p className="text-xs text-amber-700">
                {conflicts.creditOverload.length} 个学期学分超载
              </p>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <span className="flex items-center gap-1">
            <Users size={12} />
            {similarStudentCount} 位同专业同学选择
          </span>
          <span>
            评分构成: 学分{score.creditScore} · 冲突
            {score.conflictScore} · 兴趣{score.interestScore}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1 space-y-1">
            <p className="text-xs text-gray-500">各学期学分:</p>
            <div className="flex items-end gap-1 h-8">
              {Object.entries(estimatedSemesterCredits)
                .sort(([a], [b]) => parseInt(a) - parseInt(b))
                .map(([semester, credits]) => (
                  <Tooltip
                    key={semester}
                    title={`第${semester}学期: ${credits}学分`}
                  >
                    <div
                      className="flex-1 bg-primary-100 rounded-t transition-all hover:bg-primary-200"
                      style={{
                        height: `${Math.min((credits / 25) * 100, 100)}%`,
                      }}
                    />
                  </Tooltip>
                ))}
            </div>
          </div>
        </div>
      </div>

      <Divider className="my-0" />

      <div className="p-3 flex items-center justify-between">
        <Button
          type="default"
          size="small"
          onClick={() => onViewDetails?.(recommendation)}
        >
          查看详情
        </Button>
        <Space>
          <Button
            type="primary"
            size="small"
            onClick={() => onSelect(recommendation)}
            disabled={disabled}
            className="bg-gradient-to-r from-primary-600 to-primary-700 border-none"
          >
            使用此方案
          </Button>
        </Space>
      </div>
    </Card>
  );
}
