import { FormValueType } from './components/CreateJobRequests';
export const convertDataCreate = (v: FormValueType, id?: number,) => {
  let skills: any[] = [];
  let languages: any[] = [];
  v.jobHistories?.map((x) => skills.push(x.skills?.map(n => n.value)))
  v.jobHistories?.map((x, index) => x.skills = skills[index])
  v.jobHistories?.map((x) => languages.push(x.languages?.map(n => n.value)))
  v.jobHistories?.map((x, index) => x.languages = languages[index])
  return v;
};

