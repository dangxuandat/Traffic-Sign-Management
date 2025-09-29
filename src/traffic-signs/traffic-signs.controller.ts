import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ValidationPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { TrafficSignsService } from './traffic-signs.service';
import { SearchTrafficSignsDto } from './dto/search-traffic-signs.dto';
import { SignCategory } from '../entities/sign-type.entity';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../users/utils/jwt-auth.guard';

@ApiTags('Traffic Signs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('traffic-signs')
export class TrafficSignsController {
  constructor(private readonly trafficSignsService: TrafficSignsService) {}

  @Get('sign-types')
  @ApiOperation({ summary: 'Get all sign types' })
  @ApiResponse({ status: 200, description: 'List of all sign types' })
  async findAllSignTypes(@Query('category') category?: SignCategory) {
    if (category) {
      return await this.trafficSignsService.findSignTypesByCategory(category);
    }
    return await this.trafficSignsService.findAllSignTypes();
  }

  @Get('sign-types/:id')
  @ApiOperation({ summary: 'Get sign type by ID' })
  @ApiResponse({ status: 200, description: 'Sign type found' })
  @ApiResponse({ status: 404, description: 'Sign type not found' })
  async findSignTypeById(@Param('id') id: string) {
    return await this.trafficSignsService.findSignTypeById(id);
  }

  @Post('search')
  @ApiOperation({ summary: 'Search traffic signs by location and filters' })
  @ApiResponse({ status: 200, description: 'List of matching traffic signs' })
  @ApiResponse({ status: 400, description: 'Bad request' })
  async searchTrafficSigns(
    @Body(ValidationPipe) searchDto: SearchTrafficSignsDto,
  ) {
    return await this.trafficSignsService.searchTrafficSigns(searchDto);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find traffic signs near a location (GET version)' })
  @ApiResponse({ status: 200, description: 'List of nearby traffic signs' })
  @ApiQuery({ name: 'latitude', type: 'number', description: 'Latitude coordinate' })
  @ApiQuery({ name: 'longitude', type: 'number', description: 'Longitude coordinate' })
  @ApiQuery({ name: 'radius', type: 'number', required: false, description: 'Search radius in kilometers (default: 5)' })
  @ApiQuery({ name: 'signTypeId', type: 'string', required: false, description: 'Filter by sign type ID' })
  @ApiQuery({ name: 'category', enum: SignCategory, required: false, description: 'Filter by sign category' })
  @ApiQuery({ name: 'search', type: 'string', required: false, description: 'Search by sign name or description' })
  async findTrafficSignsNearby(
    @Query('latitude') latitude: number,
    @Query('longitude') longitude: number,
    @Query('radius') radius?: number,
    @Query('signTypeId') signTypeId?: string,
    @Query('category') category?: SignCategory,
    @Query('search') search?: string,
  ) {
    const searchDto: SearchTrafficSignsDto = {
      latitude: Number(latitude),
      longitude: Number(longitude),
      radius: radius ? Number(radius) : 5,
      signTypeId,
      category,
      search,
    };
    return await this.trafficSignsService.searchTrafficSigns(searchDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get traffic sign by ID' })
  @ApiResponse({ status: 200, description: 'Traffic sign found' })
  @ApiResponse({ status: 404, description: 'Traffic sign not found' })
  async findTrafficSignById(@Param('id') id: string) {
    return await this.trafficSignsService.findTrafficSignById(id);
  }

  @Get('statistics/overview')
  @ApiOperation({ summary: 'Get sign type and traffic sign statistics' })
  @ApiResponse({ status: 200, description: 'Statistics overview' })
  async getStatistics() {
    return await this.trafficSignsService.getSignTypeStatistics();
  }
}
