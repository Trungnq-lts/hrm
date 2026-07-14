Rule for coding

Bad:
```
const userRequest = await this.userRepository.findOne({
  where: { id: user?.sub },
});
```

Good:
```
const userRequest = await this.userRepository.findOne({ where: { id: user?.sub } });
```

----------
Bad:
```
const userRequest = await this.userRepository.findOne({
  where: { id: user?.sub },
});
```

Good:
```
const userRequest = await this.userRepository.findOne({ where: { id: user?.sub } });
```

----------
Bad:
```
if (!validMineTypes.includes(String(mineTypes[i])))
  throw new CBadRequestException(ErrorMessages.INVALID_FILE);
```

Good:
```
if (!validMineTypes.includes(String(mineTypes[i]))) throw new CBadRequestException(ErrorMessages.INVALID_FILE);
```

----------
Bad:
```
return ( (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt)) || (isBefore(startAt, payloadEndAtLeave) && isBefore(payloadEndAtLeave, endAt)) || (isEqual(payloadStartAt, startAt) && isEqual(payloadEndAtLeave, endAt)) || (isEqual(payloadStartAt, startAt) && isEqual(payloadEndAtOt, endAt)));
```

Good:
```
return (
  (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt))
  ||(isBefore(startAt, payloadEndAtLeave) && isBefore(payloadEndAtLeave, endAt))
  || (isEqual(payloadStartAt, startAt) && isEqual(payloadEndAtLeave, endAt))
  || (isEqual(payloadStartAt, startAt) && isEqual(payloadEndAtOt, endAt))
);
```

----------
Bad: 
```
if (
  getMonth(payloadStartAt) !== getMonth(payloadEndAtLeave) &&
  getDate(payloadEndAtLeave) !== 1
)
  throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DEFERENT_MONTH);
```

Good:
```
if (getMonth(payloadStartAt) !== getMonth(payloadEndAtLeave) && getDate(payloadEndAtLeave) !== 1){
  throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DEFERENT_MONTH);
}
```

----------
Bad:
```
if (reason?.code === ReasonTypeCodes.ANNUAL_LEAVE) {
  if (actualLeaveDays > auth?.offDays)
    throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_OFF_DAYS);
}
```

Good:
```
if (reason?.code === ReasonTypeCodes.ANNUAL_LEAVE && actualLeaveDays > auth?.offDays) {
  throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_OFF_DAYS);
}
```

----------
Bad:
```
if (
  getHours(payloadStartAt) < START_NIGHT_HOUR &&
  (getHours(payloadEndAtOt) <= END_NIGHT_HOUR || getHours(payloadEndAtOt) > MIDNIGHT)
)
  throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
if (
  getHours(payloadStartAt) > START_NIGHT_HOUR &&
  getHours(payloadEndAtOt) > END_NIGHT_HOUR
)
  throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
```

Good:
```
if (getHours(payloadStartAt) < START_NIGHT_HOUR && (getHours(payloadEndAtOt) <= END_NIGHT_HOUR || getHours(payloadEndAtOt) > MIDNIGHT)){
  throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
}
if (getHours(payloadStartAt) > START_NIGHT_HOUR && getHours(payloadEndAtOt) > END_NIGHT_HOUR) {
  throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
}
```


--------
Bad:
```
if (partialDay === RequestOtPartialTypes.DAYTIME) {
  if (reasonOt) {
    days = dayOts + dayOts * reasonOt.days;
  }
} else if (partialDay === RequestOtPartialTypes.NIGHT) {
  if (reasonOt){
    days = dayOts + dayOts * reasonOt.days + dayOts * ReasonOTOnPartialDayConfigs.find(v => v.partialDay === RequestOtPartialTypes.NIGHT)?.days;
  }
}
```

Good:
```
if(reasonOt && reasonOt?.days){
  if(partialDay === RequestOtPartialTypes.DAYTIME){
    days = dayOts + dayOts * reasonOt.days;
  } else if (partialDay === RequestOtPartialTypes.NIGHT) {
    days = dayOts + dayOts * reasonOt.days + dayOts * ReasonOTOnPartialDayConfigs.find(v => v.partialDay === RequestOtPartialTypes.NIGHT)?.days;
  }
}

OR 

if(reasonOt && reasonOt?.days && partialDay === RequestOtPartialTypes.DAYTIME){
  days = dayOts + dayOts * reasonOt.days;
} else if (reasonOt && reasonOt?.days && partialDay === RequestOtPartialTypes.NIGHT) {
  days = dayOts + dayOts * reasonOt.days + dayOts * ReasonOTOnPartialDayConfigs.find(v => v.partialDay === RequestOtPartialTypes.NIGHT)?.days;
}
```