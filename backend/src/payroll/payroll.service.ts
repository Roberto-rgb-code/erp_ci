import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './employee.entity';
import { Payroll } from './payroll.entity';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(Employee)
    private empRepo: Repository<Employee>,
    @InjectRepository(Payroll)
    private payrollRepo: Repository<Payroll>,
  ) {}

  // Employees
  findAllEmployees() {
    return this.empRepo.find({ order: { name: 'ASC' } });
  }

  findOneEmployee(id: string) {
    return this.empRepo.findOne({ where: { id } });
  }

  createEmployee(data: Partial<Employee>) {
    const emp = this.empRepo.create(data);
    return this.empRepo.save(emp);
  }

  updateEmployee(id: string, data: Partial<Employee>) {
    return this.empRepo
      .update(id, data as object)
      .then(() => this.findOneEmployee(id));
  }

  removeEmployee(id: string) {
    return this.empRepo.delete(id);
  }

  // Payrolls
  findAllPayrolls() {
    return this.payrollRepo.find({
      relations: ['employee'],
      order: { periodYear: 'DESC', periodMonth: 'DESC' },
    });
  }

  findOnePayroll(id: string) {
    return this.payrollRepo.findOne({
      where: { id },
      relations: ['employee'],
    });
  }

  createPayroll(data: Partial<Payroll>) {
    const net =
      Number(data.baseSalary || 0) +
      Number(data.bonuses || 0) -
      Number(data.deductions || 0);
    const payroll = this.payrollRepo.create({ ...data, netPay: net });
    return this.payrollRepo.save(payroll);
  }

  updatePayroll(id: string, data: Partial<Payroll>) {
    return this.payrollRepo
      .findOne({ where: { id } })
      .then((p) => {
        if (!p) throw new Error('Payroll not found');
        const base = data.baseSalary ?? p.baseSalary;
        const bonuses = data.bonuses ?? p.bonuses;
        const deductions = data.deductions ?? p.deductions;
        return this.payrollRepo.update(id, {
          ...data,
          netPay: Number(base) + Number(bonuses) - Number(deductions),
        });
      })
      .then(() => this.findOnePayroll(id));
  }

  removePayroll(id: string) {
    return this.payrollRepo.delete(id);
  }
}
