import { Controller, Get, Post, Body, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import { Roles } from '../users/utils/roles.decorator';
import { UserRole } from '../entities/user.entity';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';
import { UseGuards } from '@nestjs/common';

@ApiTags('Wallet')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get(':userId/balance')
  @ApiOperation({ summary: 'Get wallet balance for user' })
  public getBalance(@Param('userId', new ParseUUIDPipe()) userId: string) {
    return this.walletService.getBalance(userId);
  }

  @Get(':userId/transactions')
  @ApiOperation({ summary: 'List recent coin transactions for user' })
  public listTransactions(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Query('limit') limit?: number,
  ) {
    return this.walletService.listTransactions(userId, Number(limit ?? 50));
  }

  @Post(':userId/adjust')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Admin adjust wallet balance (credit/debit)' })
  @ApiResponse({ status: 200, description: 'Balance adjusted' })
  public adjustBalance(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Body() body: { amount: number; reason?: string },
  ) {
    return this.walletService.adjustBalance({ userId, amount: Number(body.amount), reason: body.reason });
  }
}


