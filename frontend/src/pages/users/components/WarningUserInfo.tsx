import { ROUTES } from "@/consts/route";
import { getWarningUserInfo } from "@/services/lotus/user";
import { CaretDownOutlined } from "@ant-design/icons";
import { ModalForm } from "@ant-design/pro-form";
import { Button, Col, Row, Tag } from "antd";
import { useEffect, useState } from "react"
import { FormattedMessage, Link } from "umi";

const WarningUserInfo = () => {
  const [warnings, setWarning] = useState<API.WarningInfo[]>([]);
  useEffect(() => {
    getWarningUserInfo().then(data => setWarning(data));
  }, [])
  return (
    <div style={{ display: "flex", alignItems: 'center' }}>
      <div style={{ color: 'red' }}>
        <FormattedMessage id="pages.user.list.warningInfo" />: {warnings.length+" "}
        <FormattedMessage id="pages.user.list.user" />
      </div>
      <ModalForm
        title={<FormattedMessage id="pages.user.list.warningInfo" />}
        trigger={<Button icon={<CaretDownOutlined />} type="link"> <FormattedMessage id="pages.user.list.showMore" /></Button>}
        submitter={false}
        width={600}
        style={{ overflowY: 'scroll', maxHeight: 550 }}
      >
        {
          warnings && warnings.length > 0 && warnings.map((warning) => <div key={warning.id}>
            <h3 style={{ margin: 0 }}> <Link to={`${ROUTES.USER_DETAIL}${warning?.id}`}>{warning?.username}:</Link></h3>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: 'center' }}>
              {warning?.emptyProperties?.map((properties, i) => {
                return <Tag key={i} style={{ marginBottom: 5, flexGrow: 1, textAlign: 'center' }}>{<FormattedMessage id={"pages.searchTable.updateForm.user." + properties} />}</Tag>;
              })}
            </div>
          </div>)
        }
      </ModalForm>
    </div >
  )
}
export default WarningUserInfo
