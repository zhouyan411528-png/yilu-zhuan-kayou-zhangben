import { Controller, Get, Post, Body, Query, HttpCode, HttpStatus } from '@nestjs/common';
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

  @Get('stats/today')
  async getTodayStats() {
    const stats = await this.recordsService.getTodayStats();
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('stats/month')
  async getMonthStats() {
    const stats = await this.recordsService.getMonthStats();
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('stats/categories')
  async getCategoryStats() {
    const stats = await this.recordsService.getCategoryStats();
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }

  @Get('stats/trend')
  async getMonthlyTrend() {
    const stats = await this.recordsService.getMonthlyTrend();
    return {
      code: 200,
      msg: 'success',
      data: stats,
    };
  }
}
