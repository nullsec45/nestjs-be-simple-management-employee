import { IsNotEmpty, IsString, IsEnum, IsOptional, IsDateString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender } from 'src/database/entities/employee.entity';

export class CreateEmployeeDto {
    @ApiProperty({
        example: 'Budi Santoso',
        description: 'Nama lengkap karyawan',
    })
    @IsNotEmpty()
    @IsString()
    @MaxLength(150)
    name: string;

    @ApiProperty({
        example: 'Software Engineer',
        description: 'Jabatan karyawan',
    })
    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    position: string;

    @ApiProperty({
        example: 'IT Development',
        description: 'Divisi tempat karyawan bekerja',
    })
    @IsNotEmpty()
    @IsString()
    @MaxLength(100)
    division: string;

    @ApiProperty({
        enum: Gender,
        example: Gender.MALE,
        description: 'Jenis Kelamin (L/P)',
    })
    @IsNotEmpty()
    @IsEnum(Gender, {
        message: 'Gender must be either L or P',
    })
    gender: Gender;

    @ApiProperty({
        example: '2024-01-25',
        description: 'Tanggal mulai bekerja (Format YYYY-MM-DD)',
    })
    @IsNotEmpty()
    @IsDateString()
    joinDate: string;

    @ApiPropertyOptional({
        example: '2025-01-25',
        description: 'Tanggal keluar/habis kontrak (Opsional)',
    })
    
    @IsOptional() 
    @IsDateString()
    resignDate?: string;
    @ApiProperty({
        example: 'Jl. Sudirman No. 1, Jakarta',
        description: 'Alamat lengkap karyawan',
    })
    @IsNotEmpty()
    @IsString()
    address: string;

    @ApiPropertyOptional({
        example: 'https://example.com/photo.jpg',
        description: 'URL Foto atau Path Foto (Opsional)',
    })
    @IsOptional()
    @IsString()
    photo?: string;
}