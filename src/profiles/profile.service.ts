import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ElasticsearchService } from '@nestjs/elasticsearch';
import { Profile } from './profile.entity';
import { Repository } from 'typeorm';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService implements OnModuleInit {
  constructor(
    @InjectRepository(Profile)
    private profilesRepository: Repository<Profile>,
    private readonly elasticsearchService: ElasticsearchService,
  ) {}

  async onModuleInit() {
    try {
      const indexExists = await this.elasticsearchService.indices.exists({
        index: 'profiles',
      });

      if (!indexExists) {
        await this.elasticsearchService.indices.create({
          index: 'profiles',
          mappings: {
            properties: {
              id: { type: 'keyword' },
              description: { type: 'text' },
              skills: { type: 'keyword' },
              position: { type: 'text' },
              experience: { type: 'integer' },
            },
          },
        });
        console.log('Индекс profiles создан с маппингом');
      } else {
        console.log('Индекс profiles уже существует');
      }
    } catch (error) {
      console.error('Ошибка при создании индекса profiles:', error);
      throw new Error('Не удалось создать индекс');
    }
  }

  async createProfile(dto: CreateProfileDto): Promise<Profile> {
    try {
      const profile = await this.profilesRepository.save(dto);

      await this.elasticsearchService.index({
        index: 'profiles',
        document: {
          id: profile.id,
          description: profile.description,
          skills: profile.skills,
          position: profile.position,
          experience: profile.experience,
        },
      });

      return profile;
    } catch (error) {
      console.error('Ошибка при индексации в Elasticsearch:', error);
      throw new Error('Не удалось создать профиль');
    }
  }

  async findAll(): Promise<Profile[]> {
    return this.profilesRepository.find();
  }

  async findById(id: string): Promise<Profile> {
    const profile = await this.profilesRepository.findOneBy({ id });
    if (!profile) {
      throw new NotFoundException(`Профиль с id ${id} не найден`);
    }
    return profile;
  }

  async searchInElasticsearch(query: string): Promise<any> {
    try {
      const response = await this.elasticsearchService.search({
        index: 'profiles',
        query: {
          multi_match: {
            query,
            fields: ['description', 'skills', 'position'],
          },
        },
      });

      return response.hits.hits.map((hit: any) => hit._source);
    } catch (error) {
      console.error('Ошибка поиска в Elasticsearch:', error);
      throw new Error('Не удалось выполнить поиск');
    }
  }

  async updateProfile(id: string, dto: UpdateProfileDto): Promise<Profile> {
    try {
        const profile = await this.findById(id);
        const mergeProfile = this.profilesRepository.merge(profile, dto);
        const updatedProfile = await this.profilesRepository.save(mergeProfile);
    const updateDoc: {
        description?: string;
        skills?: string[];
        position?: string;
        experience?: number;
    } = {};

        if (dto.description !== undefined) updateDoc.description = dto.description;
    if (dto.skills !== undefined) updateDoc.skills = dto.skills;
    if (dto.position !== undefined) updateDoc.position = dto.position;
    if (dto.experience !== undefined) updateDoc.experience = dto.experience;

    if (Object.keys(updateDoc).length > 0) {
        await this.elasticsearchService.update({
            index: 'profiles',
            id,
            doc: updateDoc,
        });
    }

    return updatedProfile;
    } catch (error) {
        // FIX: Re-throw NotFoundException to allow test assertion
        if (error instanceof NotFoundException) {
            throw error;
        }
        console.error('Ошибка обновления в Elasticsearch:', error);
        throw new Error('Не удалось обновить профиль');
    }
    }

  async deleteProfile(id: string): Promise<void> {
    try {
      const result = await this.profilesRepository.delete(id);
      if (result.affected === 0) {
        throw new NotFoundException(`Профиль с id ${id} не найден для удаления`);
      }

      await this.elasticsearchService.delete({
        index: 'profiles',
        id,
      });
    } catch (error) {
      // FIX: Re-throw NotFoundException to allow test assertion
      if (error instanceof NotFoundException) {
        throw error;
      }
      console.error('Ошибка удаления в Elasticsearch:', error);
      throw new Error('Не удалось удалить профиль');
    }
  }

  async syncProfilesToElasticsearch(): Promise<void> {
    try {
      const profiles = await this.profilesRepository.find();
      for (const profile of profiles) {
        await this.elasticsearchService.index({
          index: 'profiles',
          document: {
            id: profile.id,
            description: profile.description,
            skills: profile.skills,
            position: profile.position,
            experience: profile.experience,
          },
        });
      }
    } catch (error) {
      console.error('Ошибка синхронизации с Elasticsearch:', error);
      throw new Error('Не удалось синхронизировать профили');
    }
  }
}