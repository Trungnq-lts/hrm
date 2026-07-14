
import { FormValueTypeOnBoard} from "./components/CreateOnBoard";

export const convertDataCreate = (value: FormValueTypeOnBoard) => {
  let cvId = '';

  if (typeof value?.cvId === 'string') {
    cvId = value.cvId;
  } else if (value?.cvId && value?.cvId?.value) {
    cvId = value?.cvId?.value;
  }

  const re: API.OnBoardListItem = { ...value }

  if(cvId){
    re.cvId = cvId;
  }
  return re;
};