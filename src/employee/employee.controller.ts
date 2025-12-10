import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Patch, 
  Param, 
  Delete,
  UseInterceptors, 
  UploadedFile, 
  Res,
  Query,
  UseGuards
} from '@nestjs/common';
import { Response } from 'express';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { PaginationDTO } from 'src/dto/pagination.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from 'src/common/file-upload.service';
import { ApiTags, ApiResponse, ApiBody, ApiOperation, ApiConsumes, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { AuthenticatedGuard } from 'src/auth/authenticated.guard';

@ApiTags('Employees')
@ApiBearerAuth()
@UseGuards(AuthenticatedGuard)
@UseGuards(JwtAuthGuard)
@Controller('employees')
export class EmployeeController {
  constructor(
    private readonly employeesService: EmployeeService,
    private readonly fileUploadService: FileUploadService
  ) {}

  @ApiBody({
    description: 'Request body create employee',
    type: CreateEmployeeDto
  })
  @Post()
  @ApiOperation({ summary: 'Create Employee with photo' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Success Create Employee'
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request'
  })
  @ApiResponse({
    status: 409,
    description: 'Employee already exists'
  })
  @UseInterceptors(FileInterceptor('photo'))
  async create(
    @Body() createEmployeeDto: CreateEmployeeDto,
    @Res() response: Response,
    @UploadedFile() file: Express.Multer.File
  ) {
    let photoPath = null;

    if (file) {
        const fileData = await this.fileUploadService.handleFileUpload(file);
        
        if (!fileData.status) {
            return response.status(fileData.statusCode).json(fileData);
        }
        photoPath = fileData.data.data;
    }

    const createEmployee = await this.employeesService.create(createEmployeeDto, photoPath);
    return response.status(createEmployee.statusCode).json(createEmployee);
  }

  @ApiResponse({
    status: 200,
    description: 'Get all data employees'
  })
  @Get()
  async findAll(@Query() paginationDTO: PaginationDTO, @Res() response: Response) {
    const employees = await this.employeesService.findAll(paginationDTO);
    return response.status(employees.statusCode).json(employees);
  }

  @ApiResponse({
    status: 200,
    description: 'Get detail employee by id'
  })
  @ApiResponse({
    status: 404,
    description: 'Employee not found'
  })
  @Get(':id')
  async findOne(@Param('id') id: string, @Res() response: Response) {
    const employee = await this.employeesService.findOne(id);
    return response.status(employee.statusCode).json(employee);
  }

  @ApiBody({
      description: 'Request body update employee',
      type: UpdateEmployeeDto
  })
  @Patch(':id')
  @ApiOperation({ summary: 'Update Employee with photo' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 200,
    description: 'Success Update Employee'
  })
  @ApiResponse({
    status: 404,
    description: 'Employee Not Found'
  })
  @UseInterceptors(FileInterceptor('photo'))
  async update(
    @Param('id') id: string, 
    @Body() updateEmployeeDto: UpdateEmployeeDto,
    @Res() response: Response,
    @UploadedFile() file: Express.Multer.File
  ) {
    let photoPath = undefined;

    if(file){
      const fileData = await this.fileUploadService.handleFileUpload(file);

      if(!fileData.status){
        return response.status(fileData.statusCode).json(fileData);
      }

      photoPath = fileData.data.data;
    }

    const updateEmployee = await this.employeesService.update(id, updateEmployeeDto, photoPath);
    return response.status(updateEmployee.statusCode).json(updateEmployee);
  }

  @Delete(':id')
  @ApiResponse({
    status: 200,
    description: 'Success Delete Employee'
  })
  @ApiResponse({
    status: 404,
    description: 'Employee Not Found'
  })
  async remove(@Param('id') id: string, @Res() response: Response) {
    const deleteEmployee = await this.employeesService.remove(id);
    return response.status(deleteEmployee.statusCode).json(deleteEmployee);
  }
}