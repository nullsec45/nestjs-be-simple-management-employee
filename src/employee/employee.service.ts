import { Injectable, InternalServerErrorException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { Employee } from 'src/database/entities/employee.entity';
import { PaginationDTO } from 'src/dto/pagination.dto';
import { Paginate } from 'src/utils/paginate';
import { ResponseData } from 'src/types/response';
import { responseValue, responseValueWithData } from 'src/utils/response';
import { FileUploadService } from 'src/common/file-upload.service';
import { isRecordNotFound } from 'src/utils/check-record';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
    private readonly fileUploadService: FileUploadService
  ) {}

  async findByName(name: string) {
    try {
      const data = await this.employeeRepository.findOne({
        where: { name: name }
      });
      return data;
    } catch {
      throw new InternalServerErrorException();
    }
  }

  async checkEmployeeExists(id: string) {
    try {
      const employee = await this.employeeRepository.findOne({
        where: { id }
      });
      return employee;
    } catch (error) {
      return error;
    }
  }

  async create(createEmployeeDto: CreateEmployeeDto, photoPath: string): Promise<ResponseData> {
    try {
      const findByName = await this.findByName(createEmployeeDto.name);

      if (findByName) {
        return responseValue(false, HttpStatus.CONFLICT, 'Employee with this name already exists');
      }

      const newEmployee = this.employeeRepository.create({
        ...createEmployeeDto,
        photo: photoPath
      });

      const savedEmployee = await this.employeeRepository.save(newEmployee);

      return responseValueWithData(true, HttpStatus.CREATED, 'Success Created Employee', savedEmployee);
    } catch (error) {
      return responseValue(false, HttpStatus.CONFLICT, error.message);
    }
  }

  async findAll(paginationDTO: PaginationDTO): Promise<ResponseData> {
    try {
      const { page, skip, take } = new Paginate({ ...paginationDTO });

      const employees = page 
        ? await this.employeeRepository.find({ skip, take }) 
        : await this.employeeRepository.find();

      if (employees.length <= 0) {
        return responseValue(false, HttpStatus.NOT_FOUND, 'Data Employees Not Found');
      }

      return responseValueWithData(true, HttpStatus.OK, 'Success Get Data Employees', employees);
    } catch (error) {
      return responseValue(false, HttpStatus.CONFLICT, error.message);
    }
  }

  async findOne(id: string): Promise<ResponseData> {
    try {
      const employee = await this.checkEmployeeExists(id);

      if (isRecordNotFound(employee)) {
        return responseValue(false, HttpStatus.NOT_FOUND, 'Employee Not Found');
      }

      return responseValueWithData(true, HttpStatus.OK, 'Success Get Employee', employee);
    } catch (error) {
      return responseValue(false, HttpStatus.CONFLICT, error.message);
    }
  }

  async update(id: string, updateEmployeeDto: UpdateEmployeeDto, photoPath: string): Promise<ResponseData> {
    try {
      const employee = await this.checkEmployeeExists(id);

      if (isRecordNotFound(employee)) {
        if (photoPath) {
            await this.fileUploadService.handleFileDelete(photoPath);
        }
        return responseValue(false, HttpStatus.NOT_FOUND, 'Employee Not Found');
      }

      const record: any = {
        ...updateEmployeeDto
      };

      if (photoPath !== undefined) {
        record.photo = photoPath;
        if (employee.photo) {
          await this.fileUploadService.handleFileDelete(employee.photo);
        }
      }

      await this.employeeRepository.update(id, record);
      
      const updatedEmployee = await this.employeeRepository.findOne({ where: { id } });

      return responseValueWithData(true, HttpStatus.OK, 'Success Update Employee', updatedEmployee);
    } catch (error) {
      return responseValue(false, HttpStatus.CONFLICT, error.message);
    }
  }

  async remove(id: string) {
    try {
      const employee = await this.checkEmployeeExists(id);

      if (isRecordNotFound(employee)) {
        return responseValue(false, HttpStatus.NOT_FOUND, 'Employee Not Found');
      }

      if (employee.photo) {
        await this.fileUploadService.handleFileDelete(employee.photo);
      }

      await this.employeeRepository.delete(id);

      return responseValue(false, HttpStatus.OK, 'Success Delete Employee');
    } catch (error) {
      return responseValue(false, HttpStatus.CONFLICT, error.message);
    }
  }
}