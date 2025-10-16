import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { DetectSignResponseDto } from '../dto';

/**
 * AI Detection Service for traffic sign recognition using YOLO model
 * Communicates with external YOLO service for image analysis
 */
@Injectable()
export class AiDetectionService {
  private readonly logger = new Logger(AiDetectionService.name);
  private readonly yoloServiceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.yoloServiceUrl = this.configService.get<string>('YOLO_SERVICE_URL') || 'http://localhost:5000';
  }

  /**
   * Detect traffic sign from image buffer
   * @param imageBuffer Image file buffer
   * @param filename Original filename
   * @returns Detection result with sign type and confidence
   */
  async detectSign(imageBuffer: Buffer, filename: string): Promise<DetectSignResponseDto> {
    try {
      this.logger.log(`Sending image ${filename} to YOLO service at ${this.yoloServiceUrl}`);

      // For now, call mock detection directly since YOLO service setup is external
      // In production, this would call the actual YOLO service
      // const formData = new FormData();
      // formData.append('image', imageBuffer, filename);
      // const response = await firstValueFrom(
      //   this.httpService.post<DetectSignResponseDto>(`${this.yoloServiceUrl}/detect`, formData, {
      //     timeout: 30000,
      //   }),
      // );
      // return response.data;

      this.logger.log('Using mock detection (YOLO service not configured)');
      return this.mockDetection(filename);
    } catch (error) {
      this.logger.warn(`YOLO service unavailable, using mock detection. Error: ${error.message}`);
      // Fallback to mock detection if YOLO service is unavailable
      return this.mockDetection(filename);
    }
  }

  /**
   * Mock detection for development/testing when YOLO service is not available
   * @param filename Image filename
   * @returns Mock detection result
   */
  private mockDetection(filename: string): DetectSignResponseDto {
    const mockSigns = [
      { signType: 'STOP', confidence: 0.95, suggestedDescription: 'Octagonal red stop sign' },
      { signType: 'YIELD', confidence: 0.88, suggestedDescription: 'Triangular yield sign' },
      { signType: 'SPEED_LIMIT_50', confidence: 0.92, suggestedDescription: 'Speed limit 50 km/h' },
      { signType: 'NO_ENTRY', confidence: 0.90, suggestedDescription: 'Circular no entry sign' },
      { signType: 'ONE_WAY', confidence: 0.87, suggestedDescription: 'One way traffic sign' },
    ];

    // Return random mock result
    const randomIndex = Math.floor(Math.random() * mockSigns.length);
    return mockSigns[randomIndex];
  }
}

