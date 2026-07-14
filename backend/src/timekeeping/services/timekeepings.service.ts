import { Injectable } from '@nestjs/common';
import { Between, Like, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { Response } from 'express';
import { Workbook, Worksheet } from 'exceljs';
import { RequestEntity } from '@/entities/request.entity';
import { endOfMonth, format, getDate, getHours, getMonth, getYear, isBefore, isEqual, startOfMonth } from 'date-fns';
import { DayOfWeek } from '@Constant/allocation';
import { UserEntity } from '@/entities/user.entity';
import { TimekeepingError } from '@Constant/timekeeping-error';
import { RequestTypes } from '@Constant/request';
import { CompanyEntity } from '@/entities/company.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { GetTimeKeepingDTO } from '../dto';


const TIME_START_LEAVE_REQUEST_MORNING = 8;
const TIME_START_LEAVE_REQUEST_AFTERNOON = 13;
@Injectable()
export class TimekeepingService extends TypeOrmCrudService<TimeKeepingEntity> {
  constructor(
    @InjectRepository(TimeKeepingEntity)
    private repository: Repository<TimeKeepingEntity>,
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(CompanyEntity)
    private companyRepository: Repository<CompanyEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
  ) {
    super(repository);
  }

  __isSameDay(dateLeft: Date, dateRight: Date) {
    return (getYear(dateLeft) === getYear(dateRight)
      && getMonth(dateLeft) === getMonth(dateRight)
      && getDate(dateLeft) === getDate(dateRight))
  }

  __checkErrorTimekeeping({ userTimekeepings, currentDate, dateCheck, item, dateInsert, users, requests }) {
    const data = [];
    const __newRow = (username?: string, inAt?: string, outAt?: string, time?: string, type?: string) => ({ username, inAt, outAt, time, type });
    for (const userTimekeeping of userTimekeepings) {
      const enroll = userTimekeeping?.enroll;
      const user = users.find((v: UserEntity) => v?.enroll === enroll);
      const requestOfUsers = requests.filter((v: RequestEntity) => v?.userId === user?.id);
      const times = userTimekeeping?.times;
      let inAt: Date;
      let outAt: Date;
      let isTimekeeping = false;
      let isError = true;
      let isNotCheckIn = false;
      let isNotCheckOut = false;
      let isNotCheckInButHaveLeave = true;
      let isNotCheckOutButHaveLeave = true;

      for (const time of times) {
        isNotCheckIn = !time?.inAt;
        isNotCheckOut = !time?.outAt;
        // if have check in
        if (time?.inAt
          && ((getMonth(time?.inAt) + 1) === getMonth(currentDate) + 1 && getYear(time?.inAt) === getYear(currentDate))
          && this.__isSameDay(dateCheck, time?.inAt)
        ) {
          inAt = time?.inAt;
          isTimekeeping = true;
          break;
        }
        // if have check out
        if (time?.outAt
          && ((getMonth(time?.outAt) + 1) === getMonth(currentDate) + 1 && getYear(time?.outAt) === getYear(currentDate))
          && this.__isSameDay(dateCheck, time?.outAt)
        ) {
          outAt = time?.outAt;
          isTimekeeping = true;
          break;
        }
      }

      if (isNotCheckIn && outAt) isNotCheckInButHaveLeave = false;
      if (inAt && isNotCheckOut) isNotCheckOutButHaveLeave = false;
      // check in request of user if timekeeping not have
      if (isTimekeeping && requestOfUsers && requestOfUsers.length > 0) {
        const dateCheckWithRequest = new Date(format(item, 'yyyy-MM-dd hh:mm:ss'));
        for (const request of requestOfUsers) {
          if (isEqual(dateCheckWithRequest, request?.startAt)
            || isEqual(dateCheckWithRequest, request?.endAt)
            || (isBefore(request?.startAt, dateCheckWithRequest) && isBefore(dateCheckWithRequest, request?.endAt))
          ) {
            isError = false;
          }
          /*
          *if checkIn or CheckOut and timekeeping not have then check of user request
          */
          // not check in but have check out         
          if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_MORNING
            && this.__isSameDay(request?.startAt, dateCheck)
            && isNotCheckIn
            && outAt
          ) {
            isNotCheckInButHaveLeave = !isNotCheckInButHaveLeave;
          }
          // not check out but have check in
          if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_AFTERNOON
            && this.__isSameDay(request?.startAt, dateCheck)
            && inAt
            && isNotCheckOut
          ) {
            isNotCheckOutButHaveLeave = !isNotCheckOutButHaveLeave;
          }
        }
      }

      const userInsert = user?.username;
      const inAtInsert = inAt ? format(new Date(inAt), 'dd-MM-yyyy hh:mm:ss') : '';
      const outAtInsert = outAt ? format(new Date(outAt), 'dd-MM-yyyy hh:mm:ss') : '';
      const timeInsert = !inAt && !outAt ? format(new Date(dateInsert), 'dd-MM-yyyy') : '';

      if (!isNotCheckInButHaveLeave && userInsert)
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.NOT_CHECK_IN));
      if (!isNotCheckOutButHaveLeave && userInsert)
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.NOT_CHECK_OUT));
      if (isTimekeeping === false && isError && userInsert)
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST));
    }
    return data;
  }

  async __addUserTimekeepingError(sheet: Worksheet, currentDate: Date) {
    let data = [];
    const userTimekeepings: { times: [{ inAt: Date, outAt: Date }], enroll: number }[] = [];
    const timekeeping = await this.repo.find();
    const users = await this.userRepository.find({ where: { isActive: true } });
    const requests = await this.requestRepository.find({ where: { type: RequestTypes.LEAVE } });
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const date = getDate(new Date());
    const month = getMonth(new Date()) + 1;
    const year = getYear(new Date());
    const arrBusinessDate = [];

    for (let i = new Date(startDate); i <= endDate; i.setDate(i.getDate() + 1)) {
      let day = i.getDay();
      if (day != DayOfWeek.SUN && day != DayOfWeek.SAT) {
        arrBusinessDate.push(new Date(i));
      }
    }

    sheet.columns = [
      { header: 'Account', key: 'username' },
      { header: 'Check in', key: 'inAt' },
      { header: 'Check out', key: 'outAt' },
      { header: 'Time', key: 'time' },
      { header: 'Type', key: 'type' },
    ];
    sheet.getColumn(1).width = 15;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 20;
    sheet.getColumn(4).width = 20;
    sheet.getColumn(5).width = 50;

    // group timekeeping with each user
    timekeeping.forEach(tk => {
      if (userTimekeepings.find(v => v?.enroll === tk?.enroll)?.enroll) {
        userTimekeepings.find(v => v?.enroll === tk?.enroll)?.times.push({ inAt: tk?.inAt, outAt: tk?.outAt });
      } else {
        userTimekeepings.push({ times: [{ inAt: tk?.inAt, outAt: tk?.outAt }], enroll: tk?.enroll })
      }
    });

    // check user timekeeping or leave request?
    for (const item of arrBusinessDate) {
      const dateCheck = new Date(format(item, 'yyyy-MM-dd 00:00:00'));
      const dateInsert = new Date(format(item, 'yyyy-MM-dd'));
      const params = { userTimekeepings, currentDate, dateCheck, item, dateInsert, users, requests };

      if (
        year === getYear(dateCheck)
        && month === getMonth(dateCheck) + 1
        && getDate(dateCheck) <= date
      ) {
        data = data.concat(this.__checkErrorTimekeeping(params));
      }
      if (month !== getMonth(dateCheck) + 1) {
        data = data.concat(this.__checkErrorTimekeeping(params));
      }
    }
    data.sort((data1, data2) => (data1?.username >= data2?.username ? 1 : -1));
    sheet.addRows(data);
  }

  async download(res: Response, date?: string) {
    const currentDate = new Date(date);
    const book = new Workbook();

    const sheetError = book.addWorksheet('Error');
    await this.__addUserTimekeepingError(sheetError, currentDate);

    const filename = `${currentDate.getMonth() + 1}_${currentDate.getFullYear()}_timekeeping_error.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }


  async getTimeKeepingInDay(param: any) {
    const username = param?.username;
    const date = param?.date;
    let result: { checkIn: string, checkOut: string } = { checkIn: '', checkOut: '' }
    if (username && date) {
      const timeKeepings = await this.repo.find({ where: { username: username } });
      timeKeepings.forEach(timeKeeping => {
        const dateKeeping = (timeKeeping?.inAt) ? timeKeeping.inAt : timeKeeping.outAt;
        const isHasKeeping = (dateKeeping && (this.__isSameDay(dateKeeping, date)));
        if (isHasKeeping) {
          const checkIn = (timeKeeping?.inAt) ? format(timeKeeping?.inAt, 'yyyy/MM/dd HH:mm:ss') : '';
          const checkOut = (timeKeeping?.outAt) ? format(timeKeeping?.outAt, 'yyyy/MM/dd HH:mm:ss') : '';
          result = { checkIn, checkOut };
        }
      })
    }
    return result;
  }

  _convertTime = (timeLeft: number, timeRight: number, isLunch: boolean) => {
    const time = timeLeft - timeRight;
    let sec = time / 1000;
    let min = Math.floor(sec / 60);
    sec = sec - min * 60;
    let hour = Math.floor(min / 60);
    min = min - hour * 60;
    const result = (isLunch ? hour - 1 : hour) + ':' + ((min < 10) ? `0${min}` : min) + ':' + ((sec < 10) ? `0${sec}` : sec);
    return result
  }

  async exportExcelTimeKeeping(sheet: Worksheet, currentDate: Date) {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear()
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const users = await this.userRepository.find();
    const timeKeepings = await this.repo.find();
    let totalTimeWorking = '';
    let tolalCong = 0;

    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Check in', key: 'inAt' },
      { header: 'Check out', key: 'outAt' },
      { header: 'Working times', key: 'time' },
    ];
    sheet.getColumn(1).width = 20;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 20;
    sheet.getColumn(4).width = 20;
    const _newRow = (account: string, inAt: string, outAt: string, date: Date, time: string, totalTimeWorking: string, tolalCong: number) => ({ account, inAt, outAt, date, time, totalTimeWorking, tolalCong });
    let rows = [];
    timeKeepings.forEach(timeKeeping => {
      const isInMonth = ((timeKeeping?.inAt && timeKeeping.inAt.getMonth() === month && timeKeeping.inAt.getFullYear() === year) || (timeKeeping?.outAt && timeKeeping.outAt.getMonth() === month && timeKeeping.outAt.getFullYear() === year))
      if (isInMonth) {
        const date = (timeKeeping?.inAt) ? timeKeeping.inAt : timeKeeping.outAt;
        const lunchStart = date ? new Date(date) : new Date(); lunchStart.setHours(12); lunchStart.setMinutes(0); lunchStart.setSeconds(0);
        const timeLunchStart = lunchStart.getTime();
        const lunchEnd = date ? new Date(date) : new Date(); lunchEnd.setHours(13); lunchEnd.setMinutes(0); lunchEnd.setSeconds(0);
        const timeLunchEnd = lunchEnd.getTime();
        let timeIn = new Date(timeKeeping?.inAt).getTime();
        let timeOut = new Date(timeKeeping?.outAt).getTime();
        let isLunch = false;
        let time = '';
        if (timeKeeping?.inAt && timeKeeping?.outAt) {
          if ((timeIn > timeLunchEnd && timeOut > timeLunchEnd) || (timeIn < timeLunchStart && timeOut < timeLunchStart)) {
            time = this._convertTime(timeOut, timeIn, isLunch)
          }
          if (timeIn < timeLunchStart && timeOut > timeLunchStart && timeOut < timeLunchEnd) {
            time = this._convertTime(timeLunchStart, timeIn, isLunch)
          }
          if (timeOut > timeLunchEnd && timeIn > timeLunchStart && timeIn < timeLunchEnd) {
            time = this._convertTime(timeOut, timeLunchEnd, isLunch)
          }
          if (timeIn < timeLunchStart && timeOut > timeLunchEnd) {
            isLunch = true;
            time = this._convertTime(timeOut, timeIn, isLunch)
          }
          totalTimeWorking += time;
        }
        const checkIn = (timeKeeping?.inAt) ? format(timeKeeping?.inAt, 'dd/MM/yyyy HH:mm:ss') : '';
        const checkOut = (timeKeeping?.outAt) ? format(timeKeeping?.outAt, 'dd/MM/yyyy HH:mm:ss') : '';
        rows.push(_newRow(timeKeeping?.username, checkIn, checkOut, date, time, totalTimeWorking, tolalCong));
      }
    })
    rows.sort((row1, row2) => (row1?.date?.getDate() >= row2?.date?.getDate() ? 1 : -1));
    rows.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  async downloadExcel(res: Response, date: string) {
    const currentDate = date ? new Date(date) : new Date();
    const month = currentDate.getMonth() + 1;
    const book = new Workbook();

    console.time('process => TimeKeeping');
    const sheet = book.addWorksheet(`Chấm công tháng ${month}`);
    await this.exportExcelTimeKeeping(sheet, currentDate);
    console.timeEnd('process => TimeKeeping');

    const filename = `${month}_${currentDate.getFullYear()}_allocation.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  async listTimekeeping(params?: GetTimeKeepingDTO) {
    const {username,company, inAt,department} = params
    const [users, companies] = await Promise.all([
      this.userRepository.find({ relations: ['department'] }),
      this.companyRepository.find()
      ])
    const currentDate = new Date(inAt);
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate)
    let filter:any = {}
    if(username){
      filter.username = Like(`%${username}%`)
    }
    let data = await this.repo.find({
      where: [
        { inAt: Between(startDate,endDate), ...filter },
        { outAt: Between(startDate,endDate), ...filter }
      ],
      order:{ inAt: 'DESC'}
    });
    let res = data?.map(timeKP => {
      const currentUser = users.find(user => user.id === timeKP.userId);
      const company = companies.find(company => company.id === currentUser?.department?.companyId)
        return ({
          ...timeKP,
          department: currentUser?.department?.name,
          company: company?.name
        })
    })
    if(company){
      res = res?.filter(c=> c?.company === company);
    }
    if(department){
      res =res?.filter(v=>v?.department === department)
    }
    return {
      total: res.length,
      data: res
    }
  }

  async getCurrentTimekeeping() {
    const data = await this.repo.find({select:['id','userId','inAt','outAt','username','enroll']})
    return {
      total: data.length,
      data
    }
  }
}
