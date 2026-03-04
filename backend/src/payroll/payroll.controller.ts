import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { PayrollService } from './payroll.service';

@Controller('payroll')
export class PayrollController {
  constructor(private readonly service: PayrollService) {}

  @Get('employees')
  findAllEmployees() {
    return this.service.findAllEmployees();
  }

  @Get('employees/:id')
  findOneEmployee(@Param('id') id: string) {
    return this.service.findOneEmployee(id);
  }

  @Post('employees')
  createEmployee(@Body() body: Record<string, unknown>) {
    return this.service.createEmployee(body);
  }

  @Put('employees/:id')
  updateEmployee(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.service.updateEmployee(id, body);
  }

  @Delete('employees/:id')
  removeEmployee(@Param('id') id: string) {
    return this.service.removeEmployee(id);
  }

  @Get()
  findAllPayrolls() {
    return this.service.findAllPayrolls();
  }

  @Get(':id')
  findOnePayroll(@Param('id') id: string) {
    return this.service.findOnePayroll(id);
  }

  @Post()
  createPayroll(@Body() body: Record<string, unknown>) {
    return this.service.createPayroll(body);
  }

  @Put(':id')
  updatePayroll(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.service.updatePayroll(id, body);
  }

  @Delete(':id')
  removePayroll(@Param('id') id: string) {
    return this.service.removePayroll(id);
  }
}
