import { UserMaritalStatus } from '@/consts/user';
import moment from 'moment';
import { FormValueType } from './components/CreateUpdateForm';

export const convertDataCreate = (v: FormValueType): API.UserCreateForm => {
  let userId = '',level = '',team = '',departmentId = '',manager = '',standard = '', maritalStatus='';
  let family : API.FamilyItem[] = [];
  if (typeof v?.userId === 'string') {
    userId = v?.userId;
  } else if (v?.userId && v?.userId?.value) {
    userId = v?.userId?.value;
  }

  if (typeof v?.standard === 'string') {
    standard = v?.standard;
  } else if (v?.standard && v?.standard?.value) {
    standard = v?.standard?.value;
  }

  if (typeof v?.level === 'string') {
    level = v?.level;
  } else if (v?.level && v?.level?.value) {
    level = v?.level?.value;
  }

  if (typeof v?.team === 'string') {
    team = v?.team;
  } else if (v?.team && v?.team?.value) {
    team = v?.team?.value;
  }

  if (typeof v?.departmentId === 'string') {
    departmentId = v?.departmentId;
  } else if (v?.departmentId && v?.departmentId?.value) {
    departmentId = v?.departmentId?.value;
  }

  if (typeof v?.manager === 'string') {
    manager = v?.manager;
  } else if (v?.manager && v?.manager?.value) {
    manager = v?.manager?.value;
  }

  if (typeof v?.maritalStatus === 'string') {
    maritalStatus = v?.maritalStatus;
  } else if (v?.maritalStatus && v?.maritalStatus?.value) {
    maritalStatus = v?.maritalStatus?.value;
  }

  if(maritalStatus === UserMaritalStatus.MARRIED && v?.family && v?.family?.length > 0){
    family = v.family.map((item: API.FamilyItem) => {
      let relation = '';
      if (typeof item?.relation === 'string') {
        relation = item?.relation;
      } else if (item?.relation && item?.relation?.value) {
        relation = item?.relation?.value;
      }
      return { fullName: item?.fullName, birth: item?.birth, relation }
    })
  }

  const { personalEmail, citizenIdentification, dateOfIssue, placeOfIssue,
    addressOfHouseholdBook, currentAddress, nationality, nation, religion,
    bankAccountNumber, bank, taxCode, socialInsuranceBook, socialInsuranceCode,
    qualification, specialized, schoolName, graduationYear, seniority, certificates, contactPerson,startWorkingHour,endWorkingHour } = v;

  const userInformation : API.UserInformation = {
    personalEmail,
    citizenIdentification,
    dateOfIssue,
    placeOfIssue,
    addressOfHouseholdBook,
    currentAddress,
    nationality,
    nation,
    religion,
    maritalStatus,
    family,
    bankAccountNumber,
    bank,
    taxCode,
    socialInsuranceCode,
    socialInsuranceBook,
    qualification,
    specialized,
    schoolName,
    graduationYear,
    seniority,
    certificates,
    contactPerson,
  }

  const re: API.UserCreateForm = {
    username: v?.username,
    email: v?.email,
    password: v?.password || '',
    passwordBackup: v?.passwordBackup,
    role: {
      id: v?.roleId || 0,
    },
    address: v?.address,
    birthday: v?.birthday,
    fullname: v?.fullname,
    phone: v?.phone,
    note: v?.note,
    agencyName: v?.agencyName,
    companyName: v?.companyName,
    position: v?.position,
    status: v?.status,
    startWorkDay: v?.startWorkDay,
    contractId:v?.contractId,
    gender: v?.gender,
    entryDate: moment(v?.entryDate).format('yyyy-MM-DD'),
    flexibleTime:v?.flexibleTime,
    userInformation: JSON.stringify(userInformation),
    startWorkingHour : startWorkingHour ? startWorkingHour : null,
    endWorkingHour : endWorkingHour ?  endWorkingHour : null
  };
  if (userId !== '') {
    re.userId = userId;
  }
  if (standard !== '') {
    re.standard = standard;
  }
  if (level !== '') {
    re.level = level;
  }
  if (team !== '') {
    re.team = team;
  }
  if (departmentId !== '') {
    re.departmentId = departmentId;
  }
  if (manager !== '') {
    re.manager = manager;
  }

  return re;  
};

