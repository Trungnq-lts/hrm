import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage, useModel } from 'umi';
import ProForm, { ProFormSelect, ProFormList, ProFormRadio } from '@ant-design/pro-form';
import { Modal, Form, message } from 'antd';
import { listUser } from '@/services/lotus/project';
import styles from '../project.less';
import { ProjectRoles, Roles } from '@/consts/roles';
// import { login } from '@/services/lotus/auth';

export type FormValueType = {} & Partial<API.AddMemberProject>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: API.ProjectListItem | undefined;
};

const AddMember: React.FC<UpdateFormProps> = ({ modalVisible, onSubmit, onCancel, values }) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [users, setUsers] = useState<() => Promise<API.UserList>>();
  const { initialState } = useModel('@@initialState');
  let pm: API.UserProjectItem[] = [];
  pm = values?.userProjects?.filter((item) => item.roleInProject === 'PM') || [];
  values?.userProjects?.map((item) => {});

  let pmId: string = '';
  if (pm.length > 0) {
    pmId = pm?.[0].userId || '';
  }
  //get date user login
  const currentUserId = initialState?.currentUser?.id;
  const roleId = initialState?.currentUser?.roleId;

  //get role in project
  const [roleInProject, setRoleInProject] = useState('');
  useEffect(() => {
    if (values) {
      let check = true;
      values?.userProjects?.forEach((element) => {
        if (element.userId == currentUserId && element.roleInProject) {
          setRoleInProject(element.roleInProject.toString());
          check = false;
        }
      });
      if (check) setRoleInProject('');
    }
  }, [values?.userProjects]);

  useEffect(() => {
    setUsers(listUser);
  }, []);

  useEffect(() => {
    if (values?.id) {
      const userProjectSub = values?.userProjects?.filter((item) => !(item.userId === pmId));
      const valueSub: API.ProjectListItem = values;
      valueSub.userProjects = userProjectSub;
      valueSub.id = valueSub.id;

      form.setFieldsValue(valueSub);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  //check pm
  // const [namePm, setNamePm] = useState<string>('Queees');

  // Member hiện tại trong project đã được lọc ra pm
  let valueUsersProjectRoot: any = [];

  useEffect(() => {
    valueUsersProjectRoot = values?.userProjects?.filter((item) => item.roleInProject !== 'PM');
  }, [values]);

  // const pmId = 'qwewdsad';

  // get all members
  const fetchUser = async (keywords: string) => {
    let rs: any = [];
    const value = Promise.resolve(users);

    value.then((data: any) => {
      const res: any = data?.data;
      if (res && res.length > 0) {
        if (keywords) {
          for (const r of res) {
            let isHave = false;
            for (const memberInProject of valueUsersProjectRoot) {
              if (r.id === memberInProject.userId) {
                isHave = true;
              }
            }

            if (!isHave) {
              rs.push({
                label: r?.username || '',
                value: r?.id || 0,
              });
            }
          }
          rs = rs.filter(
            (rs: { label: string }) =>
              rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1,
          );
        } else {
          for (const r of res) {
            let isHave = false;
            for (const memberInProject of valueUsersProjectRoot) {
              if (r.id === memberInProject.userId) {
                isHave = true;
              }
            }
            if (!isHave) {
            }

            rs.push({
              label: r?.username || '',
              value: r?.id || 0,
            });
          }
        }
      }
    });
    return rs;
  };

  const okText = values?.id
    ? {
        id: 'pages.searchTable.updateForm.update',
        defaultMessage: 'Cập nhật',
      }
    : {
        id: 'pages.searchTable.updateForm.create',
        defaultMessage: 'Tạo mới',
      };

  const titleText = intl.formatMessage({
    id: 'pages.project.createUpdateForm.addMemberToProject',
    defaultMessage: 'Cập nhật thành viên vào dự án',
  });

  const nameProject = intl.formatMessage({
    id: 'pages.searchTable.updateForm.project.projectNameLabel',
    defaultMessage: 'Tên dự án',
  });

  // const roleAdminOrManager = roleId === 2 || roleId === 1;

  const checkMembers = (v: Record<string, any>) => {
    let isHaveUserInProject = false;
    let isHavePm = false;
    const userSub = v.userProjects;

    for (let i = 0; i < userSub.length; i++) {
      for (let j = i + 1; j < userSub.length; j++) {
        if (userSub[i].userId.key && userSub[j].userId.key) {
          if (userSub[i].userId.key === userSub[j].userId.key) {
            isHaveUserInProject = true;
            break;
          }
          // if (userSub[i].userId.key === pmId) {
          //   isHavePm = true;
          //   break;
          // }
        } else if (userSub[j].userId.key) {
          if (userSub[i].userId === userSub[j].userId.key) {
            isHaveUserInProject = true;
            break;
          }
          // if (userSub[i].userId === pmId || userSub[j].userId.key === pmId) {
          //   isHavePm = true;
          //   break;
          // }
        } else {
          if (userSub[i].userId === userSub[j].userId) {
            isHaveUserInProject = true;
            break;
          }
          // if (userSub[j].userId === pmId || userSub[i].userId === pmId) {
          //   isHavePm = true;
          //   break;
          // }
        }
      }
      if (isHaveUserInProject) {
        break;
      }
    }
    return isHaveUserInProject || isHavePm;
  };

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="600px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        name="projectForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          if (checkMembers(v)) {
            message.error(
              intl.formatMessage({
                id: 'component.message.addedmemberError',
                defaultMessage: 'Bạn không thể thêm một thành viên hai lần!',
              }),
            );
          }
          // else if (!pmId) {
          //   message.error(
          //     intl.formatMessage({
          //       id: 'component.message.addedmemberErrorPm',
          //       defaultMessage: 'Bạn không phải là project manager của dự án này!',
          //     }),
          //   );
          // }
          else {
            onSubmit(v as FormValueType, () => {
              form.resetFields();
            });
          }
        }}
      >
        <div className={styles.display}>
          <div>
            <h3>
              {nameProject}: {values?.title}
            </h3>
          </div>
        </div>

        <ProFormList
          name={'userProjects'}
          label={<span style={{ fontWeight: 'bolder' }}>Select user</span>}
          initialValue={valueUsersProjectRoot}
          alwaysShowItemLabel
          creatorButtonProps={{
            position: 'bottom',
            disabled: roleId != 4 ? false : roleInProject == '' || roleInProject == 'MEMBER',
            creatorButtonText: (
              <FormattedMessage
                id="pages.searchTable.updateForm.request.ButtonText.addNewUser"
                defaultMessage="Thêm mới"
              />
            ),
          }}
          copyIconProps={
            (
              roleId != Roles.MEMBER
                ? false
                : roleInProject == '' || roleInProject == ProjectRoles.MEMBER
            )
              ? false
              : {
                  tooltipText: 'Copy this line to the end',
                }
          }
          deleteIconProps={
            (
              roleId != Roles.MEMBER
                ? false
                : roleInProject == '' || roleInProject == ProjectRoles.MEMBER
            )
              ? false
              : {
                  tooltipText: 'Delete this line',
                }
          }
        >
          <ProFormSelect.SearchSelect
            disabled={
              roleId != Roles.MEMBER
                ? false
                : roleInProject == '' || roleInProject == ProjectRoles.MEMBER
            }
            width={'lg'}
            mode="single"
            name="userId"
            label={'User'}
            debounceTime={500}
            request={async ({ keyWords = '' }) => {
              return fetchUser(keyWords);
            }}
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.request.createForm.requiredSelectLeader"
                    defaultMessage="Bạn cần chọn trường này"
                  />
                ),
              },
            ]}
          />
        </ProFormList>
        <ProFormRadio.Group
          label="Billable Effort"
          name="billableEffort"
          initialValue="Billable"
          options={['Billable', 'Unbillable']}
        />
      </ProForm>
    </Modal>
  );
};

export default AddMember;
