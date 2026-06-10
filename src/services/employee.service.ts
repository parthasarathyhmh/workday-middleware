import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EmployeeEntity } from 'src/entity/employee.entity';
import { Repository } from 'typeorm';

export interface CreateEmployeePayload {
  employee_name: string;
  employee_email: string;
  username: string;
  legacy_employee_id?: string;
  worker_id: string;
}

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(EmployeeEntity)
    private readonly employeeRepo: Repository<EmployeeEntity>,
  ) {}

  async findByEmail(employeeEmail: string) {
    return this.employeeRepo.findOne({
      where: { employee_email: employeeEmail },
    });
  }

  async findByWorkerId(workerId: string) {
    return this.employeeRepo.findOne({
      where: {
        worker_id: workerId,
      },
    });
  }

  async createEmployee(payload: CreateEmployeePayload) {
    return this.employeeRepo.save(this.employeeRepo.create(payload));
  }

  employeePayloadValidator(
    payload: Partial<CreateEmployeePayload> | undefined,
  ) {
    const requiredFields: (keyof CreateEmployeePayload)[] = [
      'employee_name',
      'employee_email',
      'username',
      'worker_id',
    ];

    const safePayload = payload ?? {};
    const missingFields = requiredFields.filter((field) => {
      const value = safePayload[field];
      return typeof value !== 'string' || value.trim().length === 0;
    });

    return {
      isValid: missingFields.length === 0,
      missingFields,
    };
  }
}
