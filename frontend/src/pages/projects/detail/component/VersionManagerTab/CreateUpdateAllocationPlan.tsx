import ProForm, {
  ProFormCheckbox,
  ProFormDatePicker,
  ProFormSelect,
  ProFormText,
} from '@ant-design/pro-form';
import { Form, Modal, message } from 'antd';
import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import { useEffect } from 'react';
import { RangePickerProps } from 'antd/lib/date-picker';
import moment from 'moment';
import { formItemRule } from '@/utils/rules';
import { handleErrorAllocationOverlap } from '../handleErrorAllocationOverlap';
import { createAllocationPlan, updateAllocationPlan } from '@/services/lotus/allocation-plans';
export type CreateUpdateAllocationProps = {
  modalVisible: boolean;
  allocation?: Partial<API.AllocationListItem>;
  userProject?: API.UserProjectItem;
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
  handleRefreshPage: () => void,
  versionId: string;
  applicableAt?: string;
};

const CreateUpdateAllocationPlan = ({
  modalVisible,
  allocation,
  userProject,
  setModalVisible,
  handleRefreshPage,
  versionId,
  applicableAt
}: CreateUpdateAllocationProps) => {
  const [formAddAllocation] = Form.useForm();
  const intl = useIntl();
  useEffect(() => {
    formAddAllocation.setFieldsValue({
      userId: userProject?.username,
      startAt: allocation?.startAt ? moment(allocation?.startAt) : undefined,
      endAt: allocation?.endAt ? moment(allocation?.endAt) : undefined,
      effort: allocation?.effort ?? 1,
      billable: allocation?.billable ? [''] : null
    });
  }, [allocation, userProject])

  const title = !allocation ? (
    <FormattedMessage
      id={'pages.allocations.createUpdateForm.createAllocation'}
      defaultMessage="Tạo mới phân bổ"
    />
  ) : (
    <FormattedMessage
      id={'pages.allocations.createUpdateForm.updateAllocation'}
      defaultMessage="Cập nhật phân bổ"
    />
  );

  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    if (!applicableAt) {
      return current && moment(current) < moment(userProject?.entryDate);
    }
    let customDate = moment(applicableAt).format("YYYY-MM-DD");
    return current && current < moment(customDate, "YYYY-MM-DD");
  };

  const handleSubmit = async (value: API.AllocationCreateForm) => {
    if (!allocation) {
      handleAddAllocation(value);
      return;
    }
    if (allocation) handleUpdateAllocation(value);
  }

  const handleAddAllocation = (dataForm: API.AllocationCreateForm) => {
    dataForm.projectId = userProject?.projectId;
    dataForm.userId = userProject?.userId;
    dataForm.billable = dataForm?.billable?.length > 0;
    dataForm.versionId = versionId
    if (validateUpdateAllocation(dataForm))
      createAllocationPlan(dataForm)
        .then(() => {
          message.success(
            intl.formatMessage({
              id: 'component.message.addedSuccessfully',
              defaultMessage: 'Thêm mới thành công!',
            }),
          );
        })
        .then(() => handleRefreshPage())
        .then(() => setModalVisible(false))
        .catch((e: any) => {
          handleErrorAllocationOverlap(e, () => { setModalVisible(false); }, true, intl)
        });
  };
  const handleUpdateAllocation = (dataForm: API.AllocationCreateForm) => {
    dataForm.projectId = userProject?.projectId;
    dataForm.userId = userProject?.userId;
    dataForm.billable = dataForm?.billable?.length > 0;
    dataForm.versionId = versionId;
    if (validateUpdateAllocation(dataForm as API.AllocationCreateForm))
      updateAllocationPlan(allocation?.id || "", dataForm)
        .then(() => {
          message.success(
            intl.formatMessage({
              id: 'component.message.updated',
              defaultMessage: 'Cập nhật thành công!',
            }),
          );
        })
        .then(() => handleRefreshPage())
        .then(() => setModalVisible(false))
        .catch((e: any) => {
          handleErrorAllocationOverlap(e, () => { setModalVisible(false); }, false, intl);
        });
  };
  const validateUpdateAllocation = (allocation: API.AllocationCreateForm) => {
    if (moment(allocation.startAt) > moment(allocation.endAt)) {
      message.error(
        intl.formatMessage({
          id: 'pages.project.allocation.validateEndtAt',
          defaultMessage: 'Start date không được lớn hơn end date!',
        }),
      );
      return false;
    }
    return true;
  };
  return (
    <Modal
      visible={modalVisible}
      title={title}
      centered
      forceRender
      onCancel={() => {
        formAddAllocation.resetFields();
        setModalVisible(false)
      }}
      okText={intl.formatMessage({
        id: 'pages.searchTable.updateForm.submit',
        defaultMessage: 'Bạn chắc chắn muốn xóa!',
      })}
      onOk={() => {
        formAddAllocation.submit();
      }}
    >
      <ProForm
        name="addAllocation"
        layout="horizontal"
        submitter={false}
        autoFocusFirstInput
        form={formAddAllocation}
        colon={false}
        labelAlign="left"
        onFinish={handleSubmit}
      >
        <ProFormText
          name="userId"
          label={<span style={{ minWidth: 80 }}>Account</span>}
          disabled
          rules={[formItemRule.require(intl)]}
        />
        <ProFormDatePicker
          width={'lg'}
          name="startAt"
          label={<span style={{ minWidth: 80 }}>Start date</span>}
          fieldProps={{
            disabledDate: disabledDate,
          }}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormDatePicker
          width={'lg'}
          name="endAt"
          label={<span style={{ minWidth: 80 }}>End date</span>}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormSelect
          mode="single"
          name="effort"
          label={
            <span style={{ minWidth: 80 }}>
              {intl.formatMessage({
                id: 'pages.allocations.table.effort',
                defaultMessage: 'Effort',
              })}
            </span>
          }
          debounceTime={500}
          options={[...Array(11).keys()].map((_, index) => ({
            value: (10 - index) / 10,
            label: (10 - index) / 10,
          }))}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormCheckbox.Group
          colon={false}
          name="billable"
          layout="horizontal"
          labelAlign="left"
          label={<span style={{ marginLeft: 10, minWidth: 80 }}>Billable</span>}
          options={['']}
        />
      </ProForm>
    </Modal>
  );
};
export default CreateUpdateAllocationPlan;
