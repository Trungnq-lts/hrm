import { FormValueType } from './components/CreateAddNewInterviews';
export const convertCreate = (v: FormValueType, id?: string ): API.InterviewCreateForm => {
    
    const re: API.InterviewCreateForm = {
        interviewer: v.interviewers,
        cvId: v.cvId,
        date: v.date,
        type: v.type,
        position: v.position,
        address: v.address,
        link: v.link,
        status: v.status,
        email:v.email,
        jobRequestId: v.jobRequest,
    }
    let cvId = '';
    if (typeof v?.cvId === 'string' || (v?.cvId && v?.cvId)) {
        cvId = v?.cvId;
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
    if (typeof v?.type === 'string' ||(v?.type && v?.type) ) {
        type = v?.type;
    } 
    let position = '';
    if (typeof v?.position === 'string' || (v?.position && v?.position)) {
        position = v?.position;
    }
    let address = '';
    if (typeof v?.address === 'string' ||(v?.address && v?.address)) {
        address = v?.address;
    } 

    let link = '';
    if (typeof v?.link === 'string' || (v?.link && v?.link)) {
        link = v?.link;
    } 
    let jobRequestId = '';
    if (typeof v?.jobRequest === 'string'||(v?.jobRequest && v?.jobRequest)) {
        jobRequestId = v?.jobRequest;
    } 
    let status = '';
    if (typeof v?.status === 'string' ||(v?.status && v?.status) ) {
        status = v?.status;
    } 
    let email = '';
    if (typeof v?.email === 'string' || (v?.email && v?.email)) {
        email = v?.email;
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
    if ( status !== '') {
        re.status = status
    }
    if ( email !== '') {
        re.email = email
    }
    return re;
};

export const convertCreateUpdate = (v: FormValueType, id?: string ): API.InterviewUpdateListItem => {
    const re: API.InterviewUpdateListItem = {
        interviewer: v.interviewer,
        date: v.date,
        type: v.type,
        position: v.position,
        address: v.address,
        link: v.link,
        status: v.status,
        email: v.email,
        jobRequestId: v.jobRequest,
        
    }
    
    
    let interviewer = [];

    
    if (v?.interviewer && v?.interviewer.length > 0) {
        for (const i of v?.interviewer) {
            if (typeof i === 'string') {
                interviewer.push(i);
            } else if (i && i?.value) {
                interviewer.push(i?.value);
            }
        }
    }
  
    let type = '';
    if (typeof v?.type === 'string' ||(v?.type && v?.type) ) {
        type = v?.type;
    } 
    let position = '';
    if (typeof v?.position === 'string' || (v?.position && v?.position)) {
        position = v?.position;
    }
    let address = '';
    if (typeof v?.address === 'string' ||(v?.address && v?.address)) {
        address = v?.address;
    } 

    let link = '';
    if (typeof v?.link === 'string' || (v?.link && v?.link)) {
        link = v?.link;
    } 
    let jobRequestId = '';
    if (typeof v?.jobRequest === 'string'||(v?.jobRequest && v?.jobRequest)) {
        jobRequestId = v?.jobRequest;
    } 
    let status = '';
    if (typeof v?.status === 'string' ||(v?.status && v?.status) ) {
        status = v?.status;
    } 
    let email = '';
    if (typeof v?.email === 'string' || (v?.email && v?.email)) {
        email = v?.email;
    } 
   
    if (interviewer && interviewer.length > 0) {
        re.interviewer = interviewer;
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
    if ( status !== '') {
        re.status = status
    }
    if ( email !== '') {
        re.email = email
    }  
    return re;
};
