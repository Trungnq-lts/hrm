import { HolidayType } from '@Constant/holiday';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';

export const holiday: ConfigHolidayEntity[] = [
  {
    startAt: new Date('2022/01/01 00:00:00'),
    endAt: new Date('2022/01/01 23:59:59'),
    type: HolidayType.HOLIDAY,
    description: 'Tết dương lịch',
  },
  {
    startAt: new Date('2022/01/31 00:00:00'),
    endAt: new Date('2022/02/06 23:59:59'),
    type: HolidayType.HOLIDAY,
    description: 'Tết Nguyên Đán',
  },
  {
    startAt: new Date('2022/04/10 00:00:00'),
    endAt: new Date('2022/04/10 23:59:59'),
    type: HolidayType.HOLIDAY,
    description: 'Giỗ tổ Hùng Vương',
  },
  {
    startAt: new Date('2022/04/11 00:00:00'),
    endAt: new Date('2022/04/11 23:59:59'),
    type: HolidayType.COMPENSATORY_HOLIDAY,
    description: 'Nghỉ bù giỗ tổ Hùng Vương',
  },
  {
    startAt: new Date('2022/04/30 00:00:00'),
    endAt: new Date('2022/05/01 23:59:59'),
    type: HolidayType.HOLIDAY,
    description: '30/4 - 1/5',
  },
  {
    startAt: new Date('2022/05/02 00:00:00'),
    endAt: new Date('2022/05/03 23:59:59'),
    type: HolidayType.COMPENSATORY_HOLIDAY,
    description: 'Nghỉ bù 30/4 - 1/5',
  },
  {
    startAt: new Date('2022/09/01 00:00:00'),
    endAt: new Date('2022/09/02 23:59:59'),
    type: HolidayType.HOLIDAY,
    description: 'Quốc Khánh',
  },
];
