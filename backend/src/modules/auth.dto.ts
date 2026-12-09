import { IsString, Length, Matches } from 'class-validator';

// Code secret à 4 chiffres (maquette Ma-Hery, écran Connexion).
const PIN = /^[0-9]{4}$/;

export class RegisterDto {
  @IsString() @Length(2, 120) nom!: string;
  @IsString() @Matches(/^\+?[0-9]{9,15}$/) telephone!: string;
  @IsString() @Matches(PIN, { message: 'Le code secret doit contenir 4 chiffres.' }) password!: string;
  @IsString() @Length(2, 100) localite!: string;
}

export class LoginDto {
  @IsString() @Matches(/^\+?[0-9]{9,15}$/) telephone!: string;
  @IsString() @Matches(PIN, { message: 'Le code secret doit contenir 4 chiffres.' }) password!: string;
}
