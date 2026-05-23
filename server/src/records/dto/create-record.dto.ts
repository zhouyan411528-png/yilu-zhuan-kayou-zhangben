export class CreateRecordDto {
  type?: 'income' | 'expense';
  amount?: number;
  category?: string;
  remark?: string;
  recordDate?: string;
  truckId?: string;
  truckPlateNumber?: string;
  userId?: string;
  income?: number;
  fuelCost?: number;
  tollCost?: number;
  repairCost?: number;
  fineCost?: number;
  otherCost?: number;
  startCity?: string;
  endCity?: string;
  mileage?: number;
  profit?: number;
  profitRate?: number;
  profitPerKm?: number;
  createdAt?: string;
}

export class QueryRecordsDto {
  page?: number = 1;
  pageSize?: number = 10;
  type?: 'income' | 'expense';
  keyword?: string;
  truckId?: string;
}
