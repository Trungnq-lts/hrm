import { UserMaritalStatus, UserMaritalStatusSelect, UserRelationsSelect } from "@/consts/user";
import { ProFormDatePicker, ProFormList, ProFormSelect, ProFormText } from "@ant-design/pro-form";
import { Card, Col, Form, Row, Tabs } from "antd";
import { FormattedMessage, useIntl } from "umi";
import styles from '../index.styles.less';
import { useState } from "react";

// HuyDV format tabSize from code's VietVk
interface Props {
	setFamilyVisible: React.Dispatch<React.SetStateAction<boolean>>,
	familyVisible: boolean
}
const FormItemPersonal = ({ setFamilyVisible, familyVisible}: Props) => {
	const intl = useIntl()
	const creatorButtonTitle = intl.formatMessage({
		id: 'pages.searchTable.updateForm.user.creatorButtonText',
		defaultMessage: 'Thêm',
	});

	const deleteButtonTitle = intl.formatMessage({
		id: 'pages.searchTable.updateForm.user.deleteButtonText',
		defaultMessage: 'Xóa',
	});

	const [familyStatus, setfamilyStatus] = useState<boolean>(true);
	return (
		<Tabs tabPosition="left" defaultActiveKey="info" >
			<Tabs.TabPane
				className={styles.formBody} key={'info'}
				tab={<FormattedMessage id={"pages.searchTable.updateForm.user.personal"} defaultMessage="Thông tin cá nhân" />}
			>
				<Row gutter={{ sm: 10 }}>
					<Col span={24}>
						<ProFormText
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.currentAddress',
								defaultMessage: 'Địa chỉ hiện tại',
							})}
							name="currentAddress"
						/>
					</Col>
					<Col span={24}>
						<ProFormText
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.addressOfHouseholdBook',
								defaultMessage: 'Địa chỉ sổ hộ khẩu',
							})}
							name="addressOfHouseholdBook"
						/>
					</Col>
					<Col span={24}>
						<ProFormText
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.personalEmail',
								defaultMessage: 'Email cá nhân',
							})}
							name="personalEmail"
						/>
					</Col>
					<Col span={12}>
						<ProFormDatePicker
							fieldProps={{ style: { width: '100%' } }}
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.birthdayLabel',
								defaultMessage: 'Ngày sinh',
							})}
							name="birthday"
						/>
					</Col>
					<Col span={12}>
						<ProFormSelect.SearchSelect
							mode="single"
							name="maritalStatus"
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.maritalStatus',
								defaultMessage: 'Tình trạng hôn nhân',
							})}
							options={UserMaritalStatusSelect}
							fieldProps={{
								onChange: (e: any) => {
									setFamilyVisible(e?.value === UserMaritalStatus.MARRIED)
									setfamilyStatus(e?.value === UserMaritalStatus.SINGLE)
								},
							}}
						/>
					</Col>
					<Col span={8}>
						<ProFormText
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.nationality',
								defaultMessage: 'Quốc tịch',
							})}
							name="nationality"
						/>
					</Col>
					<Col span={8}>
						<ProFormText
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.nation',
								defaultMessage: 'Dân tộc',
							})}
							name="nation"
						/>
					</Col>
					<Col span={8}>
						<ProFormText
							label={intl.formatMessage({
								id: 'pages.searchTable.updateForm.user.religion',
								defaultMessage: 'Tôn giáo',
							})}
							name="religion"
						/>
					</Col>
				</Row>
			</Tabs.TabPane>

			<Tabs.TabPane
				className={styles.formBody} key={"cccd"}
				tab={<FormattedMessage id={"pages.searchTable.updateForm.user.identity"} defaultMessage="CMND/CCCD" />}>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.citizenIdentification',
						defaultMessage: 'Căn cước công dân',
					})}
					name="citizenIdentification"
				/>
				<ProFormDatePicker
					fieldProps={{ style: { width: '100%' } }}
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.dateOfIssue',
						defaultMessage: 'Ngày cấp',
					})}
					name="dateOfIssue"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.placeOfIssue',
						defaultMessage: 'Nơi cấp',
					})}
					name="placeOfIssue"
				/>
			</Tabs.TabPane>

			<Tabs.TabPane
				className={styles.formBody} key={'small-family'}
				disabled={familyStatus}
				tab={<FormattedMessage id={'pages.searchTable.updateForm.user.family'} defaultMessage="Gia đình" />}>
				<ProFormList
					name="family"
					initialValue={[{}]}
					min={1}
					creatorButtonProps={{ title: creatorButtonTitle, creatorButtonText: creatorButtonTitle, style: { width: '100%', marginTop: '5px' } }}
					deleteIconProps={{ tooltipText: deleteButtonTitle, }}
					copyIconProps={false}
					alwaysShowItemLabel={false}
					itemRender={(dom, listMeta) => (
						<Card style={{ marginBottom: 10, background: '#eeee' }} extra={dom.action} title={listMeta?.record?.name} >
							{dom.listDom}
						</Card>
					)}
				>
					{() => {
						return (
							<div>
								<Form.Item style={{ width: '100%' }}>
									<ProFormSelect.SearchSelect
										mode="single"
										name="relation"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.relation',
											defaultMessage: 'Mối quan hệ',
										})}
										options={UserRelationsSelect}
									/>
									<ProFormText
										name="fullName"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.fullNameLabel',
											defaultMessage: 'Họ và tên'
										})}
									/>
									<ProFormDatePicker
										fieldProps={{ style: { width: '100%' } }}
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.birthdayLabel',
											defaultMessage: 'Ngày sinh',
										})}
										name="birth"
									/>
								</Form.Item>
							</div>
						)
					}}
				</ProFormList>
			</Tabs.TabPane>

			<Tabs.TabPane className={styles.formBody} key={'number-tax-code'}
				tab={<FormattedMessage id={' pages.searchTable.updateForm.user.code'} defaultMessage="Mã số" />}>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.bankAccountNumber',
						defaultMessage: 'Số tài khoản ngân hàng',
					})}
					name="bankAccountNumber"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.bank',
						defaultMessage: 'Ngân hàng',
					})}
					name="bank"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.taxCode',
						defaultMessage: 'Mã số thuế',
					})}
					name="taxCode"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.socialInsuranceCode',
						defaultMessage: 'Số bảo hiểm xã hội',
					})}
					name="socialInsuranceCode"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.socialInsuranceBook',
						defaultMessage: 'Số sổ bảo hiểm xã hội',
					})}
					name="socialInsuranceBook"
				/>
			</Tabs.TabPane>

			<Tabs.TabPane className={styles.formBody} key={'level'}
				tab={<FormattedMessage id={'pages.searchTable.updateForm.user.standard'} defaultMessage="Trình độ" />}>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.qualification',
						defaultMessage: 'Trình độ chuyên môn',
					})}
					name="qualification"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.specialized',
						defaultMessage: 'Chuyên ngành',
					})}
					name="specialized"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.schoolName',
						defaultMessage: 'Tên trường',
					})}
					name="schoolName"
				/>
				<ProFormDatePicker
					fieldProps={{
						picker: 'year',
						format: 'YYYY',
					}}
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.graduationYear',
						defaultMessage: 'Năm tốt nghiệp',
					})}
					name="graduationYear"
				/>
				<ProFormText
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.seniority',
						defaultMessage: 'Thâm niên công việc',
					})}
					name="seniority"
				/>
				<ProFormList
					name="certificates"
					initialValue={[{}]}
					label={intl.formatMessage({
						id: 'pages.searchTable.updateForm.user.certificates',
						defaultMessage: 'Chứng chỉ',
					})}
					min={1}
					style={{ width: '100%' }}
					creatorButtonProps={{ title: creatorButtonTitle, creatorButtonText: creatorButtonTitle, style: { width: '100%', marginTop: '5px' } }}
					deleteIconProps={{ tooltipText: deleteButtonTitle, }}
					copyIconProps={false}
					alwaysShowItemLabel={false}
					itemRender={(dom, listMeta) => (
						<Card style={{ marginBottom: 10, background: '#eeee' }} extra={dom.action} title={listMeta?.record?.name} >
							{dom.listDom}
						</Card>
					)}
				>
					{() => {
						return (
							<div>
								<Form.Item style={{ width: '100%' }}>
									<ProFormText
										labelCol={{ span: 8 }}
										name="type"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.certificates.type',
											defaultMessage: 'Loại chứng chỉ',
										})}
										rules={[
											{
												required: false,
												message: (
													<FormattedMessage
														id="pages.request.createForm.requiredContent"
														defaultMessage="Bạn cần điền trường này"
													/>
												)
											}
										]}
									/>
									<ProFormText
										labelCol={{ span: 8 }}
										name="name"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.certificates.name',
											defaultMessage: 'Tên chứng chỉ',
										})}
										rules={[
											{
												required: false,
												message: (
													<FormattedMessage
														id="pages.request.createForm.requiredContent"
														defaultMessage="Bạn cần điền trường này"
													/>
												)
											}
										]}
									/>
									<ProFormText
										labelCol={{ span: 8 }}
										name="level"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.certificates.level',
											defaultMessage: 'Cấp độ chứng chỉ',
										})}
										rules={[
											{
												required: false,
												message: (
													<FormattedMessage
														id="pages.request.createForm.requiredContent"
														defaultMessage="Bạn cần điền trường này"
													/>
												)
											}
										]}
									/>
								</Form.Item>
							</div>
						)
					}}
				</ProFormList>
			</Tabs.TabPane>

			<Tabs.TabPane className={styles.formBody} key={'contactInCaseOfEmergency'}
				tab={<FormattedMessage id={' pages.searchTable.updateForm.user.contactPerson'} defaultMessage="Liên hệ khi khẩn cấp" />}>
				<ProFormList
					name="contactPerson"
					initialValue={[{}]}
					max={1}
					min={1}
					style={{ width: '100%' }}
					creatorButtonProps={{ title: creatorButtonTitle, creatorButtonText: creatorButtonTitle, style: { width: '100%', marginTop: '5px' } }}
					deleteIconProps={{ tooltipText: deleteButtonTitle, }}
					copyIconProps={false}
					alwaysShowItemLabel={false}
					itemRender={(dom, listMeta) => (
						<Card style={{ marginBottom: 10, background: '#eeee' }} extra={dom.action} title={listMeta?.record?.name} >
							{dom.listDom}
						</Card>
					)}
				>
					{() => {
						return (
							<div>
								<Form.Item style={{ width: '100%' }}>
									<ProFormText
										labelCol={{ span: 8 }}
										name="fullName"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.fullNameLabel',
											defaultMessage: 'Họ và tên'
										})}
									/>
									<ProFormText
										labelCol={{ span: 8 }}
										name="relation"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.relation',
											defaultMessage: 'Mối quan hệ'
										})}
									/>
									<ProFormText
										labelCol={{ span: 8 }}
										name="phone"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.contactPerson.phone',
											defaultMessage: 'Số điện thoại'
										})}
									/>
									<ProFormText
										labelCol={{ span: 8 }}
										name="address"
										label={intl.formatMessage({
											id: 'pages.searchTable.updateForm.user.contactPerson.address',
											defaultMessage: 'Địa chỉ người liên hệ',
										})}
									/>
								</Form.Item>
							</div>
						)
					}}
				</ProFormList>
			</Tabs.TabPane>
		</Tabs>
	)
}
export default FormItemPersonal
