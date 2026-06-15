import { useState, useEffect } from "react";
import {
  Card,
  Form,
  Checkbox,
  Slider,
  Switch,
  Button,
  Space,
  Tag,
  Row,
  Col,
  InputNumber,
  message,
} from "antd";
import {
  Sparkles,
  Save,
  RotateCcw,
  Brain,
  DollarSign,
  Briefcase,
  Palette,
  BarChart3,
  Rocket,
  GraduationCap,
  Factory,
} from "lucide-react";
import type {
  InterestDirection,
  ProjectType,
  StudentPreference,
} from "../../shared/types";
import {
  INTEREST_DIRECTION_NAMES,
  PROJECT_TYPE_NAMES,
} from "../../shared/types";
import { useStore } from "../store/useStore";

interface PreferenceFormProps {
  onGenerate: (preferences: Omit<StudentPreference, "studentId" | "updatedAt">) => void;
  loading?: boolean;
}

interface FormValues {
  interests: InterestDirection[];
  maxAdditionalCredits: number;
  preferredProjectTypes: ProjectType[];
  avoidWeekends: boolean;
}

const interestIcons: Record<InterestDirection, React.ReactNode> = {
  finance: <DollarSign size={18} />,
  ai: <Brain size={18} />,
  law: <Briefcase size={18} />,
  design: <Palette size={18} />,
  data: <BarChart3 size={18} />,
  entrepreneurship: <Rocket size={18} />,
  academia: <GraduationCap size={18} />,
  industry: <Factory size={18} />,
};

export default function PreferenceForm({
  onGenerate,
  loading,
}: PreferenceFormProps) {
  const [form] = Form.useForm<FormValues>();
  const { studentPreferences, loadStudentPreferences, updateStudentPreferences } =
    useStore();

  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadStudentPreferences();
  }, [loadStudentPreferences]);

  useEffect(() => {
    if (studentPreferences) {
      form.setFieldsValue({
        interests: studentPreferences.interests || [],
        maxAdditionalCredits: studentPreferences.maxAdditionalCredits || 60,
        preferredProjectTypes: studentPreferences.preferredProjectTypes || [
          "double_degree",
          "minor",
          "micro_major",
        ],
        avoidWeekends: studentPreferences.avoidWeekends || false,
      });
    }
  }, [studentPreferences, form]);

  const handleValuesChange = () => {
    setHasChanges(true);
  };

  const handleSave = async (values: FormValues) => {
    const success = await updateStudentPreferences(values);
    if (success) {
      message.success("偏好已保存");
      setHasChanges(false);
    }
  };

  const handleGenerate = async (values: FormValues) => {
    if (values.interests.length === 0) {
      message.warning("请至少选择一个兴趣方向");
      return;
    }

    await updateStudentPreferences(values);
    onGenerate(values);
    setHasChanges(false);
  };

  const handleReset = () => {
    form.resetFields();
    setHasChanges(false);
  };

  const interestOptions = (Object.keys(INTEREST_DIRECTION_NAMES) as InterestDirection[]).map(
    (interest) => ({
      label: (
        <span className="flex items-center gap-2">
          {interestIcons[interest]}
          {INTEREST_DIRECTION_NAMES[interest]}
        </span>
      ),
      value: interest,
    }),
  );

  const projectTypeOptions = (Object.keys(PROJECT_TYPE_NAMES) as ProjectType[]).map(
    (type) => ({
      label: PROJECT_TYPE_NAMES[type],
      value: type,
    }),
  );

  return (
    <Card
      className="glass-card border-0"
      title={
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary-500" size={20} />
          <span className="font-display font-semibold">智能推荐设置</span>
        </div>
      }
      extra={
        hasChanges && (
          <Tag color="orange" className="m-0">
            有未保存的更改
          </Tag>
        )
      }
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleGenerate}
        onValuesChange={handleValuesChange}
        initialValues={{
          maxAdditionalCredits: 60,
          preferredProjectTypes: ["double_degree", "minor", "micro_major"],
          avoidWeekends: false,
        }}
      >
        <Form.Item
          name="interests"
          label={
            <span className="font-medium text-gray-700">
              兴趣方向 <span className="text-red-500">*</span>
            </span>
          }
          rules={[{ required: true, message: "请选择兴趣方向" }]}
        >
          <Checkbox.Group className="w-full">
            <Row gutter={[8, 8]}>
              {interestOptions.map((option) => (
                <Col xs={12} sm={8} md={6} key={option.value}>
                  <Checkbox value={option.value} className="w-full">
                    <div className="py-1">{option.label}</div>
                  </Checkbox>
                </Col>
              ))}
            </Row>
          </Checkbox.Group>
        </Form.Item>

        <Form.Item
          name="maxAdditionalCredits"
          label={
            <span className="font-medium text-gray-700">
              可承受的额外学分数
            </span>
          }
        >
          <div className="flex items-center gap-4">
            <Slider
              min={10}
              max={100}
              step={5}
              className="flex-1"
              marks={{
                20: "20",
                40: "40",
                60: "60",
                80: "80",
                100: "100",
              }}
            />
            <Form.Item name="maxAdditionalCredits" noStyle>
              <InputNumber
                min={10}
                max={100}
                step={5}
                style={{ width: 80 }}
                addonAfter="学分"
              />
            </Form.Item>
          </div>
        </Form.Item>

        <Form.Item
          name="preferredProjectTypes"
          label={
            <span className="font-medium text-gray-700">偏好的项目类型</span>
          }
        >
          <Checkbox.Group options={projectTypeOptions} />
        </Form.Item>

        <Form.Item
          name="avoidWeekends"
          label={
            <span className="font-medium text-gray-700">避开周末课程</span>
          }
          valuePropName="checked"
        >
          <Switch />
        </Form.Item>

        <Form.Item className="mb-0">
          <Space className="w-full" style={{ justifyContent: "flex-end" }}>
            <Button
              icon={<RotateCcw size={16} />}
              onClick={handleReset}
              disabled={loading}
            >
              重置
            </Button>
            <Button
              icon={<Save size={16} />}
              onClick={form.submit}
              disabled={loading || !hasChanges}
            >
              保存偏好
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              icon={<Sparkles size={16} />}
              loading={loading}
              className="bg-gradient-to-r from-primary-600 to-primary-700 border-none"
            >
              生成推荐方案
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
}
