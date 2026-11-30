import { IsIn, IsInt, IsOptional, IsString, Length, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateClaimDto {
  @Type(() => Number) @IsInt() @Min(1) id_personne_concernee!: number;
  @IsIn(['HOSPITALISATION', 'MATERNITE', 'CLIMAT']) type_evenement!: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) montant_demande?: number;
}

export class ReviewClaimDto {
  @IsIn(['EN_EXAMEN', 'VALIDEE', 'REFUSEE']) statut!: string;
  @IsOptional() @IsString() @Length(0, 1000) commentaire?: string;
}

export class CreateContributionDto {
  @Type(() => Number) @IsInt() @Min(1) id_menage!: number;
  @Type(() => Number) @IsInt() @Min(1) montant_du!: number;
  @IsOptional() @IsString() date_echeance?: string;
}
