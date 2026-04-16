import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus, Delete, Param } from '@nestjs/common';
import { RecordsService } from './records.service';
import { CreateRecordDto, QueryRecordsDto } from './dto';

@Controller('records')
export class RecordsController {
  constructor(private readonly recordsService: RecordsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Body() createRecordDto: CreateRecordDto) {
    const record = await this.recordsService.create(createRecordDto);
    return {
      code: 200,
      msg: 'success',
      data: record,
    };
  }

  @Get()
  async findAll(@Query() query: QueryRecordsDto) {
    const result = await this.recordsService.findAll(query);
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    const success = await this.recordsService.delete(Number(id));
    return {
      code: success ? 200 : 404,
      msg: success ? 'success' : 'Record not found',
      data: null,
    };
  }

  @Get('stats/today')
  async getTodayStats(@Query('truckId') truckId?: string) {
    const stats = await this.recordsService.getTodayStats(truckId);
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('stats/month')
  async getMonthStats(@Query('truckId') truckId?: string) {
    const stats = await this.recordsService.getMonthStats(truckId);
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('stats/categories')
  async getCategoryStats(@Query('truckId') truckId?: string) {
    const stats = await this.recordsService.getCategoryStats(truckId);
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('stats/trend')
  async getMonthlyTrend(@Query('truckId') truckId?: string) {
    const stats = await this.recordsService.getMonthlyTrend(truckId);
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('trucks')
  async getTrucks() {
    const trucks = await this.recordsService.getTrucks();
    return {
      code: 200,
      msg: 'success',
      data: trucks,
    };
  }
}
