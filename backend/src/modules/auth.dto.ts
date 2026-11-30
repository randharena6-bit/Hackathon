import { IsString, Length, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsString() @Length(2, 120) nom!: string;
  @IsString() @Matches(/^\+?[0-9]{9,15}$/) telephone!: string;
  @IsString() @MinLength(8) password!: string;
  @IsString() @Length(2, 100) localite!: string;
}

export class LoginDto {
  @IsString() @Matches(/^\+?[0-9]{9,15}$/) telephone!: string;
  @IsString() @MinLength(8) password!: string;
}
