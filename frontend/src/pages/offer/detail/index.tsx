import TabPane from "@ant-design/pro-card/lib/components/TabPane";
import { PageContainer } from "@ant-design/pro-layout";
import { Tabs } from "antd";
import React, { useState } from "react";
import { FormattedMessage, useParams } from "umi";
import CvDetails from "./components/cvDetails";
import CvResult from "./components/cvResult";
import CvEvaluate from "./components/cvEvaluate"


export type Params = {
  id: string;
}

const OfferDetail: React.FC = () => {

  const [activeTab, setActiveTabs] = useState('1');

  return (
    <PageContainer
      title=' '
    >
      <Tabs onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab} type="card" >
        <TabPane
          tab={
            <FormattedMessage
              id={'pages.cv.information.candidate'}
              defaultMessage="Thông tin chi tiết"
            />}
          key='1'
        >
          <CvDetails />
        </TabPane>
        <TabPane
          tab={
            <FormattedMessage
              id={'pages.cv.information.detail.comment'}
              defaultMessage="Chi tiết nhận xét"
            />
          }
          key='2'
        >
          <CvResult />
        </TabPane>
        <TabPane
          tab={
            <FormattedMessage
              id={'pages.offer.detail.evaluate'}
              defaultMessage="Chi tiết phỏng vấn"
            />
          }
          key='3'
        >
          <CvEvaluate />
        </TabPane>
      </Tabs>
    </PageContainer >
  )
}
export default OfferDetail