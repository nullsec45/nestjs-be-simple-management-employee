import { Module } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { EmployeeController } from './employee.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity';
import { FileUploadService } from 'src/common/file-upload.service';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports:[
    TypeOrmModule.forFeature([Employee]),
     MulterModule.registerAsync({
      imports:[ConfigModule],
      inject:[ConfigService],
      useFactory:(configService:ConfigService) => ({
          storage:diskStorage({
          destination:configService.get<string>('PATH_FILE_FOOD'),
            filename:(req,file,cb) => {
              const filename=`${Date.now()}_${file.originalname}`;
              cb(null, filename);
            }
          })
      })
    })
  ],
  controllers: [EmployeeController],
  providers: [EmployeeService, FileUploadService],
})
export class EmployeeModule {}
