import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { DatabaseService } from './database.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ApiController } from './api.controller';
import { ApiService } from './api.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: Number(config.get<string>('JWT_EXPIRES_IN') ?? 28800) },
      }),
    }),
  ],
  controllers: [AuthController, ApiController, HealthController],
  providers: [DatabaseService, AuthService, ApiService, JwtAuthGuard],
})
export class AppModule {}

@Controller('health')
export class HealthController {
  @Get() health() { return { status: 'ok' }; }
}
