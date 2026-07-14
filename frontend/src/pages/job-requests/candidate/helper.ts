
import { FormValueTypeCandidate } from "./components/CreateCandidate"
import { FormValueTypeInterView } from './components/CreateInterview';

export const convertDataCreate = (value: FormValueTypeCandidate, id: String): API.CandidateCreateForm => {
  let cvIds = [];
  let jobRequestId = id;
  if (value?.cvIds && value?.cvIds.length > 0) {
    for (const skill of value?.cvIds) {
      if (typeof skill === 'string') {
        cvIds.push(skill);
      } else if (skill && skill?.value) {
        cvIds.push(skill?.value);
      }
    }
  }

  const re: API.CandidateCreateForm = { jobRequestId };

  if (cvIds.length > 0) {
    re.cvIds = cvIds;
  }
  re.jobRequestId = jobRequestId;
  return re;
}

export const convertCreate = (v: FormValueTypeInterView, IdCV?: string, positionId?: string): API.InterviewCreateForm => {
  let cvId = '';
  if (typeof IdCV === 'string') {
    cvId = IdCV;
  } else if (IdCV && IdCV) {
    cvId = IdCV;
  }

  let interviewer = [];
  if (v?.interviewers && v?.interviewers.length > 0) {
    for (const i of v?.interviewers) {
      if (typeof i === 'string') {
        interviewer.push(i);
      } else if (i && i?.value) {
        interviewer.push(i?.value);
      }
    }
  }

  let type = '';
  if (typeof v?.type === 'string') {
    type = v?.type;
  } else if (v?.type && v?.type) {
    type = v?.type
  }

  let position = '';
  if (typeof v.position === 'string') {
    position = v.position;
  } else if (v.position && v.position) {
    position = v.position
  }

  let address = '';
  if (typeof v?.address === 'string') {
    address = v?.address;
  } else if (v?.address && v?.address) {
    address = v?.address
  }

  let link = '';
  if (typeof v?.link === 'string') {
    link = v?.link;
  } else if (v?.link && v?.link) {
    link = v?.link
  }
  let jobRequestId = '';
  if (typeof v?.jobRequest === 'string') {
    jobRequestId = v?.jobRequest;
  } else if (v?.jobRequest && v?.jobRequest) {
    jobRequestId = v?.jobRequest
  }
  let status = '';
  if (typeof v?.status === 'string') {
    status = v?.status;
  } else if (v?.status && v?.status) {
    status = v?.status
  }

  let email = '';
  if (typeof v?.email === 'string') {
    email = v?.email;
  } else if (v?.email && v?.email) {
    email = v?.email
  }

  const re: API.InterviewCreateForm = {
    interviewer: v.interviewers,
    cvId: IdCV,
    date: v.date,
    type: v.type,
    position: v.position,
    address: v.address,
    link: v.link,
    status: v.status,
    email: v.email,
    jobRequestId: positionId,
  }

  if (interviewer && interviewer.length > 0) {
    re.interviewer = interviewer;
  }
  if (cvId !== '') {
    re.cvId = cvId;
  }
  if (position !== '') {
    re.position = position;
  }
  if (address !== '') {
    re.address = address;
  }
  if (link !== '') {
    re.link = link;
  }
  if (jobRequestId !== '') {
    re.jobRequestId = jobRequestId;
  }
  if (status !== '') {
    re.status = status
  }
  if (email !== '') {
    re.email = email
  }
  return re;
};
