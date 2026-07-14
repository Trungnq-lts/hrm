// @ts-ignore
/* eslint-disable */

import { request } from "umi";


export async function listSkill() {
    return request<API.SkillList>('/skill', {
      method: 'GET',
    });
  }

  export async function addSkill(skill: API.SkillCreateForm) {
    return await request<API.SkillCreateForm>('/skill', {
      method: 'POST',
      data: skill,
    });
  }