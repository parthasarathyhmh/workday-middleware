import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EmployeeEntity } from 'src/entity/employee.entity';
import {
  decryptEmployeeRow,
  encryptEmployeeRow,
  employeeSearchHash,
} from 'src/utils/employee-encryption.utils';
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
    const normalizedEmail = employeeEmail.trim().toLowerCase();
    const employee = await this.employeeRepo.findOne({
      where: {
        employee_email_hash: employeeSearchHash(
          'employee_email',
          normalizedEmail,
        ),
      },
    });
    if (employee) {
      decryptEmployeeRow(employee as unknown as Record<string, unknown>);
    }
    return employee;
  }

  async findByUsername(username: string) {
    const employee = await this.employeeRepo.findOne({
      where: {
        username_hash: employeeSearchHash('username', username),
      },
    });
    if (employee) {
      decryptEmployeeRow(employee as unknown as Record<string, unknown>);
    }
    return employee;
  }

  async findByWorkerId(workerId: string) {
    const employee = await this.employeeRepo.findOne({
      where: {
        worker_id: workerId,
      },
    });
    if (employee) {
      decryptEmployeeRow(employee as unknown as Record<string, unknown>);
    }
    return employee;
  }

  async deleteByEmail(employeeEmail: string) {
    const normalizedEmail = employeeEmail.trim().toLowerCase();
    const result = await this.employeeRepo.delete({
      employee_email_hash: employeeSearchHash(
        'employee_email',
        normalizedEmail,
      ),
    });
    return result.affected ?? 0;
  }

  async createEmployee(payload: CreateEmployeePayload) {
    const row = { ...payload } as Record<string, unknown>;
    encryptEmployeeRow(row);
    return this.employeeRepo.save(
      this.employeeRepo.create(row as unknown as CreateEmployeePayload),
    );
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
