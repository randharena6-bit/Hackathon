import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiService } from './api.service';
import { CreateClaimDto, CreateContributionDto, ReviewClaimDto } from './api.dto';
import { AuthRequest, JwtAuthGuard } from './jwt-auth.guard';
import { Req } from '@nestjs/common';

@Controller()
@UseGuards(JwtAuthGuard)
export class ApiController {
  constructor(private readonly api: ApiService) {}

  @Get('households/me') household(@Req() req: AuthRequest) { return this.api.household(req.user); }
  @Get('contributions') contributions(@Req() req: AuthRequest) { return this.api.contributions(req.user); }
  @Post('contributions') createContribution(@Req() req: AuthRequest, @Body() dto: CreateContributionDto) {
    return this.api.createContribution(req.user, dto);
  }
  @Post('claims') createClaim(@Req() req: AuthRequest, @Body() dto: CreateClaimDto) { return this.api.createClaim(req.user, dto); }
  @Get('claims') claims(@Req() req: AuthRequest) { return this.api.claims(req.user); }
  @Post('claims/:id/review') review(@Req() req: AuthRequest, @Param('id') id: string, @Body() dto: ReviewClaimDto) {
    return this.api.reviewClaim(req.user, id, dto);
  }
  @Post('payments/contributions/:id') createPayment(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.api.createManualPayment(req.user, id);
  }
}
