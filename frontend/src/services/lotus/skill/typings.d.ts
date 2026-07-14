// @ts-ignore
/* eslint-disable */

declare namespace API {

  type SkillListItem = {
    id?: string;
    name?: string;
    code?: string;
    job?: 
      | string
      | {
        label?:string,
        value?:string
        };
  }

  type SkillList = {
    data?:SkillListItem[];
    total?:number;
  }

  type SkillParams = {
    id?: string;
    name?: string;
    code?: string;
    job?: string;
    createdAt?: string;
    updatedAt?: string;
  };

  type SkillCreateForm = {
    name?: string;
    code?: string;
    job?: string;
  }
}