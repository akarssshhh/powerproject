import { Body, Controller, Post } from '@nestjs/common';
import { LinkAssetDto } from './dto/link-asset.dto';
import { AssetsService } from './assets.service';

@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post('link')
  async linkAsset(@Body() payload: LinkAssetDto): Promise<{ vehicleId: string; meterId: string }> {
    return this.assetsService.link(payload);
  }
}
