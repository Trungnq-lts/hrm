
import { FormValueTypeOffer } from './components/CreateUpdateOffer';
export const convertDataCreate = (value: FormValueTypeOffer) => {
  let cvId = '';
  if (typeof value?.cvId === 'string') {
    cvId = value.cvId;
  } else if (value?.cvId && value?.cvId?.value) {
    cvId = value?.cvId?.value;
  }
  const re: API.OfferListItem = { ...value }
  if(cvId){
    re.cvId = cvId;
  }
  return re;
};