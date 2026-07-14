import { request } from "umi";
export async function addCv(data: API.CvCreateForm, options?: { [key: string]: any }) {
  return request<API.CvCreateForm>('/cvs/create-cv', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}
export async function listCV(p: API.CVQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };
  const data: any = {
  };

  if (p?.name) {
    data.name = { $cont: p?.name };
  }
  if (p?.importer) {
    data.importer = { $cont: p?.importer };
  }
  if (p?.code) {
    data.code = { $cont: p?.code };
  }
  if (p?.email) {
    data.email = { $cont: p?.email };
  }
  if (p?.phone) {
    data.phone = { $cont: p?.phone };
  }
  if (p?.level) {
    data.level = { level: p?.level };
  }
  if (p?.status) {
    data.status = { status: p?.status };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  const res = await request<API.CvList>('/cvs', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  const resData = res?.data;
  if (p?.skills && p?.skills?.length) {
    const dataFilter = resData?.filter(element => {
      const find = element.cvSkills?.find(skill => {
        if (typeof p?.skills === 'object') return p?.skills?.includes(skill.code || "")
        else return p?.skills === skill.code;
      })
      return !!find
    })
    const convertSkill = dataFilter?.map(values => {
      const cvSkills = values?.cvSkills?.map(v => { return { label: v?.code, value: v?.id } });
      return { ...values, skills: cvSkills }
    })
    return { data: convertSkill };
  }
  let convertData = resData?.map(value => {
    const cvSkills = value?.cvSkills?.map(v => { return { label: v?.code, value: v?.id } });
    let birth_day = value?.birth_day;
    let birth_month = value?.birth_month;
    let birth_year = value?.birth_year;

    let birthdays = '';

    if (birth_day != '0') {
      birthdays += birth_day + "/";
    }
    if (birth_month !== '0') {
      birthdays += birth_month + "/";
    }
    if (birth_year) {
      birthdays += birth_year;
    }


    return { ...value, skills: cvSkills, birthday: birthdays };
  })
  return { data: convertData };
}
export async function updateCV(
  data: API.CvCreateForm,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.CvCreateForm>(`/cvs/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}
export async function getCVById(cvId: string) {
  return await request(`/cvs/${cvId}`, {
    method: 'GET',
  })
}
export async function detailCV(
  data: API.CvCreateForm,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.CvCreateForm>(`/cvs/${id}`, {
    method: 'GET',
    data,
    ...(options || {}),
  });
}
export async function userIdAndName() {
  return request<API.UserIdAndName>('/users/id-and-name-user', { method: 'GET' });
}
export async function addListCv(data: FormData, options?: { [key: string]: any }) {
  return request<API.CvListItem>('/cvs/import/excel', {
    method: 'POST',
    body: data,
  });
}
export async function listCVs() {
  return await request('/cvs', {
    method: 'GET',
  });
}
export async function getEvaluateTypes() {
  return await request('/evaluate-types', {
    method: 'GET',
  });
}
export async function getRoundResultsByInterviewId(
  interviewId?: String,
  options?: { [key: string]: any },
) {
  return request<API.CvCreateForm>(`/interviews/${interviewId}/round-results`, {
    method: 'GET',
    ...(options || {}),
  });
}
export async function addRoundResult(data: API.CvCreateRoundResult, options?: { [key: string]: any }) {
  return request<API.CvCreateRoundResult>('/round-results', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}
export async function getRoundResultByCvId(id?: String, options?: { [key: string]: any }) {
  return request<API.CvRoundResultResponse>(`/round-results/round-results/${id}`, {
    method: 'GET',
    ...(options || {}),
  });
}
export async function listJobTable() {
  return await request<API.JobQueryParams>('/job-requests', {
    method: 'GET',
  });
}