export const convertDataUpdate = (v: FormValueType): API.UserUpdateForm => {
  let userId = '',level = '',team = '',departmentId = '',manager = '',standard = '', maritalStatus='';
  let family : API.FamilyItem[] = [];
  if (typeof v?.userId === 'string') {
    userId = v?.userId;
  } else if (v?.userId && v?.userId?.value) {
    userId = v?.userId?.value;
  }

  if (typeof v?.standard === 'string') {
    standard = v?.standard;
  } else if (v?.standard && v?.standard?.value) {
    standard = v?.standard?.value;
  }

  if (typeof v?.level === 'string') {
    level = v?.level;
  } else if (v?.level && v?.level?.value) {
    level = v?.level?.value;
  }

  if (typeof v?.team === 'string') {
    team = v?.team;
  } else if (v?.team && v?.team?.value) {
    team = v?.team?.value;
  }

  if (typeof v?.departmentId === 'string') {
    departmentId = v?.departmentId;
  } else if (v?.departmentId && v?.departmentId?.value) {
    departmentId = v?.departmentId?.value;
  }

  if (typeof v?.manager === 'string') {
    manager = v?.manager;
  } else if (v?.manager && v?.manager?.value) {
    manager = v?.manager?.value;
  }

  if (typeof v?.maritalStatus === 'string') {
    maritalStatus = v?.maritalStatus;
  } else if (v?.maritalStatus && v?.maritalStatus?.value) {
    maritalStatus = v?.maritalStatus?.value;
  }

  if(maritalStatus === UserMaritalStatus.MARRIED && v?.family && v?.family?.length > 0){
    family = v.family.map((item: API.FamilyItem) => {
      let relation = '';
      if (typeof item?.relation === 'string') {
        relation = item?.relation;
      } else if (item?.relation && item?.relation?.value) {
        relation = item?.relation?.value;
      }
      return { fullName: item?.fullName, birth: item?.birth, relation }
    })
  }
  const { personalEmail, citizenIdentification, dateOfIssue, placeOfIssue,
    addressOfHouseholdBook, currentAddress, nationality, nation, religion,
    bankAccountNumber, bank, taxCode, socialInsuranceBook, socialInsuranceCode,
    qualification, specialized, schoolName, graduationYear, seniority, certificates, contactPerson ,startWorkingHour,endWorkingHour} = v;

  const userInformation : API.UserInformation = {
    personalEmail,
    citizenIdentification,
    dateOfIssue,
    placeOfIssue,
    addressOfHouseholdBook,
    currentAddress,
    nationality,
    nation,
    religion,
    maritalStatus,
    family,
    bankAccountNumber,
    bank,
    taxCode,
    socialInsuranceCode,
    socialInsuranceBook,
    qualification,
    specialized,
    schoolName,
    graduationYear,
    seniority,
    certificates,
    contactPerson,
  }

  const re: API.UserUpdateForm = {
    email: v?.email,
    password: v?.password || '',
    passwordBackup: v?.passwordBackup,
    role: {
      id: v?.roleId || 0,
    },
    address: v?.address,
    birthday: v?.birthday,
    fullname: v?.fullname,
    phone: v?.phone,
    note: v?.note,
    agencyName: v?.agencyName,
    companyName: v?.companyName,
    position: v?.position,
    status: v?.status,
    startWorkDay: v?.startWorkDay ? v?.startWorkDay : null,
    contract: v?.contract,
    contractId:v?.contractId,
    departments: {
      id: v?.departmentId,
    },
    flexibleTime:v?.flexibleTime,
    gender: v?.gender,
    banAt: v?.banAt ? moment(v?.banAt).format('yyyy-MM-DD') : undefined,
    entryDate: v?.entryDate ? moment(v?.entryDate).format('yyyy-MM-DD') : null,
    standard,
    userInformation: JSON.stringify(userInformation),
    startWorkingHour : startWorkingHour ? startWorkingHour : null,
    endWorkingHour : endWorkingHour ?  endWorkingHour : null
  };
  if (userId !== '') {
    re.userId = userId;
  }
  if (level !== '') {
    re.level = level;
  }
  if (team !== '') {
    re.team = team;
  }
  if (departmentId !== '') {
    re.departmentId = departmentId;
  }
  if (manager !== '') {
    re.manager = manager;
  }
  
  return re;
};
