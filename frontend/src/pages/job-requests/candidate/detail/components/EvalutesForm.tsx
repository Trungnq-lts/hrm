import { FormValueType } from '@/pages/cv/components/CreateUpdateCV';
import { getCVById, detailCV, getEvaluateTypes, getRoundResultsByInterviewId, addRoundResult } from '@/services/lotus/cv';
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { Col, Form, message, Row } from 'antd';
import e from 'express';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl, useModel, useParams } from 'umi';
import { Params } from '..';
import styles from './index.styles.less';
import type { ResponseError } from 'umi-request';


type EvaluatesFormProps = {
  id?: string;
  cvId: string;
  data?: API.CvListItem;
  candidateId: string
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible?: boolean;
  values?: Partial<API.Department> | undefined;
} & Partial<API.CvListItem>

const EvaluatesForm = ({ data, cvId, onSubmit, candidateId }: EvaluatesFormProps) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');
  const [cv, setCV] = useState<API.CvListItem>({} as API.CvListItem);
  const [evaluateTypes, setEvaluateTypes] = useState<API.Evaluate[]>([]);
  const [interview, setInterview] = useState<API.Interview>();

  useEffect(() => {
    if (data?.id) {
      form.setFieldsValue(data);
    } else {
      form.resetFields();
    }
  }, [data])

  useEffect(() => {
    getEvaluateTypes().then(response => {
      setEvaluateTypes(response.data);
    })
  }, []);
  useEffect(() => {
    getCVById(cvId!).then(response => {
      setCV(response);
      const { interviews } = response;
      if (interviews) {
        const lastestDate = Math.max(...interviews.map((interview: API.Interview) => new Date(interview.createdAt)))
        const interview = interviews.find((interview: API.Interview) => new Date(interview.createdAt).getTime() === lastestDate);
        setInterview(interview);
      }
    });
  }, [cvId]);
  const handleFormSubmit = async (values: Record<string, any>) => {
    const evaluates = evaluateTypes.map((type) => {
      return {
        evaluateTypeId: type.id,
        score: Number(values[`${type.name}`])
      }
    })

    const postData: API.CvCreateRoundResult = {
      status: values?.status,
      description: values?.note,
      interview: interview?.id,
      cv: cv?.id,
      evaluates: evaluates,
      candidateId: candidateId
    }

    
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      hide();
      await addRoundResult(postData);
      message.success(
        intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' })
      );
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  }
  return (
    <ProForm
      name='evaluatesForm'
      autoFocusFirstInput
      labelCol={{ span: 6 }}
      wrapperCol={{ span: 18 }}
      layout="horizontal"
      form={form}
      onFinish={async (v: Record<string, any>) => {
        handleFormSubmit(v)
      }}>
      <div style={{ display: 'inline', width: '100%' }}>
        <Row gutter={{ sm: 40 }}>
          <Col span={24} >
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.cv.detail.name',
                defaultMessage: 'Tên ứng viên'
              })}
              name='name'
              initialValue={cv?.name}
              disabled
            />
            <ProFormSelect
              mode="single"
              label={intl.formatMessage({
                id: 'pages.cv.detail.status',
                defaultMessage: 'Trạng thái'
              })}
              name="status"
              options={[
                { label: 'PASS', value: 'PASS' },
                { label: 'KEEP CONTACT', value: 'KEEP CONTACT' },
                { label: 'FAIL', value: 'FAIL' },
              ]}
            />
            <ProFormTextArea
              fieldProps={{}}
              wrapperCol={{ span: 24 }}
              style={{ width: '100%' }}
              label={intl.formatMessage({
                id: 'pages.cv.detail.comment',
                defaultMessage: 'Nhận xét',
              })}
              placeholder={intl.formatMessage({
                id: 'pages.cv.detail.comment',
                defaultMessage: 'Nhận xét',
              })}
              name='note'
            />
            {(evaluateTypes || []).map((evaluate: API.Evaluate) => {
              return (
                <div className={interview?.id ? "" : styles.disabledEvaluate}>
                  <ProFormText
                    label={evaluate?.name}
                    name={evaluate?.name}
                  />
                </div>
              );
            })}
          </Col>
        </Row>
      </div>
    </ProForm>
  )
}

export default EvaluatesForm;