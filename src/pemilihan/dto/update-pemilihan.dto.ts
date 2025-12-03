import { PartialType } from '@nestjs/swagger';
import { CreatePemilihanDto } from './create-pemilihan.dto';

export class UpdatePemilihanDto extends PartialType(CreatePemilihanDto) {}
