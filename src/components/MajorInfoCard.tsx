import { Card, Progress, Collapse } from 'antd'
import { GraduationCap, BookMarked, Clock, Target } from 'lucide-react'
import type { StudentMajorInfo } from '../../shared/types'
import { DAY_OF_WEEK_NAMES } from '../../shared/types'
import { MAJOR_REQUIRED_COURSES } from '../data/mockData'

interface MajorInfoCardProps {
  majorInfo: StudentMajorInfo
}

export default function MajorInfoCard({ majorInfo }: MajorInfoCardProps) {
  const progress = (majorInfo.completedCredits / majorInfo.totalRequiredCredits) * 100
  const remainingCredits = majorInfo.totalRequiredCredits - majorInfo.completedCredits

  const completedCourseItems = majorInfo.completedCourses.map((course) => ({
    key: course.id,
    label: (
      <div className="flex items-center justify-between w-full">
        <span>{course.name}</span>
        <span className="text-sm text-gray-500">
          {course.code} · {course.credits}学分
        </span>
      </div>
    ),
    children: (
      <div className="pl-4 text-sm text-gray-600 space-y-1">
        <p>开课学院：{course.department}</p>
        <p>
          修读学期：第{course.semester}学期 · {DAY_OF_WEEK_NAMES[course.dayOfWeek]}{' '}
          {course.timeSlot}
        </p>
      </div>
    ),
  }))

  const upcomingCourseItems = MAJOR_REQUIRED_COURSES.filter(
    (c) => c.semester >= majorInfo.currentSemester,
  ).map((course) => ({
    key: course.id,
    label: (
      <div className="flex items-center justify-between w-full">
        <span className="text-primary-700">{course.name}</span>
        <span className="text-sm text-primary-500">
          {course.code} · {course.credits}学分
        </span>
      </div>
    ),
    children: (
      <div className="pl-4 text-sm text-gray-600 space-y-1">
        <p>开课学院：{course.department}</p>
        <p>
          修读学期：第{course.semester}学期 · {DAY_OF_WEEK_NAMES[course.dayOfWeek]}{' '}
          {course.timeSlot}
        </p>
      </div>
    ),
  }))

  return (
    <Card className="glass-card border-0 overflow-hidden">
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <GraduationCap className="text-primary-600" size={24} />
            <h2 className="text-xl font-display font-bold text-gray-800 m-0">
              {majorInfo.majorName}
            </h2>
          </div>
          <p className="text-sm text-gray-500 m-0">{majorInfo.department}</p>
        </div>
        <span className="text-xs bg-primary-100 text-primary-700 px-3 py-1 rounded-full font-medium">
          第{majorInfo.currentSemester}学期
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-primary-50 to-primary-100/50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-primary-600 mb-1">
            <BookMarked size={16} />
            <span className="text-xs font-medium">已修学分</span>
          </div>
          <p className="text-2xl font-bold text-primary-700 m-0">{majorInfo.completedCredits}</p>
        </div>
        <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-600 mb-1">
            <Target size={16} />
            <span className="text-xs font-medium">毕业要求</span>
          </div>
          <p className="text-2xl font-bold text-amber-700 m-0">{majorInfo.totalRequiredCredits}</p>
        </div>
        <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-emerald-600 mb-1">
            <Clock size={16} />
            <span className="text-xs font-medium">还需修读</span>
          </div>
          <p className="text-2xl font-bold text-emerald-700 m-0">{remainingCredits}</p>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">主修进度</span>
          <span className="text-sm font-bold text-primary-600">{progress.toFixed(1)}%</span>
        </div>
        <Progress
          percent={progress}
          showInfo={false}
          strokeColor={{
            '0%': '#3b82f6',
            '100%': '#1e3a8a',
          }}
          strokeWidth={8}
        />
      </div>

      <div className="space-y-4">
        <Collapse
          ghost
          items={[
            {
              key: 'completed',
              label: (
                <span className="font-medium text-gray-700">
                  已修课程 ({majorInfo.completedCourses.length}门)
                </span>
              ),
              children: <Collapse ghost items={completedCourseItems} />,
            },
            {
              key: 'upcoming',
              label: (
                <span className="font-medium text-primary-700">
                  待修主修课程 ({upcomingCourseItems.length}门)
                </span>
              ),
              children: <Collapse ghost items={upcomingCourseItems} />,
            },
          ]}
        />
      </div>
    </Card>
  )
}
