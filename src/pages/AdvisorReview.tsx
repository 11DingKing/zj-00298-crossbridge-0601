import { useState, useMemo } from 'react'
import { Table, Card, Tabs, Input, Select, Tag, Button, Space } from 'antd'
import { Search, Filter, Eye, Clock, CheckCircle, XCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import Layout from '../components/Layout'
import StatusBadge from '../components/StatusBadge'
import { PROJECT_TYPE_NAMES } from '../../shared/types'
import type { StudentPlan, PlanStatus } from '../../shared/types'
import dayjs from 'dayjs'

const { Search: SearchInput } = Input

export default function AdvisorReview() {
  const navigate = useNavigate()
  const { plans, projects } = useStore()
  const [activeTab, setActiveTab] = useState<PlanStatus | 'all'>('pending')
  const [searchText, setSearchText] = useState('')
  const [filterDept, setFilterDept] = useState<string>()

  const filteredPlans = useMemo(() => {
    let result = [...plans]

    if (activeTab !== 'all') {
      result = result.filter((p) => p.status === activeTab)
    }

    if (searchText) {
      const search = searchText.toLowerCase()
      result = result.filter(
        (p) =>
          p.studentName.toLowerCase().includes(search) ||
          p.id.toLowerCase().includes(search) ||
          p.majorInfo.majorName.toLowerCase().includes(search),
      )
    }

    if (filterDept) {
      result = result.filter((p) => p.majorInfo.department === filterDept)
    }

    return result.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [plans, activeTab, searchText, filterDept])

  const departments = useMemo(() => {
    const depts = new Set(plans.map((p) => p.majorInfo.department))
    return Array.from(depts)
  }, [plans])

  const stats = useMemo(
    () => ({
      all: plans.length,
      pending: plans.filter((p) => p.status === 'pending').length,
      needs_revision: plans.filter((p) => p.status === 'needs_revision').length,
      approved: plans.filter((p) => p.status === 'approved').length,
      draft: plans.filter((p) => p.status === 'draft').length,
    }),
    [plans],
  )

  const getProjectNames = (plan: StudentPlan) => {
    return plan.selectedProjects
      .map((id) => projects.find((p) => p.id === id)?.name || '未知项目')
      .join('、')
  }

  const tabItems = [
    {
      key: 'pending',
      label: (
        <span>
          待审核{' '}
          <Tag color="warning" className="ml-1">
            {stats.pending}
          </Tag>
        </span>
      ),
    },
    {
      key: 'needs_revision',
      label: (
        <span>
          需调整{' '}
          <Tag color="error" className="ml-1">
            {stats.needs_revision}
          </Tag>
        </span>
      ),
    },
    {
      key: 'approved',
      label: (
        <span>
          已通过{' '}
          <Tag color="success" className="ml-1">
            {stats.approved}
          </Tag>
        </span>
      ),
    },
    {
      key: 'draft',
      label: (
        <span>
          草稿{' '}
          <Tag color="default" className="ml-1">
            {stats.draft}
          </Tag>
        </span>
      ),
    },
    {
      key: 'all',
      label: (
        <span>
          全部 <Tag className="ml-1">{stats.all}</Tag>
        </span>
      ),
    },
  ]

  const columns = [
    {
      title: '学生信息',
      dataIndex: 'studentName',
      key: 'student',
      width: 180,
      render: (name: string, record: StudentPlan) => (
        <div>
          <p className="font-medium text-gray-800 m-0">{name}</p>
          <p className="text-xs text-gray-500 m-0">{record.majorInfo.majorName}</p>
        </div>
      ),
    },
    {
      title: '方案编号',
      dataIndex: 'id',
      key: 'id',
      width: 180,
      render: (id: string) => <span className="font-mono text-sm text-gray-600">{id}</span>,
    },
    {
      title: '项目组合',
      dataIndex: 'selectedProjects',
      key: 'projects',
      render: (_: string[], record: StudentPlan) => (
        <div>
          <p className="text-sm text-gray-800 m-0">{getProjectNames(record)}</p>
          <p className="text-xs text-gray-400 m-0 mt-1">
            总学分 <span className="font-bold text-primary-600">{record.totalCredits}</span>
          </p>
        </div>
      ),
    },
    {
      title: '冲突警告',
      dataIndex: 'detectedConflicts',
      key: 'conflicts',
      width: 120,
      render: (conflicts: StudentPlan['detectedConflicts']) =>
        conflicts.totalWarnings > 0 ? (
          <Tag color="warning" icon={<Clock size={12} />}>
            {conflicts.totalWarnings} 项警告
          </Tag>
        ) : (
          <Tag color="success" icon={<CheckCircle size={12} />}>
            无冲突
          </Tag>
        ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: PlanStatus) => <StatusBadge status={status} />,
    },
    {
      title: '提交时间',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 180,
      render: (date?: string) => (
        <span className="text-sm text-gray-500">
          {date ? dayjs(date).format('YYYY-MM-DD HH:mm') : '-'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: unknown, record: StudentPlan) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<Eye size={14} />}
            onClick={() => navigate(`/advisor/review/${record.id}`)}
          >
            {record.status === 'pending' ? '审核' : '查看'}
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <Layout>
      <div className="animate-fade-in-up opacity-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800 m-0">方案审核</h1>
            <p className="text-sm text-gray-500 mt-1 m-0">审核学生提交的跨学科学习规划方案</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="glass-card border-0 p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <Clock className="text-amber-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800 m-0">{stats.pending}</p>
                <p className="text-sm text-gray-500 m-0">待审核</p>
              </div>
            </div>
          </Card>
          <Card className="glass-card border-0 p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                <XCircle className="text-red-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800 m-0">{stats.needs_revision}</p>
                <p className="text-sm text-gray-500 m-0">需调整</p>
              </div>
            </div>
          </Card>
          <Card className="glass-card border-0 p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-emerald-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800 m-0">{stats.approved}</p>
                <p className="text-sm text-gray-500 m-0">已通过</p>
              </div>
            </div>
          </Card>
          <Card className="glass-card border-0 p-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                <Filter className="text-gray-600" size={24} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-800 m-0">{stats.all}</p>
                <p className="text-sm text-gray-500 m-0">总计</p>
              </div>
            </div>
          </Card>
        </div>

        <Card className="glass-card border-0">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Tabs
              activeKey={activeTab}
              onChange={(key) => setActiveTab(key as PlanStatus | 'all')}
              items={tabItems}
              className="flex-1"
            />
            <div className="flex gap-3 items-center">
              <SearchInput
                placeholder="搜索学生姓名/方案编号"
                prefix={<Search size={16} className="text-gray-400" />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ width: 240 }}
                allowClear
              />
              <Select
                placeholder="筛选学院"
                value={filterDept}
                onChange={setFilterDept}
                style={{ width: 200 }}
                allowClear
                options={departments.map((d) => ({ label: d, value: d }))}
              />
            </div>
          </div>

          <Table
            columns={columns}
            dataSource={filteredPlans}
            rowKey="id"
            pagination={{
              pageSize: 10,
              showSizeChanger: false,
              showTotal: (total) => `共 ${total} 条记录`,
            }}
          />
        </Card>
      </div>
    </Layout>
  )
}
