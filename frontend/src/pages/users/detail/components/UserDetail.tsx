import { Col, Row, Statistic, Card, DatePicker } from 'antd';
import { FormattedMessage } from 'umi';
type props = {
  user: API.UserListItem;
};
const DetaiInfolUser = ({ user }: props) => {
  return (
    <>
      <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
        <Col style={{ width: '100%' }} >
          <Card headStyle={{ fontSize: 30 }} 
          title={
            <FormattedMessage id="pages.user.details.user" defaultMessage="Thông tin cá nhân" />
          }>
            <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
              <Col xs={24} sm={24} md={12} lg={12}>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.id" />  : </span>
                  {user.username}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.name" />  : </span>
                  {user.fullname}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.address" /> : </span>
                  {user.address}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.gender" /> : </span>
                  {user.gender}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.phone" />: </span>
                  {user.phone}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.email" />: </span>
                  {user.email}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.birthday" /> : </span>
                  {user.birthday}
                </div>
              </Col>
              <Col xs={24} sm={24} md={12} lg={12}>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.duty" /> : </span>
                  {user.level}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.department" /> : </span>
                  {user.department?.name}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.level" />: </span>
                  {user.level}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.group" />: </span>
                  {user.team}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.power" />: </span>
                  {user.role?.name}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.manager" />: </span>
                  {user.manager}
                </div>
                <div style={{ marginBottom: '1em' }}>
                  <span style={{ fontWeight: 700 }}>
                    <FormattedMessage id="pages.user.details.user.company" /> : </span>
                  {user.department?.name}
                </div>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </>
  );
};
export default DetaiInfolUser;
