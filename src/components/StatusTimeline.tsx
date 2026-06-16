import { Timeline } from 'antd'
import { FileEdit, Send, MessageSquare, CheckCircle2 } from 'lucide-react'
import type { StudentPlan } from '../../shared/types'
import { PLAN_STATUS_NAMES, PLAN_STATUS_COLORS } from '../../shared/types'
import dayjs from 'dayjs'

interface StatusTimelineProps {
  plan: StudentPlan
}

export default function StatusTimeline({ plan }: StatusTimelineProps) {
  const items = [
    {
      color: '#1e3a8a',
      dot: <FileEdit size={16} className="text-white" />,
      children: (
        <div>
          <p className="font-medium text-gray-800 m-0">方案创建</p>
          <p className="text-sm text-gray-500 m-0">
            {dayjs(plan.createdAt).format('YYYY-MM-DD HH:mm')}
          </p>
        </div>
      ),
    },
    plan.submittedAt && {
      color: '#f59e0b',
      dot: <Send size={16} className="text-white" />,
      children: (
        <div>
          <p className="font-medium text-gray-800 m-0">提交审核 · 版本 v{plan.version}</p>
          <p className="text-sm text-gray-500 m-0">
            {dayjs(plan.submittedAt).format('YYYY-MM-DD HH:mm')}
          </p>
        </div>
      ),
    },
    plan.reviewedAt && {
      color: plan.status === 'approved' ? '#10b981' : '#ef4444',
      dot:
        plan.status === 'approved' ? (
          <CheckCircle2 size={16} className="text-white" />
        ) : (
          <MessageSquare size={16} className="text-white" />
        ),
      children: (
        <div>
          <p className="font-medium text-gray-800 m-0">
            {plan.status === 'approved' ? '审核通过' : '需调整'}
            {plan.advisorFeedback && (
              <span
                className="ml-2 inline-block px-2 py-0.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: `${PLAN_STATUS_COLORS[plan.status]}15`,
                  color: PLAN_STATUS_COLORS[plan.status],
                }}
              >
                {PLAN_STATUS_NAMES[plan.status]}
              </span>
            )}
          </p>
          <p className="text-sm text-gray-500 m-0">
            {dayjs(plan.reviewedAt).format('YYYY-MM-DD HH:mm')}
          </p>
          {plan.advisorFeedback && (
            <p className="text-sm text-gray-600 mt-2 p-3 bg-gray-50 rounded-lg">
              <span className="font-medium">导师建议：</span>
              {plan.advisorFeedback}
            </p>
          )}
        </div>
      ),
    },
  ].filter(Boolean)

  return <Timeline mode="left" items={items as any} className="mt-4" />
}
