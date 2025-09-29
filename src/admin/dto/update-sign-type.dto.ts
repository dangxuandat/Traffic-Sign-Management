import { PartialType } from '@nestjs/mapped-types';
import { CreateSignTypeDto } from './create-sign-type.dto';

export class UpdateSignTypeDto extends PartialType(CreateSignTypeDto) {}
