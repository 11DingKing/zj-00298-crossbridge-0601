import { Card, Checkbox, Tag, Collapse, Badge } from 'antd'
import { Users, AlertTriangle, BookOpen, Award, Sparkles, GraduationCap } from 'lucide-react'
import type { InterdisciplinaryProject } from '../../shared/types'
import { PROJECT_TYPE_NAMES, DAY_OF_WEEK_NAMES } from '../../shared/types'

interface ProjectCardProps {
  project: InterdisciplinaryProject
  selected: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

const typeIcons: Record<string, React.ReactNode> = {
  double_degree: <GraduationCap size={18} />,
  minor: <Award size={18} />,
  micro_major: <Sparkles size={18} />,
}

const typeColors: Record<string, string> = {
  double_degree: 'bg-purple-100 text-purple-700',
  minor: 'bg-blue-100 text-blue-700',
  micro_major: 'bg-emerald-100 text-emerald-700',
}

export default function ProjectCard({ project, selected, onChange, disabled }: ProjectCardProps) {
  const hasConflicts = project.conflictingCourses.length > 0

  const courseItems = project.requiredCourses.map((course) => ({
    key: course.id,
    label: (
      <div className="flex items-center justify-between w-full pr-4">
        <div className="flex items-center gap-2">
          {project.conflictingCourses.includes(course.id) && <Badge status="warning" />}
          <span className={project.conflictingCourses.includes(course.id) ? 'text-amber-600' : ''}>
            {course.name}
          </span>
        </div>
        <span className="text-sm text-gray-500">
          {course.credits}学分 · 第{course.semester}学期
        </span>
      </div>
    ),
    children: (
      <div className="pl-8 text-sm text-gray-600 space-y-1">
        <p>课程代码：{course.code}</p>
        <p>开课学院：{course.department}</p>
        <p>
          上课时间：{DAY_OF_WEEK_NAMES[course.dayOfWeek]} {course.timeSlot}
        </p>
        {project.conflictingCourses.includes(course.id) && (
          <p className="text-amber-600 flex items-center gap-1">
            <AlertTriangle size={14} />
            与主修课程存在时间冲突
          </p>
        )}
      </div>
    ),
  }))

  return (
    <Card
      className={`card-hover border-2 transition-all duration-300 ${
        selected
          ? 'border-primary-500 bg-primary-50/50 shadow-lg'
          : hasConflicts
            ? 'border-amber-200 hover:border-amber-400'
            : 'border-gray-100 hover:border-primary-300'
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div className="flex items-start gap-4">
        <Checkbox
          checked={selected}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="mt-1"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${typeColors[project.type]}`}
                >
                  {typeIcons[project.type]}
                  {PROJECT_TYPE_NAMES[project.type]}
                </span>
                {hasConflicts && (
                  <Tag icon={<AlertTriangle size={12} />} color="warning" className="m-0">
                    有冲突课程
                  </Tag>
                )}
              </div>
              <h3 className="text-lg font-display font-semibold text-gray-800 m-0">
                {project.name}
              </h3>
              <p className="text-sm text-gray-500 m-0">{project.department}</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 mb-3 line-clamp-2">{project.description}</p>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
            <span className="flex items-center gap-1">
              <BookOpen size={14} />
              {project.totalCredits}学分
            </span>
            <span className="flex items-center gap-1">
              <Users size={14} />
              {project.enrolledCount}人选修
            </span>
            <span className="flex items-center gap-1">
              {project.requiredCourses.length}门必修课
            </span>
          </div>

          <Collapse
            ghost
            size="small"
            items={[
              {
                key: 'courses',
                label: <span className="text-sm text-gray-600">查看课程详情</span>,
                children: <Collapse ghost size="small" items={courseItems} />,
              },
            ]}
          />
        </div>
      </div>
    </Card>
  )
}
