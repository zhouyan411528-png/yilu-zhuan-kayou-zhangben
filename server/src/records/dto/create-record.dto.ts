export class CreateRecordDto {
  type: 'income' | 'expense';
  amount: number;
  category: string;
  remark?: string;
  recordDate?: string;
  truckId?: string;
  truckPlateNumber?: string;
}

export class QueryRecordsDto {
  page?: number = 1;
  pageSize?: number = 10;
  type?: 'income' | 'expense';
  keyword?: string;
  truckId?: string;
}
