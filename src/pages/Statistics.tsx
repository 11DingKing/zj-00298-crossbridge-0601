import { useEffect, useMemo } from 'react';
import { Card, Row, Col, Statistic, Button, Space, Tabs } from 'antd';
import {
  Users,
  TrendingUp,
  Award,
  BarChart3,
  Download,
  BookOpen,
  Clock,
  CheckCircle
} from 'lucide-react';
import ReactECharts from 'echarts-for-react';
import { useStore } from '../store/useStore';
import Layout from '../components/Layout';
import type { ProjectType } from '../../shared/types';

export default function Statistics() {
  const { statistics, loadStatistics } = useStore();

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  const barChartOption = useMemo(() => {
    if (!statistics) return {};
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['选修人数', '平均学分'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: statistics.byProjectType.map(d => d.typeName),
        axisLabel: { fontFamily: 'inherit' }
      },
      yAxis: [
        { type: 'value', name: '选修人数', fontFamily: 'inherit' },
        { type: 'value', name: '平均学分', fontFamily: 'inherit' }
      ],
      series: [
        {
          name: '选修人数',
          type: 'bar',
          data: statistics.byProjectType.map(d => d.totalEnrolled),
          itemStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: '#3b82f6' },
                { offset: 1, color: '#1e3a8a' }
              ]
            },
            borderRadius: [4, 4, 0, 0]
          },
          barWidth: '30%'
        },
        {
          name: '平均学分',
          type: 'line',
          yAxisIndex: 1,
          data: statistics.byProjectType.map(d => d.avgCredits),
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          lineStyle: { color: '#f97316', width: 3 },
          itemStyle: { color: '#f97316' }
        }
      ]
    };
  }, [statistics]);

  const pieChartOption = useMemo(() => {
    if (!statistics) return {};
    return {
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { orient: 'vertical', left: 'left' },
      series: [{
        name: '通过率',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{d}%' },
        emphasis: {
          label: { show: true, fontSize: 16, fontWeight: 'bold' }
        },
        data: statistics.byProjectType.map(d => ({
          value: (d.approvalRate * 100).toFixed(1),
          name: d.typeName,
          itemStyle: {
            color: d.type === 'double_degree' ? '#8b5cf6'
              : d.type === 'minor' ? '#3b82f6'
              : '#10b981'
          }
        }))
      }]
    };
  }, [statistics]);

  const lineChartOption = useMemo(() => {
    if (!statistics) return {};
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['双学位', '辅修', '微专业'], top: 0 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: statistics.semesterTrend.map(d => d.semester),
        axisLabel: { fontFamily: 'inherit' }
      },
      yAxis: { type: 'value', name: '选修人数' },
      series: [
        {
          name: '双学位',
          type: 'line',
          smooth: true,
          data: statistics.semesterTrend.map(d => d.doubleDegree),
          lineStyle: { color: '#8b5cf6', width: 3 },
          itemStyle: { color: '#8b5cf6' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(139, 92, 246, 0.3)' },
                { offset: 1, color: 'rgba(139, 92, 246, 0.05)' }
              ]
            }
          }
        },
        {
          name: '辅修',
          type: 'line',
          smooth: true,
          data: statistics.semesterTrend.map(d => d.minor),
          lineStyle: { color: '#3b82f6', width: 3 },
          itemStyle: { color: '#3b82f6' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
                { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
              ]
            }
          }
        },
        {
          name: '微专业',
          type: 'line',
          smooth: true,
          data: statistics.semesterTrend.map(d => d.microMajor),
          lineStyle: { color: '#10b981', width: 3 },
          itemStyle: { color: '#10b981' },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0, y: 0, x2: 0, y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(16, 185, 129, 0.3)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.05)' }
              ]
            }
          }
        }
      ]
    };
  }, [statistics]);

  const histogramOption = useMemo(() => {
    if (!statistics) return {};
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: statistics.creditDistribution.map(d => d.range),
        axisLabel: { fontFamily: 'inherit', rotate: 0 }
      },
      yAxis: { type: 'value', name: '学生人数' },
      series: [{
        type: 'bar',
        data: statistics.creditDistribution.map(d => ({
          value: d.count,
          itemStyle: {
            color: d.count > 300 ? '#1e3a8a' : d.count > 200 ? '#3b82f6' : '#60a5fa',
            borderRadius: [4, 4, 0, 0]
          }
        })),
        barWidth: '50%',
        label: {
          show: true,
          position: 'top',
          formatter: '{c}人'
        }
      }]
    };
  }, [statistics]);

  const totalEnrolled = statistics?.byProjectType.reduce((sum, d) => sum + d.totalEnrolled, 0) || 0;
  const avgApprovalRate = statistics?.byProjectType.reduce((sum, d) => sum + d.approvalRate, 0) / (statistics?.byProjectType.length || 1) || 0;

  return (
    <Layout>
      <div className="animate-fade-in-up opacity-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold text-gray-800 m-0">统计分析</h1>
            <p className="text-sm text-gray-500 mt-1 m-0">
              跨学科项目选修数据统计与分析
            </p>
          </div>
          <Space>
            <Button icon={<Download size={16} />}>
              导出数据
            </Button>
            <Button type="primary" onClick={loadStatistics}>
              刷新数据
            </Button>
          </Space>
        </div>

        <Row gutter={[24, 24]} className="mb-6">
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card border-0">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Users className="text-white" size={26} />
                </div>
                <Statistic
                  title="总选修人数"
                  value={totalEnrolled}
                  valueStyle={{ color: '#1e3a8a', fontFamily: 'Lora, serif' }}
                />
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card border-0">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <BookOpen className="text-white" size={26} />
                </div>
                <Statistic
                  title="平均方案学分"
                  value={statistics?.byProjectType[0]?.avgCredits || 0}
                  suffix="学分"
                  valueStyle={{ color: '#1e3a8a', fontFamily: 'Lora, serif' }}
                />
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card border-0">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <CheckCircle className="text-white" size={26} />
                </div>
                <Statistic
                  title="平均通过率"
                  value={(avgApprovalRate * 100).toFixed(1)}
                  suffix="%"
                  valueStyle={{ color: '#1e3a8a', fontFamily: 'Lora, serif' }}
                />
              </div>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card className="glass-card border-0">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Clock className="text-white" size={26} />
                </div>
                <Statistic
                  title="在审方案"
                  value={statistics?.byProjectType.reduce((sum, d) => sum + d.pendingCount, 0) || 0}
                  valueStyle={{ color: '#f97316', fontFamily: 'Lora, serif' }}
                />
              </div>
            </Card>
          </Col>
        </Row>

        <Tabs
          defaultActiveKey="overview"
          className="bg-white rounded-2xl p-6 shadow-sm"
          items={[
            {
              key: 'overview',
              label: '概览分析',
              children: (
                <Row gutter={[24, 24]}>
                  <Col xs={24} lg={12}>
                    <Card title="按项目类型统计" className="border-0 shadow-sm">
                      <ReactECharts option={barChartOption} style={{ height: 350 }} />
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="方案通过率" className="border-0 shadow-sm">
                      <ReactECharts option={pieChartOption} style={{ height: 350 }} />
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="学期选修趋势" className="border-0 shadow-sm">
                      <ReactECharts option={lineChartOption} style={{ height: 350 }} />
                    </Card>
                  </Col>
                  <Col xs={24} lg={12}>
                    <Card title="学分负担分布" className="border-0 shadow-sm">
                      <ReactECharts option={histogramOption} style={{ height: 350 }} />
                    </Card>
                  </Col>
                </Row>
              )
            },
            {
              key: 'byCollege',
              label: '学院统计',
              children: (
                <Card className="border-0 shadow-sm">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-3 px-4 font-semibold text-gray-700">学院</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700">双学位人数</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700">辅修人数</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700">微专业人数</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700">平均学分</th>
                          <th className="text-center py-3 px-4 font-semibold text-gray-700">通过率</th>
                        </tr>
                      </thead>
                      <tbody>
                        {statistics?.byCollege.map((college, index) => (
                          <tr key={college.college} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-3 px-4 font-medium text-gray-800">{college.college}</td>
                            <td className="py-3 px-4 text-center">{college.doubleDegreeCount}</td>
                            <td className="py-3 px-4 text-center">{college.minorCount}</td>
                            <td className="py-3 px-4 text-center">{college.microMajorCount}</td>
                            <td className="py-3 px-4 text-center">{college.avgCredits}</td>
                            <td className="py-3 px-4 text-center">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                college.approvalRate >= 0.8 ? 'bg-green-100 text-green-700' :
                                college.approvalRate >= 0.6 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {(college.approvalRate * 100).toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )
            }
          ]}
        />
      </div>
    </Layout>
  );
}