import { Controller, Get, Post, Body, Param, Put, Delete, Query } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Profile } from './profile.entity';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  create(@Body() createProfileDto: CreateProfileDto): Promise<Profile> {
    return this.profileService.createProfile(createProfileDto);
  }

  @Get()
  findAll(): Promise<Profile[]> {
    return this.profileService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string): Promise<Profile> {
    return this.profileService.findById(id);
  }

  @Get('search')
  search(@Query('q') query: string): Promise<any> {
    return this.profileService.searchInElasticsearch(query);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateProfileDto: UpdateProfileDto): Promise<Profile> {
    return this.profileService.updateProfile(id, updateProfileDto);
  }

  @Delete(':id')
  delete(@Param('id') id: string): Promise<void> {
    return this.profileService.deleteProfile(id);
  }

  @Post('sync')
  async sync(): Promise<void> {
    await this.profileService.syncProfilesToElasticsearch();
  }
}