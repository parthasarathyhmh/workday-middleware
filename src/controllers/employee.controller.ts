import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt.guard';
import {
  CreateEmployeePayload,
  EmployeeService,
} from 'src/services/employee.service';
import { lokiLogger } from 'src/logger/loki.logger';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';

interface CreateEmployeeResponse {
  success: 'Y' | 'N';
  message: string;
}

@UseGuards(JwtAuthGuard)
@Controller('api/V1/employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createEmployee(
    @Body() body: Partial<CreateEmployeePayload>,
  ): Promise<CreateEmployeeResponse> {
    const validatedPayload =
      this.employeeService.employeePayloadValidator(body);

    if (!validatedPayload.isValid) {
      const message = `Missing required field(s): ${validatedPayload.missingFields.join(', ')}`;
      lokiLogger.log({
        level: 'error',
        message,
        status: 'N',
        api: LogApi.CREATE_EMPLOYEE,
        middleware: LogMiddleware.EMPLOYEE,
      });
      return { success: 'N', message };
    }

    try {
      const payload: CreateEmployeePayload = {
        employee_name: body.employee_name!.trim(),
        employee_email: body.employee_email!.trim().toLowerCase(),
        username: body.username!.trim(),
        legacy_employee_id: body?.legacy_employee_id?.trim(),
        worker_id: body.worker_id!.trim(),
      };

      const isEmailExists = await this.employeeService.findByEmail(
        payload.employee_email,
      );
      if (isEmailExists) {
        const message = `Employee email "${payload.employee_email}" already exists`;
        lokiLogger.log({
          level: 'error',
          message,
          status: 'N',
          api: LogApi.CREATE_EMPLOYEE,
          middleware: LogMiddleware.EMPLOYEE,
          employee_email: payload.employee_email,
        });
        return { success: 'N', message };
      }

      const isEmployeeExists = await this.employeeService.findByWorkerId(
        payload.worker_id,
      );
      if (isEmployeeExists) {
        const message = `Employee with worker_id "${payload.worker_id}" already exists`;
        lokiLogger.log({
          level: 'error',
          message,
          status: 'N',
          api: LogApi.CREATE_EMPLOYEE,
          middleware: LogMiddleware.EMPLOYEE,
          worker_id: payload.worker_id,
        });
        return { success: 'N', message };
      }

      await this.employeeService.createEmployee(payload);

      const message = 'Employee created successfully';
      lokiLogger.log({
        level: 'info',
        message,
        status: 'Y',
        api: LogApi.CREATE_EMPLOYEE,
        middleware: LogMiddleware.EMPLOYEE,
        employee_email: payload.employee_email,
        worker_id: payload.worker_id,
        legacy_employee_id: payload.legacy_employee_id,
      });
      return { success: 'Y', message };
    } catch (error) {
      const message =
        'Failed to create employee. Please verify employee table exists';
      lokiLogger.log({
        level: 'error',
        message: `${message}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        status: 'N',
        api: LogApi.CREATE_EMPLOYEE,
        middleware: LogMiddleware.EMPLOYEE,
      });
      return { success: 'N', message };
    }
  }
}
