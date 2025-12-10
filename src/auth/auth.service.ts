import { Injectable, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm'; 
import { Repository } from 'typeorm'; 
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { User } from 'src/database/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ResponseData } from 'src/types/response';
import { responseValue, responseValueWithData } from 'src/utils/response';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>, 
        private jwtService: JwtService,
    ) {}

    async validateUser(email: string, password: string): Promise<any> {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) return null;

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return null;

        const { password: _p, ...safeUser } = user;
        return safeUser;
    }

    async register(registerDto: RegisterDto): Promise<ResponseData> {
        try {
            const totalUserWithSameEmail = await this.userRepository.count({
                where: { email: registerDto.email }
            });

            if (totalUserWithSameEmail > 0) {
                return responseValue(false, HttpStatus.CONFLICT, 'Account with this email already exists');
            }

            const totalUserWithSameUsername = await this.userRepository.count({
                where: { username: registerDto.username } 
            });

            if (totalUserWithSameUsername > 0) {
                return responseValue(false, HttpStatus.CONFLICT, 'Account with this username already exists');
            }

            const hashedPassword = await bcrypt.hash(registerDto.password, 10);

            const newUser = this.userRepository.create({
                ...registerDto,
                password: hashedPassword,
            });
            
            await this.userRepository.save(newUser);

            return responseValue(true, HttpStatus.CREATED, 'Successfully register');
        } catch (error) {
            return responseValue(false, HttpStatus.INTERNAL_SERVER_ERROR, error.message);
        }
    }

    async login(loginDto: LoginDto) {
        try {
            const user = await this.userRepository.findOne({
                where: [
                    { email: loginDto.username },
                    { username: loginDto.username }
                ]
            });

            if (!user) {
                return responseValue(false, HttpStatus.UNAUTHORIZED, 'Username or password is invalid');
            }

            const isPasswordValid = await bcrypt.compare(
                loginDto.password,
                user.password,
            );

            if (!isPasswordValid) {
                return responseValue(false, HttpStatus.UNAUTHORIZED, 'Username or password is invalid');
            }

            const payload = { id: user.id };
            const accessToken = this.jwtService.sign(payload, {
                secret: process.env.JWT_SECRET,
                expiresIn: '1h'
            });

            // Format Tanggal (Tidak berubah dari kode asli)
            const expiry = new Date(Date.now() + 60 * 60 * 1000);
            const fmt = new Intl.DateTimeFormat('sv-SE', {
                timeZone: 'Asia/Jakarta',
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit',
                hour12: false,
            });

            const jakarta = fmt.format(expiry).replace(' ', 'T'); 
            const tokenExpiredAt = `${jakarta}+07:00`;

            return responseValueWithData(true, HttpStatus.OK, 'Successfully Login.', {
                accessToken: accessToken,
                tokenExpiredAt: tokenExpiredAt,
            });
        } catch (error) {
            return responseValue(false, HttpStatus.CONFLICT, error.message);
        }
    }
}