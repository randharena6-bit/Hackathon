import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { DatabaseService } from './database.service';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService, private readonly jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const existing = await this.db.query('SELECT 1 FROM compte WHERE telephone_connexion = $1', [dto.telephone]);
    if (existing.rowCount) throw new ConflictException('Ce téléphone est déjà associé à un compte.');
    const passwordHash = await bcrypt.hash(dto.password, 12);
    try {
      const user = await this.db.transaction(async (client) => {
        const household = await client.query(
          'INSERT INTO menage (nom, localite) VALUES ($1, $2) RETURNING id_menage', [dto.nom, dto.localite],
        );
        const person = await client.query(
          'INSERT INTO personne (id_menage, nom, telephone, lien_avec_responsable) VALUES ($1, $2, $3, $4) RETURNING id_personne',
          [household.rows[0].id_menage, dto.nom, dto.telephone, 'RESPONSABLE'],
        );
        const account = await client.query(
          'INSERT INTO compte (id_personne, telephone_connexion, password_hash, role_application) VALUES ($1, $2, $3, $4) RETURNING id_compte, role_application',
          [person.rows[0].id_personne, dto.telephone, passwordHash, 'ADHERENT'],
        );
        return { accountId: account.rows[0].id_compte, personId: person.rows[0].id_personne,
          householdId: household.rows[0].id_menage, role: account.rows[0].role_application };
      });
      return this.issueToken(user);
    } catch (error: any) {
      if (error?.code === '23505') throw new ConflictException('Ce téléphone est déjà associé à un compte.');
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const result = await this.db.query(
      `SELECT c.id_compte, c.password_hash, c.role_application, p.id_personne, p.id_menage
       FROM compte c JOIN personne p ON p.id_personne = c.id_personne
       WHERE c.telephone_connexion = $1 AND c.actif = TRUE`, [dto.telephone],
    );
    const account = result.rows[0];
    if (!account?.password_hash || !(await bcrypt.compare(dto.password, account.password_hash))) {
      throw new UnauthorizedException('Téléphone ou mot de passe incorrect.');
    }
    return this.issueToken({ accountId: account.id_compte, personId: account.id_personne,
      householdId: account.id_menage, role: account.role_application });
  }

  private issueToken(user: { accountId: string; personId: string; householdId: string; role: string }) {
    const payload = { sub: String(user.accountId), personId: String(user.personId),
      householdId: String(user.householdId), role: user.role };
    return this.jwt.signAsync(payload).then((accessToken) => ({ accessToken, tokenType: 'Bearer' }));
  }
}
