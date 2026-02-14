import { IsString } from 'class-validator';

export class LinkAssetDto {
  @IsString()
  vehicleId!: string;

  @IsString()
  meterId!: string;
}
