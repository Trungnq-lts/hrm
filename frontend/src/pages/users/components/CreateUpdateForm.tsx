import { UserMaritalStatus } from '@/consts/user';
import { getCompany } from '@/services/lotus/company';
import { listDepartment } from '@/services/lotus/departments';
import { fetchLevels, userIdAndName } from '@/services/lotus/user';
import ProForm from '@ant-design/pro-form';
import { Form, Modal, Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'umi';
import styles from '../index.styles.less';
import FormItemGeneral from './FormItemGeneral';
import FormItemPersonal from './FormItemPersonal';
import { getTeams } from '@/services/lotus/team';

export type FormValueType = {
  roleId: number;
} & Partial<API.UserListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values: Partial<API.UserListItem> | undefined;
  roles: { label: string, value: number }[];
};


const CreateUpdateForm: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  roles,
}) => {
  const intl = useIntl();
  const [department, setDepartment] = useState<API.DepartmentList>();
  const [deptSelected, setDepartmentSelected] = useState<string | undefined>(undefined);
  const [levels, setLevels] = useState({});
  const [teams, setTeams] = useState<any>([]);
  const [teamByDept, setTeamByDept] = useState([]);
  const [users, setUsers] = useState<API.UserIdAndName[]>();
  const [companies, setCompanies] = useState<API.Company[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<API.Department[]>([])
  const [familyVisible, setFamilyVisible] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState('1')
  useEffect(() => {
    async function fetchData() {
      const [levels, users, departments, companies, listTeam] = await Promise.all([fetchLevels(), userIdAndName(),
      listDepartment(), getCompany(), getTeams()])
      setDepartment(departments);
      setLevels(levels);
      setUsers(users);
      setCompanies(companies?.data || [])
      setTeams(listTeam?.data || []);
    }
    fetchData();
  }, []);

  const fetchLevel = () => {
    let rs: any = [];
    const data = Object.values(levels);
    data && data.map(r => {
      rs.push({ label: r || '', value: r || '' });
    });
    return rs;
  };

  const fetchUsers = () => {
    const rs: any = [];
    const dataUsers: any = users;
    if (dataUsers && dataUsers.length > 0) {
      for (const user of dataUsers) {
        if (user !== null) {
          rs.push({ label: user?.username || '', value: user?.username });
        }
      }
    }
    return rs;
  };

  useEffect(() => {
    if (deptSelected !== undefined) {
      let rs: any = [];
      teams?.filter((team: API.TeamItem) => team?.departmentId === deptSelected)
        .map((v: API.TeamItem) => {
          rs.push({ label: v?.name || '', value: v?.name || '', position: v?.title });
        });
      setTeamByDept(rs);
    }
  }, [deptSelected]);

  const okText = values?.id
    ? {
      id: 'pages.searchTable.updateForm.update',
      defaultMessage: 'Cập nhật',
    }
    : {
      id: 'pages.searchTable.updateForm.create',
      defaultMessage: 'Tạo mới',
    };
  const titleText = values?.id
    ? intl.formatMessage(
      {
        id: 'pages.searchTable.createForm.updateUser',
        defaultMessage: 'Cập nhật thành viên',
      },
      {
        name: values.username,
      },
    )
    : intl.formatMessage({
      id: 'pages.searchTable.createForm.newUser',
      defaultMessage: 'Tạo thành viên',
    });


  const [form] = Form.useForm();

  useEffect(() => {
    setDepartmentSelected(values?.departmentId)
  }, [values]);

  useEffect(() => {
    if (values?.id) {
      const userInformation = values?.userInformation ? JSON.parse(values?.userInformation) : {};
      const startWorkingHour = values?.userWorkingHour?.startWorkingHour;
      const endWorkingHour = values?.userWorkingHour?.endWorkingHour;
      form.setFieldsValue({ ...values, ...userInformation, startWorkingHour, endWorkingHour, companyId: values?.department?.companyId || '' });
      handleChangeCompany(values?.department?.companyId || '')
      setFamilyVisible(userInformation?.maritalStatus === UserMaritalStatus.MARRIED)
    } else {
      form.resetFields();
    }
    setActiveTab('1')
  }, [form, values]);

  const handleChangeCompany = (companyId: string) => {
    setDepartmentOptions(department?.data?.filter(department => department.companyId === companyId) || []);
  }

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        form.resetFields();
        setActiveTab('1')
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}
      bodyStyle={{ padding: 10 }}
    >
      <ProForm
        form={form}
        layout="vertical"
        name="roleForm"
        scrollToFirstError={true}
        submitter={false}

        onFinish={async (v: Record<string, any>) => {
          if (v.birthday && v.birthday.format && typeof v.birthday.format === 'function') {
            v.birthday = v.birthday.format('YYYY-MM-DD');
          }
          if (
            v.startWorkDay &&
            v.startWorkDay.format &&
            typeof v.startWorkDay.format === 'function'
          ) {
            v.startWorkDay = v.startWorkDay.format('YYYY-MM-DD');
          }
          onSubmit(v as FormValueType, () => {
            form.resetFields();
            setActiveTab('1')
          });
          onCancel()
        }}
      >
        <Tabs activeKey={activeTab} onChange={(key) => setActiveTab(key)}>
          <Tabs.TabPane className={styles.formBody} key={"1"} tab={<FormattedMessage id={"pages.searchTable.updateForm.user.general"} defaultMessage="Thông tin chung" />}>
            <FormItemGeneral
              companies={companies}
              departmentOptions={departmentOptions}
              fetchLevel={fetchLevel}
              fetchUsers={fetchUsers}
              form={form}
              handleChangeCompany={handleChangeCompany}
              roles={roles}
              setDepartmentSelected={setDepartmentSelected}
              teamByDept={teamByDept}
              values={values}
              deptSelected={deptSelected}
              teams={teams}
            />
          </Tabs.TabPane>
          <Tabs.TabPane key={"2"} tab={<FormattedMessage id={"pages.searchTable.updateForm.user.personal"} defaultMessage="Thông tin cá nhân" />}>
            <FormItemPersonal familyVisible={familyVisible} setFamilyVisible={setFamilyVisible} />
          </Tabs.TabPane>
        </Tabs>
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateForm;
