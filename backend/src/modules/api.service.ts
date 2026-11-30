import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from './database.service';
import { AuthUser } from './jwt-auth.guard';
import { CreateClaimDto, CreateContributionDto, ReviewClaimDto } from './api.dto';

@Injectable()
export class ApiService {
  constructor(private readonly db: DatabaseService) {}

  async household(user: AuthUser) {
    const result = await this.db.query(
      `SELECT m.*, json_agg(json_build_object('id_personne', p.id_personne, 'nom', p.nom,
         'telephone', p.telephone, 'lien_avec_responsable', p.lien_avec_responsable)) AS personnes
       FROM menage m JOIN personne p ON p.id_menage = m.id_menage
       WHERE m.id_menage = $1 GROUP BY m.id_menage`, [user.householdId],
    );
    if (!result.rowCount) throw new NotFoundException('Ménage introuvable.');
    return result.rows[0];
  }

  async contributions(user: AuthUser) {
    const result = await this.db.query(
      `SELECT c.*, COALESCE(SUM(p.montant) FILTER (WHERE p.statut = 'CONFIRME'), 0)::bigint AS montant_paye
       FROM cotisation c LEFT JOIN paiement p ON p.id_cotisation = c.id_cotisation
       WHERE c.id_menage = $1 GROUP BY c.id_cotisation ORDER BY c.date_creation DESC`, [user.householdId],
    );
    return result.rows;
  }

  async createClaim(user: AuthUser, dto: CreateClaimDto) {
    const result = await this.db.query(
      `INSERT INTO demande_aide (id_menage, id_personne_concernee, id_comite, type_evenement, montant_demande)
       SELECT m.id_menage, $2,
         (SELECT c.id_comite FROM comite c WHERE c.localite = m.localite AND c.actif = TRUE LIMIT 1),
         $3, $4
       FROM menage m WHERE m.id_menage = $1 RETURNING *`,
      [user.householdId, dto.id_personne_concernee, dto.type_evenement, dto.montant_demande ?? null],
    );
    const claim = result.rows[0];
    await this.db.query(
      `INSERT INTO historique_demande (id_demande, id_compte, statut, commentaire)
       VALUES ($1, $2, 'SOUMISE', 'Demande créée depuis l’application')`, [claim.id_demande, user.sub],
    );
    return claim;
  }

  async createContribution(user: AuthUser, dto: CreateContributionDto) {
    if (user.role !== 'ADMIN') throw new ForbiddenException('Rôle administrateur requis.');
    const result = await this.db.query(
      `INSERT INTO cotisation (id_menage, montant_du, date_echeance)
       VALUES ($1, $2, $3) RETURNING *`,
      [dto.id_menage, dto.montant_du, dto.date_echeance ?? null],
    );
    return result.rows[0];
  }

  async claims(user: AuthUser) {
    const result = await this.db.query(
      `SELECT d.*, json_agg(json_build_object('statut', h.statut, 'commentaire', h.commentaire,
         'date_evenement', h.date_evenement) ORDER BY h.date_evenement) FILTER (WHERE h.id_evenement IS NOT NULL) AS historique
       FROM demande_aide d LEFT JOIN historique_demande h ON h.id_demande = d.id_demande
       WHERE d.id_menage = $1 GROUP BY d.id_demande ORDER BY d.date_creation DESC`, [user.householdId],
    );
    return result.rows;
  }

  async reviewClaim(user: AuthUser, claimId: string, dto: ReviewClaimDto) {
    if (!['RELAIS', 'ADMIN'].includes(user.role)) throw new ForbiddenException('Rôle relais requis.');
    const result = await this.db.transaction(async (client) => {
      const current = await client.query(
        'SELECT * FROM demande_aide WHERE id_demande = $1 FOR UPDATE', [claimId],
      );
      if (!current.rowCount) throw new NotFoundException('Demande introuvable.');
      if (user.role !== 'ADMIN') {
        const membership = await client.query(
          `SELECT 1 FROM membre_comite WHERE id_comite = $1 AND id_personne = $2 AND actif = TRUE`,
          [current.rows[0].id_comite, user.personId],
        );
        if (!membership.rowCount) throw new ForbiddenException('Tu ne fais pas partie du comité chargé de cette demande.');
      }
      const updated = await client.query(
        'UPDATE demande_aide SET statut = $1 WHERE id_demande = $2 RETURNING *', [dto.statut, claimId],
      );
      await client.query(
        'INSERT INTO historique_demande (id_demande, id_compte, statut, commentaire) VALUES ($1, $2, $3, $4)',
        [claimId, user.sub, dto.statut, dto.commentaire ?? null],
      );
      return updated.rows[0];
    });
    return result;
  }

  async createManualPayment(user: AuthUser, cotisationId: string) {
    const due = await this.db.query(
      `SELECT id_cotisation, montant_du FROM cotisation WHERE id_cotisation = $1 AND id_menage = $2`,
      [cotisationId, user.householdId],
    );
    if (!due.rowCount) throw new NotFoundException('Cotisation introuvable.');
    const payment = await this.db.query(
      `INSERT INTO paiement (id_cotisation, prestataire, cle_idempotence, montant, statut)
       VALUES ($1, 'MANUAL', $2, $3, 'INITIE') RETURNING id_paiement, montant, statut, date_creation`,
      [cotisationId, randomUUID(), due.rows[0].montant_du],
    );
    return { ...payment.rows[0], message: 'Paiement créé en mode manuel; aucun transfert réel n’a été déclenché.' };
  }
}
