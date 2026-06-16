import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Card,
  Button,
  Input,
  Form,
  Space,
  Tag,
  Divider,
  Alert,
  Modal,
  message,
  Spin,
  Row,
  Col,
  Progress,
} from 'antd'
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Send,
  AlertTriangle,
  Clock,
  BookOpen,
  GraduationCap,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'
import StatusTimeline from '../components/StatusTimeline'
import CalculationPanel from '../components/CalculationPanel'
import { PROJECT_TYPE_NAMES, DAY_OF_WEEK_NAMES } from '../../shared/types'
import type { StudentPlan, InterdisciplinaryProject } from '../../shared/types'
import dayjs from 'dayjs'

const { TextArea } = Input

const quickReplies = [
  '方案合理，建议在第5学期减少部分课程负担。',
  '课程安排过满，请调整部分课程到后续学期。',
  '存在时间冲突，请重新选择课程。',
  '规划方向很好，注意平衡学业负担。',
]

export default function AdvisorReviewDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { plans, projects, majorInfo, reviewPlan, isLoading } = useStore()
  const [plan, setPlan] = useState<StudentPlan | null>(null)
  const [form] = Form.useForm()
  const [showApproveModal, setShowApproveModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (id) {
      const found = plans.find((p) => p.id === id)
      setPlan(found || null)
    }
  }, [id, plans])

  const getSelectedProjects = () => {
    if (!plan) return []
    return projects.filter((p) => plan.selectedProjects.includes(p.id))
  }

  const handleQuickReply = (reply: string) => {
    form.setFieldsValue({ feedback: reply })
  }

  const handleApprove = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)
      const success = await reviewPlan(plan!.id, 'approve', values.feedback)
      if (success) {
        message.success('方案已通过')
        setShowApproveModal(false)
        navigate('/advisor/review')
      }
    } catch {
      message.error('请填写审核意见')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async () => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)
      const success = await reviewPlan(plan!.id, 'request_revision', values.feedback)
      if (success) {
        message.success('已退回修改')
        setShowRejectModal(false)
        navigate('/advisor/review')
      }
    } catch {
      message.error('请填写调整建议')
    } finally {
      setSubmitting(false)
    }
  }

  if (!plan) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <Spin size="large" />
        </div>
      </Layout>
    )
  }

  const selectedProjects = getSelectedProjects()
  const calculation = {
    totalCredits: plan.totalCredits,
    conflicts: plan.detectedConflicts,
    estimatedSemesterCredits: plan.estimatedSemesterCredits,
  }

  return (
    <Layout>
      <div className="animate-fade-in-up opacity-0">
        <div className="flex items-center gap-4 mb-6">
          <Button icon={<ArrowLeft size={16} />} onClick={() => navigate('/advisor/review')}>
            返回列表
          </Button>
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800 m-0 flex items-center gap-3">
              方案审核
              <StatusBadge status={plan.status} />
            </h1>
            <p className="text-sm text-gray-500 mt-1 m-0">
              方案编号：<span className="font-mono">{plan.id}</span>
            </p>
          </div>
        </div>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Card className="glass-card border-0 mb-6">
              <h3 className="text-lg font-display font-semibold text-gray-800 mb-4">学生信息</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 m-0 mb-1">学生姓名</p>
                  <p className="font-bold text-gray-800 m-0">{plan.studentName}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 m-0 mb-1">主修专业</p>
                  <p className="font-medium text-gray-800 m-0">{plan.majorInfo.majorName}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 m-0 mb-1">所在学院</p>
                  <p className="font-medium text-gray-800 m-0">{plan.majorInfo.department}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-xs text-gray-500 m-0 mb-1">当前学期</p>
                  <p className="font-bold text-primary-600 m-0">
                    第{plan.majorInfo.currentSemester}学期
                  </p>
                </div>
              </div>

              <Divider className="my-6" />

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                    <BookOpen className="text-primary-600" size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 m-0">已修学分</p>
                    <p className="text-xl font-bold text-gray-800 m-0">
                      {plan.majorInfo.completedCredits}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                    <GraduationCap className="text-amber-600" size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 m-0">主修要求</p>
                    <p className="text-xl font-bold text-gray-800 m-0">
                      {plan.majorInfo.totalRequiredCredits}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Clock className="text-emerald-600" size={20} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 m-0">预计总学分</p>
                    <p className="text-xl font-bold text-emerald-600 m-0">{plan.totalCredits}</p>
                  </div>
                </div>
              </div>

              <Progress
                percent={
                  (plan.majorInfo.completedCredits / plan.majorInfo.totalRequiredCredits) * 100
                }
                format={(percent) => `主修进度 ${percent?.toFixed(0)}%`}
                strokeColor={{
                  '0%': '#3b82f6',
                  '100%': '#1e3a8a',
                }}
                strokeWidth={8}
              />
            </Card>

            <Card className="glass-card border-0 mb-6">
              <h3 className="text-lg font-display font-semibold text-gray-800 mb-4">
                已选项目 ({selectedProjects.length}个)
              </h3>
              <div className="space-y-4">
                {selectedProjects.map((project: InterdisciplinaryProject) => (
                  <div
                    key={project.id}
                    className="border border-gray-200 rounded-xl p-4 hover:border-primary-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Tag
                            color={
                              project.type === 'double_degree'
                                ? 'purple'
                                : project.type === 'minor'
                                  ? 'blue'
                                  : 'green'
                            }
                          >
                            {PROJECT_TYPE_NAMES[project.type]}
                          </Tag>
                          <h4 className="font-semibold text-gray-800 m-0">{project.name}</h4>
                        </div>
                        <p className="text-sm text-gray-500 m-0">{project.department}</p>
                      </div>
                      <span className="text-sm font-bold text-primary-600">
                        {project.totalCredits}学分
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{project.description}</p>
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-xs font-medium text-gray-600 mb-2">课程列表：</p>
                      <div className="space-y-2">
                        {project.requiredCourses.map((course) => (
                          <div
                            key={course.id}
                            className="flex items-center justify-between text-sm"
                          >
                            <div className="flex items-center gap-2">
                              {project.conflictingCourses.includes(course.id) && (
                                <AlertTriangle size={14} className="text-amber-500" />
                              )}
                              <span
                                className={
                                  project.conflictingCourses.includes(course.id)
                                    ? 'text-amber-600'
                                    : 'text-gray-700'
                                }
                              >
                                {course.name}
                              </span>
                              <span className="text-gray-400">({course.code})</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-500">
                              <span>{course.credits}学分</span>
                              <span>第{course.semester}学期</span>
                              <span>
                                {DAY_OF_WEEK_NAMES[course.dayOfWeek]} {course.timeSlot}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {plan.detectedConflicts.totalWarnings > 0 && (
              <Alert
                type="warning"
                showIcon
                icon={<AlertTriangle size={18} />}
                message={`检测到 ${plan.detectedConflicts.totalWarnings} 项冲突`}
                description={
                  <div className="space-y-2 mt-2">
                    {plan.detectedConflicts.creditOverload.map((overload, idx) => (
                      <div key={idx} className="text-sm p-2 bg-amber-50 rounded">
                        <span className="font-medium">学期学分超载：</span>第{overload.semester}
                        学期计划{overload.plannedCredits}学分，超出上限{overload.exceededBy}学分
                      </div>
                    ))}
                    {plan.detectedConflicts.timeConflicts.map((conflict, idx) => (
                      <div key={idx} className="text-sm p-2 bg-amber-50 rounded">
                        <span className="font-medium">时间冲突：</span>第{conflict.semester}学期{' '}
                        {DAY_OF_WEEK_NAMES[conflict.dayOfWeek]} {conflict.timeSlot} -
                        {conflict.course1.name} 与 {conflict.course2.name}
                      </div>
                    ))}
                  </div>
                }
                className="mb-6"
              />
            )}

            <Card className="glass-card border-0">
              <h3 className="text-lg font-display font-semibold text-gray-800 mb-4">审核历史</h3>
              <StatusTimeline plan={plan} />
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <CalculationPanel
              calculation={calculation}
              majorInfo={plan.majorInfo}
              selectedCount={plan.selectedProjects.length}
            />

            {plan.status === 'pending' && (
              <Card className="glass-card border-0 mt-6">
                <h3 className="text-lg font-display font-semibold text-gray-800 mb-4">审核操作</h3>

                <Form form={form} layout="vertical">
                  <Form.Item
                    name="feedback"
                    label="审核意见"
                    rules={[{ required: true, message: '请填写审核意见' }]}
                  >
                    <TextArea
                      rows={4}
                      placeholder="请输入审核意见或调整建议..."
                      className="rounded-lg"
                    />
                  </Form.Item>

                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2">快捷回复：</p>
                    <div className="flex flex-wrap gap-2">
                      {quickReplies.map((reply, idx) => (
                        <Button key={idx} size="small" onClick={() => handleQuickReply(reply)}>
                          {reply.slice(0, 15)}...
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Space className="w-full">
                    <Button
                      type="primary"
                      icon={<CheckCircle2 size={16} />}
                      onClick={() => setShowApproveModal(true)}
                      className="flex-1 bg-emerald-500 hover:bg-emerald-600 border-none"
                    >
                      通过
                    </Button>
                    <Button
                      danger
                      icon={<XCircle size={16} />}
                      onClick={() => setShowRejectModal(true)}
                      className="flex-1"
                    >
                      退回修改
                    </Button>
                  </Space>
                </Form>
              </Card>
            )}
          </Col>
        </Row>

        <Modal
          title={
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 size={20} />
              确认通过方案
            </div>
          }
          open={showApproveModal}
          onOk={handleApprove}
          onCancel={() => setShowApproveModal(false)}
          confirmLoading={submitting}
          okText="确认通过"
          okButtonProps={{ className: 'bg-emerald-500 hover:bg-emerald-600 border-none' }}
          cancelText="取消"
        >
          <p className="text-gray-600">确定要通过该学生的学业规划方案吗？</p>
          <div className="bg-emerald-50 rounded-lg p-4 mt-4">
            <p className="text-sm text-emerald-800 m-0">
              <span className="font-medium">学生：</span>
              {plan.studentName}
            </p>
            <p className="text-sm text-emerald-800 m-0 mt-1">
              <span className="font-medium">方案：</span>
              {selectedProjects.map((p) => p.name).join('、')}
            </p>
          </div>
        </Modal>

        <Modal
          title={
            <div className="flex items-center gap-2 text-red-600">
              <XCircle size={20} />
              确认退回修改
            </div>
          }
          open={showRejectModal}
          onOk={handleReject}
          onCancel={() => setShowRejectModal(false)}
          confirmLoading={submitting}
          okText="确认退回"
          okButtonProps={{ danger: true }}
          cancelText="取消"
        >
          <p className="text-gray-600">确定要退回该方案，要求学生修改吗？</p>
          <div className="bg-red-50 rounded-lg p-4 mt-4">
            <p className="text-sm text-red-800 m-0">
              <span className="font-medium">学生：</span>
              {plan.studentName}
            </p>
            <p className="text-sm text-red-800 m-0 mt-1">
              <span className="font-medium">退回原因：</span>将按你填写的审核意见通知学生
            </p>
          </div>
        </Modal>
      </div>
    </Layout>
  )
}
