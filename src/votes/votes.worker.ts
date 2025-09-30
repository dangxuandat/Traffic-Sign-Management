import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { VotesService } from './votes.service';

@Injectable()
export class VotesWorker implements OnModuleInit {
  private readonly logger = new Logger(VotesWorker.name);

  constructor(private readonly votesService: VotesService) {}

  onModuleInit() {
    // Run once on boot
    this.safeRun();
    // Then hourly
    const oneHourMs = 60 * 60 * 1000;
    setInterval(() => this.safeRun(), oneHourMs);
  }

  private async safeRun() {
    try {
      const updated = await this.votesService.applyThresholds();
      if (updated > 0) {
        this.logger.log(`Applied thresholds to ${updated} submissions`);
      }
    } catch (err) {
      this.logger.error('Error applying vote thresholds', (err as Error).stack);
    }
  }
}


