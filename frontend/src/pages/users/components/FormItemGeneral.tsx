import { UserStandards, UserGender } from "@/consts/user";
import { formItemRule } from "@/utils/rules";
import { ProFormCheckbox, ProFormDatePicker, ProFormSelect, ProFormText, ProFormTimePicker } from "@ant-design/pro-form";
import { Col, FormInstance, Row } from "antd";
import { Rule } from "antd/es/form";
import { useCallback, useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "umi";
import styles from '../index.styles.less';
import moment, { Moment } from "moment";
import { ParentRoles } from "@/consts/roles";
import { listRank } from "@/services/lotus/rank";
import { getTeams } from "@/services/lotus/team";

// HuyDV format tabSize from code's VietVk
interface Item {
  label: string;
  value: number;
}
interface Props {
  roles: Item[],
  fetchLevel: () => any,
  values: Partial<API.UserListItem> | undefined,
  handleChangeCompany: (value: string) => void,
  form: FormInstance<any>,
  companies: API.Company[],
  departmentOptions: API.Department[],
  setDepartmentSelected: React.Dispatch<React.SetStateAction<string | undefined>>,
  deptSelected?: string;
  teamByDept: any[];
  fetchUsers: () => any;
  teams: API.TeamItem[]
}
const FormItemGeneral = ({
  roles, fetchLevel,
  values,
  handleChangeCompany,
  form, companies,
  departmentOptions,
  setDepartmentSelected,
  deptSelected,
  teamByDept,
  fetchUsers,
  teams
}: Props) => {
  const intl = useIntl()
  const [ctv, setCtv] = useState<boolean>(true);

  const handleStartDateChange = (value: Moment | null) => {
    if (value !== null)
      form.setFieldsValue({ startWorkDay: moment(value).add(60, "days") })
  };

	const [level, setLevel] = useState<string>('');
	const [department, setDepartment] = useState<string>('');
	const [team, setTeam] = useState<string>('');
	const [position, setPosition] = useState<string | null>(null);
  const [userStandards, setUserStandards] = useState(UserStandards)

	const handleSetDisc = (arrPer: any) => {
		let arrParents: string[] = [];
		let per = '';
		let res = arrPer.map((v: string) => {
			if (v === 'all') return per = intl.formatMessage({ id: 'role.permissions.ALL', defaultMessage: 'Quản trị hệ thống' })
			else if (getParentRole(v) !== '' && arrParents.indexOf(getParentRole(v)) === -1)
				arrParents.push(getParentRole(v))
		})
		if (arrParents?.length > 0){
			res =	arrParents.map((v: string)=> {
				per = intl.formatMessage({id: `role.permissions.${v}`, defaultMessage: ''})
				return per
			})
		}
		return res.join('\n')
	}

  const getParentRole = (per: string) => {
    for (let key in ParentRoles) {
      if (ParentRoles[key][`${per}`]) return key
    }
    return ''
  }

  const handleChangeSuggest = useCallback(() => {

    const team = form?.getFieldValue('team')?.value || form?.getFieldValue('team');
    const level = form?.getFieldValue('level')?.value || form?.getFieldValue('level');
    const departmentId = form?.getFieldValue('departmentId')?.value || form?.getFieldValue('departmentId');

    if (team && level && departmentId) {
      const p = teams?.find((t) => t?.departmentId == departmentId && t?.name == team)
      form?.setFieldsValue({ position: level + ' ' + p?.title });
    }

  }, [teams])

  useEffect(()=>{
    listRank().then((data)=>{
      if(data.data) {
        const ranks = data.data.map((rank) => {
          return {
            label: rank.name || "",
            value: rank.code || ""
          }
        });
        setUserStandards(ranks);
      }
    });
  },[])

  return (
    <Row gutter={{ sm: 20 }}>
      <Col span={12}>
        <ProFormSelect
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.roleLabel',
            defaultMessage: 'Quyền',
          })}
          fieldProps={{
            optionItemRender(item) {
              return <div title={handleSetDisc(item?.disc)}> {item?.label}</div>
            },
          }}
          options={roles}
          name="roleId"
          rules={[formItemRule.require(intl, <FormattedMessage id="pages.searchTable.updateForm.user.requiredRole" defaultMessage="Bạn cần chọn quyền" />),]}
        />
      </Col>
      <Col span={12}>
        <ProFormSelect.SearchSelect
          mode="single"
          name="level"
          allowClear={false}
          label={intl.formatMessage({ id: 'pages.searchTable.updateForm.user.levelLabel', defaultMessage: 'Cấp bậc', })}
          fieldProps={{
            onChange: (value: any) => {
              (value.key === 'CTV') ? setCtv(false) : setCtv(true)
              handleChangeSuggest();
            }
          }}
          options={fetchLevel()}
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={12}>
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.usernameLabel',
            defaultMessage: 'Username',
          })}
          rules={[formItemRule.require(intl, <FormattedMessage id="pages.searchTable.updateForm.user.requiredUsername" defaultMessage="Bạn cần nhập vào tên đăng nhập" />),]}
          disabled={!!values?.id}
          name="username"
        />
      </Col>
      <Col span={12}>
        <ProFormText
          label="Email"
          rules={[
            formItemRule.require(intl, <FormattedMessage id="pages.searchTable.updateForm.user.requiredEmail" defaultMessage="Bạn cần nhập vào email" />),
            formItemRule.email(intl) as Rule
          ]}
          name="email"
        />
      </Col>
      <Col span={8}>
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.fullNameLabel',
            defaultMessage: 'Họ và tên',
          })}
          name="fullname"
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={8}>
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.phoneLabel',
            defaultMessage: 'SĐT',
          })}
          name="phone"
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={8}>
        <ProFormSelect
          style={{ width: '100%' }}
          width={'xs'}
          mode="single"
          name="gender"
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.gender',
            defaultMessage: 'Giới tính',
          })}
          request={async () => {
            return [
              { label: 'Male', value: UserGender.Male },
              { label: 'Female', value: UserGender.Female },
              { label: 'Unknown', value: UserGender.Unknown },
            ];
          }}
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={8}>
        <ProFormSelect
          label={intl.formatMessage({ id: 'pages.searchTable.updateForm.user.company', defaultMessage: 'Công ty', })}
          name='companyId'
          initialValue={values?.department?.companyId}
          fieldProps={{
            onChange: (value, option) => {
              handleChangeCompany(value);
              form.setFieldsValue({ departmentId: '' })
            }
          }}
          options={companies.map(company => ({ label: company.name, value: company.id }))}
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={8}>
        <ProFormSelect.SearchSelect
          mode="single"
          name="departmentId"
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.onusLabel',
            defaultMessage: 'Phòng ban',
          })}
          options={departmentOptions.map(department => ({ label: department.name, value: department.id }))}
          fieldProps={{
            onClear: () => {
              setDepartmentSelected(undefined);
            },
            onChange: (e: any) => {
              e?.value && setDepartmentSelected(e?.value);
            },
          }}
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={8}>
        <div style={{ display: deptSelected || values ? 'block' : 'none' }} className={styles.transition}>
          <ProFormSelect.SearchSelect
            mode="single"
            name="team"
            label={intl.formatMessage({
              id: 'pages.searchTable.updateForm.user.teamLabel',
              defaultMessage: 'Bộ phận',
            })}
            options={teamByDept}
            fieldProps={{
              onChange: (e: any) => {
                handleChangeSuggest();
              },
            }}
            rules={[formItemRule.require(intl),]}
          />
        </div>
      </Col>
      <Col span={8}>
        <ProFormText
          label={intl.formatMessage({ id: 'pages.searchTable.updateForm.user.positionLabel', defaultMessage: 'Chức danh', })}
          name='position'
        />
      </Col>

      <Col span={8}>
        <ProFormSelect.SearchSelect
          mode="single"
          placeholder={intl.formatMessage({
            id: 'pages.request.createForm.selectRequestTypeLabel',
            defaultMessage: 'Vui lòng chọn',
          })}
          options={userStandards}
          name="standard"
          label={intl.formatMessage({
            id: "pages.searchTable.updateForm.user.standard",
            defaultMessage: "Trình độ"
          })}
        /></Col>
      <Col span={8}>
        <ProFormSelect.SearchSelect
          mode="single"
          allowClear={false}
          placeholder={intl.formatMessage({
            id: 'pages.request.createForm.selectRequestTypeLabel',
            defaultMessage: 'Vui lòng chọn',
          })}
          options={fetchUsers()}
          name="manager"
          label={intl.formatMessage({
            id: "pages.searchTable.updateForm.user.manager",
            defaultMessage: "Người quản lý"
          })}
          rules={[formItemRule.require(intl),]}
        />
      </Col>
      <Col span={8}>
        <ProFormDatePicker
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.entryDateLabel',
            defaultMessage: 'Ngày thử việc',
          })}
          fieldProps={{
            style: { width: '100%' },
            onChange: (e: any) => handleStartDateChange(e),
          }}
          name="entryDate"
          style={{ width: '100%' }}
          rules={[
            {
              required: ctv,
              message: (
                <FormattedMessage
                  id="pages.searchTable.updateForm.requiredSelect"
                  defaultMessage="Bạn cần chọn trường này"
                />
              ),
            },
          ]}
        />
      </Col>
      <Col span={8}>
        <ProFormDatePicker
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.startDayLabel',
            defaultMessage: 'Ngày chính thức',
          })}
          fieldProps={{
            style: { width: '100%' },
            onChange: (e: any) => {
              form.setFieldsValue({ startWorkDay: e });
            }
          }}
          name="startWorkDay"
          rules={[
            {
              required: ctv,
              message: (
                <FormattedMessage
                  id="pages.searchTable.updateForm.requiredSelect"
                  defaultMessage="Bạn cần chọn trường này"
                />
              ),
            },
          ]}
        />
      </Col>
      <Col span={8}>
        {
          !values || !values?.isActive && <ProFormDatePicker
            fieldProps={{ width: '100%' }}
            label={intl.formatMessage({
              id: 'pages.searchTable.updateForm.user.banAtLabel',
              defaultMessage: 'Ngày nghỉ việc',
            })}
            name="banAt"
          />
        }
      </Col>
      <Col span={8}>
        <ProFormCheckbox
          name="flexibleTime"
          initialValue={false}
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.flexibleTime',
            defaultMessage: 'Giờ làm việc linh hoạt',
          })}
        />
      </Col>
    </Row>
  )
}

export default FormItemGeneral
