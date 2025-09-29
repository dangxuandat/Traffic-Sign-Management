import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SignType, SignCategory } from '../entities/sign-type.entity';
import { TrafficSign, DataSourceType } from '../entities/traffic-sign.entity';
import { CreateSignTypeDto } from './dto/create-sign-type.dto';
import { UpdateSignTypeDto } from './dto/update-sign-type.dto';
import { CreateTrafficSignDto } from './dto/create-traffic-sign.dto';
import { UpdateTrafficSignDto } from './dto/update-traffic-sign.dto';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(SignType)
    private readonly signTypeRepository: Repository<SignType>,
    @InjectRepository(TrafficSign)
    private readonly trafficSignRepository: Repository<TrafficSign>,
  ) {}

  // Sign Type CRUD operations
  async createSignType(createSignTypeDto: CreateSignTypeDto): Promise<SignType> {
    const signType = this.signTypeRepository.create(createSignTypeDto);
    return await this.signTypeRepository.save(signType);
  }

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

  async findSignTypeById(id: string): Promise<SignType> {
    const signType = await this.signTypeRepository.findOne({ where: { id } });
    if (!signType) {
      throw new NotFoundException(`Sign type with ID ${id} not found`);
    }
    return signType;
  }

  async updateSignType(id: string, updateSignTypeDto: UpdateSignTypeDto): Promise<SignType> {
    const signType = await this.findSignTypeById(id);
    Object.assign(signType, updateSignTypeDto);
    return await this.signTypeRepository.save(signType);
  }

  async deleteSignType(id: string): Promise<void> {
    const signType = await this.findSignTypeById(id);
    await this.signTypeRepository.remove(signType);
  }

  // Traffic Sign CRUD operations
  async createTrafficSign(createTrafficSignDto: CreateTrafficSignDto): Promise<TrafficSign> {
    const { signTypeId, location, source = DataSourceType.ADMIN, osmFeatureId } = createTrafficSignDto;
    
    // Verify sign type exists
    await this.findSignTypeById(signTypeId);
    
    const trafficSign = this.trafficSignRepository.create({
      signType: { id: signTypeId } as SignType,
      location: `POINT(${location.longitude} ${location.latitude})`,
      source,
      osmFeatureId,
    });
    
    return await this.trafficSignRepository.save(trafficSign);
  }

  async findAllTrafficSigns(): Promise<TrafficSign[]> {
    return await this.trafficSignRepository.find({
      relations: ['signType'],
      where: { status: 'active' },
      order: { createdAt: 'DESC' },
    });
  }

  async findTrafficSignById(id: string): Promise<TrafficSign> {
    const trafficSign = await this.trafficSignRepository.findOne({
      where: { id },
      relations: ['signType'],
    });
    if (!trafficSign) {
      throw new NotFoundException(`Traffic sign with ID ${id} not found`);
    }
    return trafficSign;
  }

  async updateTrafficSign(id: string, updateTrafficSignDto: UpdateTrafficSignDto): Promise<TrafficSign> {
    const trafficSign = await this.findTrafficSignById(id);
    
    if (updateTrafficSignDto.signTypeId) {
      await this.findSignTypeById(updateTrafficSignDto.signTypeId);
      trafficSign.signType = { id: updateTrafficSignDto.signTypeId } as SignType;
    }
    
    if (updateTrafficSignDto.location) {
      trafficSign.location = `POINT(${updateTrafficSignDto.location.longitude} ${updateTrafficSignDto.location.latitude})`;
    }
    
    if (updateTrafficSignDto.source) {
      trafficSign.source = updateTrafficSignDto.source;
    }
    
    if (updateTrafficSignDto.osmFeatureId !== undefined) {
      trafficSign.osmFeatureId = updateTrafficSignDto.osmFeatureId;
    }
    
    return await this.trafficSignRepository.save(trafficSign);
  }

  async deleteTrafficSign(id: string): Promise<void> {
    const trafficSign = await this.findTrafficSignById(id);
    trafficSign.status = 'removed';
    await this.trafficSignRepository.save(trafficSign);
  }

  // Geo search operations
  async findTrafficSignsNearby(
    latitude: number,
    longitude: number,
    radiusKm: number = 5,
    signTypeId?: string,
  ): Promise<TrafficSign[]> {
    const radiusMeters = radiusKm * 1000;
    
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
      )
      .orderBy(
        `ST_Distance(
          trafficSign.location::geography,
          ST_SetSRID(ST_MakePoint(:longitude, :latitude), 4326)::geography
        )`,
        'ASC'
      );

    if (signTypeId) {
      query = query.andWhere('trafficSign.signType.id = :signTypeId', { signTypeId });
    }

    return await query.getMany();
  }

  async findTrafficSignsByType(signTypeId: string): Promise<TrafficSign[]> {
    return await this.trafficSignRepository.find({
      where: { 
        signType: { id: signTypeId },
        status: 'active' 
      },
      relations: ['signType'],
      order: { createdAt: 'DESC' },
    });
  }
}
