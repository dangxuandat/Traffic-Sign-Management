import { Controller, Get } from '@nestjs/common';
import { Public } from '../users/utils/public.decorator';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';

@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
  ) {}

  @Public()
  @Get()
  @HealthCheck()
  public check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
    ]);
  }
}


