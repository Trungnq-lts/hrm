import { getTitleById } from "@/services/lotus/job-requests";
import { PlusOutlined } from "@ant-design/icons";
import { PageContainer } from "@ant-design/pro-layout"
import ProTable from "@ant-design/pro-table"
import { Button, message, Tabs } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl, useModel, useParams } from "umi";
import { configColumns } from "./columns";
import CreateCandidate, { FormValueTypeCandidate } from './components/CreateCandidate'
import { addCandidate, getCandidatebyIdProject } from "@/services/lotus/candidate";
import { convertDataCreate } from "./helper";
import type { ResponseError } from 'umi-request';
import access from "@/access";
import TabPane from "@ant-design/pro-card/lib/components/TabPane";
import { getRoundResultByCvId } from "@/services/lotus/cv";
import { candidateStatus } from "@/consts/jobs";
import { cvStatus } from "@/consts/cv";
export type Params = {
  id: string;
};

const Candidate = () => {
  const [activeTab, setActiveTabs] = useState('1');
  const [JobData, setJobData] = useState<API.JobListItem>();
  const { initialState } = useModel('@@initialState')
  const checkAccess = access(initialState);
  const [CreateAddModalVisible, handleCreateAddModalVisible] = useState<boolean>(false);

  const id = useParams<Params>().id;
  const intl = useIntl();
  const columns = configColumns(id, JobData?.name);
  const CandidateAddRequest = async (values: FormValueTypeCandidate, id: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....' }));
    try {
      await addCandidate(convertDataCreate(values, id), id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
      return false;
    }
  };
  const [candidateDataNew, setCandidateDataNew] = useState<API.CandidateListItem[]>([]);
  const [roundResultHR, setRoundResultHR] = useState<API.CandidateListItem[]>([]);
  const [roundResultPM, setRoundResultPM] = useState<API.CandidateListItem[]>([]);
  const [roundResultReview, setRoundResultReview] = useState<API.CandidateListItem[]>([]);
  const [roundResultOffer, setRoundResultOffer] = useState<API.CandidateListItem[]>([]);

  const handleGetCandidate = (id: string) => {
    getCandidatebyIdProject(id).then((data) => {
      let candidateOfNew: API.CandidateListItem[] = [];
      let candidateOfHR: API.CandidateListItem[] = [];
      let candidateOfPM: API.CandidateListItem[] = [];
      let candidateOfReview: API.CandidateListItem[] = [];
      let candidateOfOffer: API.CandidateListItem[] = [];
      data.forEach(async (can: API.CandidateListItem) => {
        if (can.status === candidateStatus.NEW) candidateOfNew.push(can);
        await getRoundResultByCvId(can?.cv?.id)
          .then((box) => {
            const length = box.length;
            if (length === 1 && box[0].status === cvStatus.ON_JOB) candidateOfHR.push(can);
            if (length === 2 && box[0].status === cvStatus.ON_JOB) candidateOfPM.push(can);
            if (length === 3 && box[0].status === cvStatus.ON_JOB) candidateOfReview.push(can);
            if (length >= 4 && box[0].status === cvStatus.ON_JOB) candidateOfOffer.push(can);
          })
          .catch(() => { })
      })
      setCandidateDataNew(candidateOfNew)
      setRoundResultHR(candidateOfHR)
      setRoundResultPM(candidateOfPM)
      setRoundResultReview(candidateOfReview)
      setRoundResultOffer(candidateOfOffer)
    })
  }
  useEffect(() => {
    getTitleById(id).then((data) => {
      setJobData(data);
    })
    handleGetCandidate(id)
  }, [id]);
  return (<PageContainer
    header={{
      title: JobData?.title,
    }}
  >
    <Tabs onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab} type="card">
      <TabPane
        tab={<FormattedMessage id='pages.candidate.cvs' defaultMessage="Danh sách ứng viên" />}
        key="1"
      >
        <ProTable
          search={{
            labelWidth: 145
          }}
          toolBarRender={() => [
            <Button
              type="primary"
              key="primary"
              onClick={() => {
                handleCreateAddModalVisible(true);
              }}
              disabled={!checkAccess.createInterview}
            >
              <PlusOutlined />
              <FormattedMessage id='pages.candidate.AddCV' defaultMessage='Thêm ứng viên' />
            </Button>
          ]}
          rowKey="id"
          debounceTime={300}
          columns={columns}
          dataSource={candidateDataNew}
        />
      </TabPane>
      <TabPane
        tab={<FormattedMessage id='pages.candidate.HR' defaultMessage="HR" />}
        key="2"
        disabled={!checkAccess.createRoundResult}
      >
        <ProTable
          search={{
            labelWidth: 145
          }}
          rowKey="id"
          debounceTime={300}
          columns={columns}
          dataSource={roundResultHR}
        />
      </TabPane>
      <TabPane
        tab={<FormattedMessage id='pages.candidate.PM' defaultMessage="PM" />}
        key="3"
        disabled={!checkAccess.createRoundResult}
      >
        <ProTable
          search={{
            labelWidth: 145
          }}
          rowKey="id"
          debounceTime={300}
          columns={columns}
          dataSource={roundResultPM}
        />
      </TabPane >
      <TabPane
        tab={<FormattedMessage id='pages.candidate.interview' defaultMessage="INTERVIEW" />}
        key="4"
        disabled={!checkAccess.createRoundResult}
      >
        <ProTable
          search={{
            labelWidth: 145
          }}
          rowKey="id"
          debounceTime={300}
          columns={columns}
          dataSource={roundResultReview}
        />
      </TabPane >
      <TabPane
        tab={<FormattedMessage id='pages.candidate.offers' defaultMessage="OFFERS" />}
        key="5"
        disabled={!checkAccess.createRoundResult}
      >
        <ProTable
          search={{
            labelWidth: 145
          }}
          rowKey="id"
          debounceTime={300}
          columns={columns}
          dataSource={roundResultOffer}
        />
      </TabPane >
    </Tabs>
    <CreateCandidate
      modalVisible={CreateAddModalVisible}
      onSubmit={async (value, cb) => {
        const success = await CandidateAddRequest(value, id);
        if (success) {
          handleCreateAddModalVisible(false);
          handleGetCandidate(id)
          if (typeof cb === 'function') cb();
        }
        return

      }}
      onCancel={() => {
        handleCreateAddModalVisible(false);
      }}
      values={JobData!}
    />
  </PageContainer>
  )
}
export default Candidate;