import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import { AllocationPlanStatus } from '@/consts/allocation';
import { UserProjectStatus } from '@/consts/project';
import { ProjectRoles } from '@/consts/roles';
import { checkPlan, deleteAllocationPlan, deleteVersion, getMemberAllocationPlans, updateVersionStatus } from '@/services/lotus/allocation-plans';
import { addMemberProject, changeUserProjectStatus } from '@/services/lotus/project';
import { formItemRule } from '@/utils/rules';
import { PageContainer } from '@ant-design/pro-components';
import ProForm, { ProFormSelect } from '@ant-design/pro-form';
import { Button, Form, Modal, Row, Table, message } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'umi';
import { Params, UserSelectItem } from '..';
import ModalEffortOfMember from './EffortOfMember';
import { configColumns } from './MemberTableColumns';
import CreateUpdateAllocationPlan from './VersionManagerTab/CreateUpdateAllocationPlan';
import { getColor } from './helper';
import Styles from './style.less';
import TablePlan from './PlanTab/TablePlan';
import SubmitVersionModal from './SubmitVersionModal';

type MemberTabProps = {
  users: UserSelectItem[];
  isPM: boolean;
  refreshPage: () => void;
  isRefresh: boolean;
  projectData: API.Project
};

interface AddMemberItem {
  userId?: string;
  effort?: number;
  status?: string;
}
const MemberTab = ({ users, isPM, refreshPage, isRefresh, projectData }: MemberTabProps) => {
  const intl = useIntl();
  const projectId = useParams<Params>().id;
  const [addMemberModalVisible, setAddMemberModalVisible] = useState(false);
  const [formAddMember] = Form.useForm();

  const [members, setMembers] = useState<API.UserProjectItem[]>([]);
  const [filter, setFilter] = useState<string>();
  const [loading, setLoading] = useState<boolean>(true);
  const [showEffortOfMember, setShowEffortOfMember] = useState(false);
  const [selectedUser, setSelectedUser] = useState<API.UserProjectItem>()
  const [createUpdateAllocationModalVisible, setCreateUpdateAllocationModalVisible] = useState(false);
  const [selectedAllocation, setSelectedAllocation] = useState<API.AllocationListItem>();
  const [versionData, setVersionData] = useState<API.VersionItem>();
  const [dataPlan, setDataPlan] = useState([]);
  const [modalPlanVisible, setModalPlanVisible] = useState(false);
  const [modalSubmitVisible, setModalSubmitVisible] = useState(false);

  useEffect(() => {
    getMemberAllocationPlans(projectId, '').then((data) => {
      setMembers(data?.allocations || []);
      setVersionData({ ...data, allocations: [] })
    })
      .finally(() => setLoading(false));

    checkPlan(projectId).then(data => setDataPlan(data));
  }, [isRefresh]);

  const handleAddMember = (data: API.AddMemberForm) => {
    const newMember = data.usersProjects.map(usersProject => ({ userId: usersProject.value, effort: 0, status: UserProjectStatus.ACTIVE }))
    const currentMember = members?.reduce((arr, member) => {
      if (member.roleInProject && member.roleInProject != ProjectRoles.PM) arr.push({ userId: member.userId, effort: 0, status: member?.status })
      return arr
    }, [] as AddMemberItem[])

    const PM = members?.find(member => member.roleInProject == ProjectRoles.PM);
    const listMember = [...currentMember, ...newMember]
    const checkDuplicateMembers = (id: string) => {
      const existMember = newMember?.find((member) => member.userId == id);
      return !!!existMember?.userId;
    };

    if (members && PM && PM.userId && checkDuplicateMembers(PM.userId)) {
      const hide = message.loading(
        intl.formatMessage({
          id: 'component.message.creating',
          defaultMessage: 'Đang tạo....',
        }),
      );
      addMemberProject({ usersProjects: listMember }, projectId)
        .then(() => {
          hide();
          message.success(
            intl.formatMessage({
              id: 'component.message.addedSuccessfully',
              defaultMessage: 'Thêm mới thành công!',
            }),
          );
          formAddMember.resetFields();
          setAddMemberModalVisible(false);
          refreshPage();
        })
        .catch(() => {
          hide();
          message.error(
            intl.formatMessage({
              id: 'component.message.addedError',
              defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!',
            }),
          );
        });
    } else {
      message.error(
        intl.formatMessage({
          id: 'pages.project.createUpdateForm.addMemberToProject.errorDuplicate',
          defaultMessage: 'Người này đã có trong dự án!',
        }),
      );
    }
  };

  const listMemberSelectItem = useMemo(() => {
    return members.map(member => ({ label: member?.username, value: member?.username }))
  }, [members])

  const selectMembers = useMemo(() => {
    return members.filter(member => member?.username?.includes(filter || ""));
  }, [filter, members])

  const openConfirmDelete = (id: string) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!',
      }),
      onOk() {
        handleRemoveMember(id);
      },
      onCancel() { },
    });
  };

  const handleRemoveMember = (id: string) => {
    const userProjectsReq = members?.reduce((arr, member) => {
      if (member?.roleInProject != ProjectRoles.PM && member.id != id) arr.push({ userId: member.userId, effort: 0, status: member?.status })
      return arr
    }, [] as AddMemberItem[])
    const payload = { usersProjects: [...userProjectsReq] };
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa....',
      }),
    );
    addMemberProject(payload as API.AddMemberProject, projectId)
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.deleted',
            defaultMessage: 'xóa thành công!',
          }),
        );
        refreshPage();
      })
      .catch(() => {
        hide();
        message.error(
          intl.formatMessage({
            id: 'component.message.deletedErro',
            defaultMessage: 'Xóa thất bại, vui lòng thử lại!',
          }),
        );
      });
  };
  const openConfirmDeleteAllocation = (id: string) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!',
      }),
      onOk() {
        handleDeleteAllocation(id);
      },
      onCancel() { },
    });
  };
  const handleDeleteAllocation = (id: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa....',
      }),
    );
    deleteAllocationPlan(id)
      .then(() => {
        refreshPage();
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.deleted',
            defaultMessage: 'xóa thành công!',
          }),
        );
      })
      .catch(e => {
        hide();
        message.error(intl.formatMessage({ id: 'error.' + e?.data?.msg, defaultMessage: 'Some error in process,please try again!', }),);
      });
  };

  const handleCheckEffort = (user: API.UserProjectItem) => {
    setSelectedUser({ ...user });
    setShowEffortOfMember(true);
  }

  const handleCreateAllocation = (user: API.UserProjectItem) => {
    setSelectedUser({ ...user });
    setSelectedAllocation(undefined);
    setCreateUpdateAllocationModalVisible(true)
  }

  const handleUpdateAllocation = (user: API.UserProjectItem, allocation: API.AllocationListItem) => {
    setSelectedUser({ ...user });
    setSelectedAllocation({ ...allocation });
    setCreateUpdateAllocationModalVisible(true)
  }

  const openConfirmChangeStatus = (id: string, status: string) => {
    const title = status === UserProjectStatus.ACTIVE ?
      intl.formatMessage({ id: 'pages.project.detail.tab.member.enableConfirm', defaultMessage: '', }) :
      intl.formatMessage({ id: 'pages.project.detail.tab.member.disableConfirm', defaultMessage: '', })
    Modal.confirm({
      title: title,
      onOk() {
        changeUserProjectStatus(id, status)
          .then(() => { message.success(intl.formatMessage({ id: 'pages.common.success' })) })
          .then(() => { refreshPage() })
          .catch(() => message.error(intl.formatMessage({ id: 'pages.common.error' })))
      },
      onCancel() { },
    });
  };

  const openConfirmDiscardChanges = () => {
    Modal.confirm({
      title: "Bạn có muốn hủy toàn bộ những thay đổi về allocation",
      onOk() {
        deleteVersion(versionData?.id || "")
          .then(() => { refreshPage() })
          .then(() => message.success(intl?.formatMessage({ id: "pages.common.success", defaultMessage: "" })))
          .catch((error) => message.error(error?.data?.msg))

      },
      onCancel() { }
    })
  }
  const columns = configColumns({
    isCreateUpdateMember: isPM,
    openConfirmDelete,
    handleCheckEffort,
    handleCreateAllocation,
    handleUpdateAllocation,
    openConfirmDeleteAllocation,
    openConfirmDisable: openConfirmChangeStatus
  })


  return (
    <PageContainer>
      <Row style={{ marginBottom: 5, justifyContent: 'space-between' }}>
        <div>
          <div>
            <FormattedMessage id={"pages.project.detail.tab.version.status"} defaultMessage="" />
            <span style={{ color: getColor(versionData?.status || ''), fontWeight: 600, fontSize: 18, letterSpacing: 1, marginLeft: 5 }}>{versionData?.status}</span>
            <span style={{fontStyle:"italic", fontSize:14}}>{versionData?.status === AllocationPlanStatus.REJECT ? `( ${versionData?.reason} )` : ""}</span>
          </div>
          {versionData?.status !== AllocationPlanStatus.ACTIVE && versionData?.version != 1 && isPM &&<div style={{ marginBottom: 5 }}><a style={{ textDecoration: 'underline' }} onClick={() => openConfirmDiscardChanges()}>
            <FormattedMessage id={"pages.project.detail.tab.version.discard"} defaultMessage='Discard changes' />
          </a></div>}
          <ProFormSelect.SearchSelect
            label={"Tìm kiếm"}
            width={300}
            debounceTime={500}
            mode="single"
            placeholder={"username"}
            options={listMemberSelectItem}
            formItemProps={{
              style: { marginBottom: 0 }
            }}
            fieldProps={{
              onClear: () => {
                setFilter(undefined);
              },
              onChange: (value: any) => {
                setFilter(value?.value);
              },
            }}
          />
        </div>
        <div>
          {isPM && (
            <div style={{ height: '100%' }}>
              <Button
                style={{ height: '100%' }}
                onClick={() => setAddMemberModalVisible(true)}
                type="dashed"
              >
                <FormattedMessage
                  id={'pages.project.createUpdateForm.addMemberToProject'}
                  defaultMessage="Thêm thành viên vào dự án"
                />
              </Button>
              <Button
                style={{ height: '100%', marginLeft: 10, background: '#ffff' }}
                onClick={() => setModalPlanVisible(true)}
                type="ghost"
              >View plan</Button>
              <Button
                disabled={versionData?.status !== AllocationPlanStatus.DRAFT}
                style={{ height: '100%', marginLeft: 10 }}
                onClick={() => setModalSubmitVisible(true)}
                type="primary"
              >Submit</Button>
            </div>
          )}
        </div>
      </Row>
      <Table
        dataSource={selectMembers}
        loading={loading} pagination={false}
        columns={columns} bordered
        rowKey={(_, index) => index || 0}
        rowClassName={(record) => record?.status === UserProjectStatus.INACTIVE && Styles.rowDisable}
      />
      <Modal
        title={<FormattedMessage id={'pages.project.createUpdateForm.addMemberToProject'} defaultMessage="Thêm thành viên vào dự án" />}
        visible={addMemberModalVisible}
        forceRender={true}
        closable={false}
        width="600px"
        onCancel={() => {
          formAddMember.resetFields();
          setAddMemberModalVisible(false);
        }}
        centered
        okText={intl.formatMessage({ id: 'pages.searchTable.updateForm.submit', defaultMessage: '', })}
        onOk={() => {
          formAddMember.submit();
        }}
      >
        <ProForm
          name="projectForm"
          layout="horizontal"
          submitter={false}
          autoFocusFirstInput
          form={formAddMember}
          onFinish={async (v: Record<string, any>) => {
            handleAddMember(v as API.AddMemberForm);
          }}
        >
          <ProFormSelect.SearchSelect
            mode="multiple"
            name="usersProjects"
            colon={false}
            labelAlign="left"
            label={<span style={{ minWidth: 80 }}>Account</span>}
            debounceTime={500}
            options={users}
            rules={[formItemRule.require(intl)]}

          />
        </ProForm>
      </Modal>
      <ModalEffortOfMember
        modalVisible={showEffortOfMember}
        onCancel={() => {
          setShowEffortOfMember(false);
        }}
        user={{ userId: selectedUser?.userId || '', username: selectedUser?.username || '' }}
      />
      <CreateUpdateAllocationPlan
        modalVisible={createUpdateAllocationModalVisible}
        userProject={selectedUser}
        allocation={selectedAllocation}
        setModalVisible={setCreateUpdateAllocationModalVisible}
        handleRefreshPage={refreshPage}
        versionId={versionData?.id || ''}
      />
      <Modal title="Plan" destroyOnClose visible={modalPlanVisible} width={"90%"} onCancel={() => setModalPlanVisible(false)} onOk={() => setModalPlanVisible(false)}>
        <TablePlan projectData={projectData} dataSource={dataPlan} />
      </Modal>
      <SubmitVersionModal setModalVisible={setModalSubmitVisible} isVisible={modalSubmitVisible} refreshPage={refreshPage} versionData={versionData} />
    </PageContainer>
  );
};
export default MemberTab;
