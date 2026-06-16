import { Card, Progress, Alert, Divider } from 'antd'
import {
  Calculator,
  AlertTriangle,
  Clock,
  XCircle,
  CheckCircle2,
  TrendingUp,
  BookX,
} from 'lucide-react'
import type { PlanCalculationResponse, StudentMajorInfo } from '../../shared/types'
import { DAY_OF_WEEK_NAMES } from '../../shared/types'

interface CalculationPanelProps {
  calculation: PlanCalculationResponse | null
  majorInfo: StudentMajorInfo | null
  selectedCount: number
}

export default function CalculationPanel({
  calculation,
  majorInfo,
  selectedCount,
}: CalculationPanelProps) {
  if (!calculation || !majorInfo) {
    return (
      <Card className="glass-card border-0 h-full">
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Calculator className="text-gray-400" size={36} />
          </div>
          <h3 className="text-lg font-medium text-gray-600 mb-2">开始规划你的学业</h3>
          <p className="text-sm text-gray-500 max-w-xs">
            勾选左侧的双学位、辅修或微专业项目，系统将实时计算学分负担和课程冲突
          </p>
        </div>
      </Card>
    )
  }

  const { totalCredits, conflicts, estimatedSemesterCredits } = calculation
  const remainingCredits = totalCredits - majorInfo.completedCredits
  const maxSemesterCredits = Math.max(...Object.values(estimatedSemesterCredits), 0)
  const creditProgress = (totalCredits / (majorInfo.totalRequiredCredits + 100)) * 100

  return (
    <Card className="glass-card border-0 sticky top-24">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
          <Calculator className="text-white" size={22} />
        </div>
        <div>
          <h3 className="text-lg font-display font-semibold text-gray-800 m-0">实时计算结果</h3>
          <p className="text-sm text-gray-500 m-0">已选择 {selectedCount} 个项目</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-600">预计总学分</span>
            <span className="text-3xl font-bold text-primary-700">{totalCredits}</span>
          </div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-500">还需修读</span>
            <span className="font-medium text-primary-600">{remainingCredits} 学分</span>
          </div>
          <Progress
            percent={Math.min(creditProgress, 100)}
            showInfo={false}
            strokeColor={{
              '0%': '#60a5fa',
              '100%': '#1e3a8a',
            }}
            strokeWidth={6}
          />
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <TrendingUp size={16} />
            各学期学分分布
          </h4>
          <div className="space-y-3">
            {Object.entries(estimatedSemesterCredits)
              .sort(([a], [b]) => parseInt(a) - parseInt(b))
              .map(([semester, credits]) => {
                const isOverload = credits > majorInfo.maxCreditsPerSemester
                const percentage = (credits / majorInfo.maxCreditsPerSemester) * 100

                return (
                  <div key={semester} className={isOverload ? 'animate-pulse' : ''}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-gray-600">第{semester}学期</span>
                      <span
                        className={`text-sm font-bold ${isOverload ? 'text-danger-600' : 'text-gray-700'}`}
                      >
                        {credits}/{majorInfo.maxCreditsPerSemester} 学分
                        {isOverload && (
                          <span className="ml-1">
                            (+{credits - majorInfo.maxCreditsPerSemester})
                          </span>
                        )}
                      </span>
                    </div>
                    <Progress
                      percent={Math.min(percentage, 100)}
                      showInfo={false}
                      strokeColor={isOverload ? '#ef4444' : '#10b981'}
                      strokeWidth={8}
                    />
                  </div>
                )
              })}
          </div>
        </div>

        <Divider className="my-4" />

        {conflicts.totalWarnings > 0 && (
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <AlertTriangle size={16} className="text-warning-500" />
              冲突警告 ({conflicts.totalWarnings}项)
            </h4>

            {conflicts.creditOverload.length > 0 && (
              <Alert
                type="error"
                showIcon
                icon={<XCircle size={18} />}
                message="学期学分超载"
                description={
                  <ul className="text-sm space-y-1 mt-1">
                    {conflicts.creditOverload.map((overload, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <Clock size={14} />第{overload.semester}学期：计划{overload.plannedCredits}
                        学分，超出上限{overload.exceededBy}学分
                      </li>
                    ))}
                  </ul>
                }
                className="border-danger-200 bg-danger-50"
              />
            )}

            {conflicts.timeConflicts.length > 0 && (
              <Alert
                type="warning"
                showIcon
                icon={<AlertTriangle size={18} />}
                message="时间冲突"
                description={
                  <ul className="text-sm space-y-2 mt-1">
                    {conflicts.timeConflicts.map((conflict, idx) => (
                      <li key={idx} className="p-2 bg-amber-50 rounded">
                        <p className="font-medium text-amber-800">
                          第{conflict.semester}学期 · {DAY_OF_WEEK_NAMES[conflict.dayOfWeek]}{' '}
                          {conflict.timeSlot}
                        </p>
                        <p className="text-amber-700 mt-1">
                          {conflict.course1.name} 与 {conflict.course2.name} 冲突
                        </p>
                      </li>
                    ))}
                  </ul>
                }
                className="border-amber-200 bg-amber-50"
              />
            )}

            {conflicts.duplicateCourses.length > 0 && (
              <Alert
                type="warning"
                showIcon
                icon={<BookX size={18} />}
                message="重复课程"
                description={
                  <ul className="text-sm space-y-1 mt-1">
                    {conflicts.duplicateCourses.map((course, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        {course}
                      </li>
                    ))}
                  </ul>
                }
                className="border-amber-200 bg-amber-50"
              />
            )}
          </div>
        )}

        {conflicts.totalWarnings === 0 && (
          <Alert
            type="success"
            showIcon
            icon={<CheckCircle2 size={18} />}
            message="规划方案良好"
            description="当前选择的项目组合没有冲突，学分负担合理"
            className="border-success-200 bg-success-50"
          />
        )}
      </div>
    </Card>
  )
}
