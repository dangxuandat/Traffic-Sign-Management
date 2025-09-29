import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { SignType, SignCategory } from '../entities/sign-type.entity';
import { TrafficSign } from '../entities/traffic-sign.entity';
import { SearchTrafficSignsDto } from './dto/search-traffic-signs.dto';

@Injectable()
export class TrafficSignsService {
  constructor(
    @InjectRepository(SignType)
    private readonly signTypeRepository: Repository<SignType>,
    @InjectRepository(TrafficSign)
    private readonly trafficSignRepository: Repository<TrafficSign>,
  ) {}

  async findAllSignTypes(): Promise<SignType[]> {
    return await this.signTypeRepository.find({
      order: { category: 'ASC', name: 'ASC' },
    });
  }

  async findSignTypesByCategory(category: SignCategory): Promise<SignType[]> {
    return await this.signTypeRepository.find({
      where: { category },
      order: { name: 'ASC' },
    });
  }

  async findSignTypeById(id: string): Promise<SignType | null> {
    return await this.signTypeRepository.findOne({ where: { id } });
  }

  async searchTrafficSigns(searchDto: SearchTrafficSignsDto): Promise<TrafficSign[]> {
    const { latitude, longitude, radius = 5, signTypeId, category, search } = searchDto;
    const radiusMeters = radius * 1000;

    let query = this.trafficSignRepository
      .createQueryBuilder('trafficSign')
      .leftJoinAndSelect('trafficSign.signType', 'signType')
      .where('trafficSign.status = :status', { status: 'active' })
      .andWhere(
        `ST_DWithin(
          trafficSign.location::geography,
          ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography,
          :radius
        )`,
        { latitude, longitude, radius: radiusMeters }
      );

    if (signTypeId) {
      query = query.andWhere('trafficSign.signType.id = :signTypeId', { signTypeId });
    }

    if (category) {
      query = query.andWhere('signType.category = :category', { category });
    }

    if (search) {
      query = query.andWhere(
        '(LOWER(signType.name) LIKE LOWER(:search) OR LOWER(signType.description) LIKE LOWER(:search))',
        { search: `%${search}%` }
      );
    }

    return await query
      .orderBy(
        `ST_Distance(
          trafficSign.location::geography,
          ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography
        )`,
        'ASC'
      )
      .getMany();
  }

  async findTrafficSignById(id: string): Promise<TrafficSign | null> {
    return await this.trafficSignRepository.findOne({
      where: { id, status: 'active' },
      relations: ['signType'],
    });
  }

  async getSignTypeStatistics(): Promise<{
    totalSignTypes: number;
    categoryCounts: Record<SignCategory, number>;
    totalTrafficSigns: number;
  }> {
    const [totalSignTypes, signTypes, totalTrafficSigns] = await Promise.all([
      this.signTypeRepository.count(),
      this.signTypeRepository.find(),
      this.trafficSignRepository.count({ where: { status: 'active' } }),
    ]);

    const categoryCounts = signTypes.reduce((acc, signType) => {
      acc[signType.category] = (acc[signType.category] || 0) + 1;
      return acc;
    }, {} as Record<SignCategory, number>);

    return {
      totalSignTypes,
      categoryCounts,
      totalTrafficSigns,
    };
  }
}
