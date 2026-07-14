import { FormValueType } from "./components/CreateUpdateCV";
import { FormValueTypeSkill } from "./components/CreateUpdateSkill";
import { FormValueTypeCandidate } from "./components/ReUpCreateCV";
export const convertDataCreate = (value: FormValueType, id?: String): API.CvCreateForm => {
  
  let job , level , origin , referral , birth_day , birth_month , birth_year = '';
  let skills = [];
  const birthday = value?.birthday;
  if (birthday) {
    const [day, month, year] = birthday.split('/')
    if (year === undefined) {
      birth_day = '0';
      birth_month = day;
      birth_year = month;
    } else {
      birth_day = day;
      birth_month = month;
      birth_year = year;
    }
  }
  
  if (typeof value?.job === 'string') {
    job = value.job;
  } else if (value?.job && value?.job?.value) {
    job = value?.job?.value;
  }

  if (typeof value?.level === 'string') {
    level = value.level;
  } else if (value?.level && value?.level?.value) {
    level = value?.level?.value;
  }

  if (typeof value?.origin === 'string') {
    origin = value.origin;
    if (value?.origin === 'GTUV') {
      if (typeof value?.referral === 'string') {
        referral = value.referral;
      } else if (value?.referral && value?.referral?.value) {
        referral = value?.referral?.value;
      }
    }
  } else if (value?.origin && value?.origin?.value) {
    origin = value?.origin?.value;
    if (value?.origin?.value === 'GTUV') {
      if (typeof value?.referral === 'string') {
        referral = value.referral;
      } else if (value?.referral && value?.referral?.value) {
        referral = value?.referral?.value;
      }
    }
  }

  if (typeof value?.referral === 'string') {
    referral = value.referral;
  } else if (value?.referral && value?.referral?.value) {
    referral = value?.referral?.value;
  }


  if (value?.skills && value?.skills.length > 0) {
    for (const skill of value?.skills) {
      if (typeof skill === 'string') {
        skills.push(skill);
      } else if (skill && skill?.value) {
        skills.push(skill?.value);
      }
    }
  }

  const { code, email, name, note, phone, position, cvHistory, cvs, certificaties, importer, ...c } = value;
  const re: API.CvCreateForm = { code, email, name, note, phone, position, cvHistory, cvs, certificaties, importer }

  if (job !== '') {
    re.job = job;
  }
  if (level !== '') {
    re.level = level;
  }
  if (origin !== '') {
    re.origin = origin;
  }
  if (referral !== '') {
    re.referral = referral;
  }
  if (birth_day !== '') {
    re.birth_day = birth_day;
  }
  if (birth_month !== '') {
    re.birth_month = birth_month;
  }
  if (birth_year !== '') {
    re.birth_year = birth_year;
  }
  if (birthday !== null) {
    re.birthday = birthday;
  }
  if (skills.length > 0) {
    re.skills = skills;
  }
  return re;

}

export const convertDataUpdate = (value: FormValueType, id?: String): API.CvCreateForm => {

  let job = '', level = '', origin = '', referral = '', birth_day = '', birth_month = '', birth_year = '';
  let skills = [];
  const birthday = value?.birthday;
  if (birthday) {
    const [day, month, year] = birthday.split('/')

    if (year === undefined) {
      birth_day = '0';
      birth_month = day;
      birth_year = month;
    } else {
      birth_day = day;
      birth_month = month;
      birth_year = year;
    }
  }
  if (typeof value?.job === 'string') {
    job = value.job;
  } else if (value?.job && value?.job?.value) {
    job = value?.job?.value;
  }

  if (typeof value?.level === 'string') {
    level = value.level;
  } else if (value?.level && value?.level?.value) {
    level = value?.level?.value;
  }

  if (value?.origin === 'GTUV') {
    if (typeof value?.referral === 'string') {
      referral = value.referral;
    } else if (value?.referral && value?.referral?.value) {
      referral = value?.referral?.value;
    }
  }

  if (typeof value?.origin === 'string') {
    origin = value.origin;
  } else if (value?.origin && value?.origin?.value) {
    origin = value?.origin?.value;
  }

  if (typeof value?.referral === 'string') {
    referral = value.referral;
  } else if (value?.referral && value?.referral?.value) {
    referral = value?.referral?.value;
  }

  if (value?.skills && value?.skills.length > 0) {
    for (const skill of value?.skills) {
      if (typeof skill === 'string') {
        skills.push(skill);
      } else if (skill && skill?.value) {
        skills.push(skill?.value);
      }
    }
  }

  const { code, email, name, note, phone, position, cvHistory, cvs, certificaties, importer, ...c } = value;
  const re: API.CvCreateForm = { code, email, name, note, phone, position, cvHistory, cvs, certificaties, importer }

  if (job !== '') {
    re.job = job;
  }
  if (level !== '') {
    re.level = level;
  }
  if (referral !== '') {
    re.referral = referral;
  }
  if (origin !== '') {
    re.origin = origin;
  }
  if (referral !== '') {
    re.referral = referral;
  }
  if (birth_day !== '') {
    re.birth_day = birth_day;
  }
  if (birth_month !== '') {
    re.birth_month = birth_month;
  }
  if (birth_year !== '') {
    re.birth_year = birth_year;
  }
  if (birthday !== null) {
    re.birthday = birthday;
  }
  if (skills.length > 0) {
    re.skills = skills;
  }
  return re;

}

export const convertDataCreateSkill = (value: FormValueTypeSkill, id?: String): API.SkillCreateForm => {
  let job = '';
  if (typeof value?.job === 'string') {
    job = value.job;
  } else if (value?.job && value?.job?.value) {
    job = value?.job?.value;
  }

  const { code, name, ...c } = value;
  const re: API.SkillCreateForm = { code, name}

  if (job !== '') {
    re.job = job;
  }
  return re;
}
export const convertDataReUpJobs = (value:FormValueTypeCandidate) : API.CandidateCreateForm => {
  let cvIds = [];
  if (value?.cvIds && value?.cvIds.length > 0) {
    for (const skill of value?.cvIds) {
      if (typeof skill === 'string') {
        cvIds.push(skill);
      } else if (skill && skill?.value) {
        cvIds.push(skill?.value);
      }
    }
  }
  const { jobRequestId,...c } = value;
  const re: API.CandidateCreateForm = { jobRequestId };
  if (cvIds.length > 0) {
    re.cvIds = cvIds;
  }
  re.jobRequestId = jobRequestId;
  return re;
}