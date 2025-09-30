import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(@InjectRepository(Notification) private readonly repo: Repository<Notification>) {}

  public async list(userId: string, page = 1, pageSize = 20) {
    const take = Math.min(Math.max(pageSize, 1), 100);
    const skip = (Math.max(page, 1) - 1) * take;
    const [items, total] = await this.repo.findAndCount({
      where: { user: { id: userId } as any },
      order: { createdAt: 'DESC' },
      take,
      skip,
    });
    return { items, total, page, pageSize: take };
  }

  public async markRead(userId: string, id: string) {
    const n = await this.repo.findOne({ where: { id, user: { id: userId } as any } });
    if (!n) return { ok: true };
    n.isRead = true;
    await this.repo.save(n);
    return { ok: true };
  }
}


