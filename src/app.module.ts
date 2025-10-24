import { Module } from '@nestjs/common';
import { ProfileModule } from './profiles/profile.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ElasticsearchModule } from '@nestjs/elasticsearch';
import { Profile } from './profiles/profile.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: '127.0.0.1',
      port: 5432,
      username: 'postgres',
      password: 'e2g0o0r6',
      database: 'profiles_db',
      entities: [Profile],
      synchronize: false,
    }),
    ElasticsearchModule.register({
      node: 'http://localhost:9200',
    }),
    ProfileModule,
  ],
})
export class AppModule {}
