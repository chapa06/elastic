import { DataSource } from 'typeorm';
import { Profile } from './profile.entity';
import { fakerRU as faker } from '@faker-js/faker';

async function seedDatabase() {
  const AppDataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'e2g0o0r6',
    database: 'profiles_db',
    entities: [Profile],
    synchronize: false,
  });

  try {
    await AppDataSource.initialize();
    console.log('Database connected');

    const profileRepository = AppDataSource.getRepository(Profile);

    // Список возможных навыков на русском
    const skillPool = [
      'JavaScript',
      'Python',
      'Java',
      'SQL',
      'TypeScript',
      'Go',
      'PHP',
      'C++',
      'Ruby',
      'DevOps',
      'Тестирование',
      'Анализ данных',
    ];

    // Explicitly type the profiles array
    const profiles: Profile[] = [];

    for (let i = 0; i < 1000; i++) {
      const profile = new Profile();
      profile.description = faker.lorem.sentence(); // Генерация описания на русском
      profile.skills = [
        skillPool[Math.floor(Math.random() * skillPool.length)],
        skillPool[Math.floor(Math.random() * skillPool.length)],
        skillPool[Math.floor(Math.random() * skillPool.length)],
      ].filter((v, i, a) => a.indexOf(v) === i); // Уникальные навыки
      profile.position = faker.person.jobTitle(); // Должность на русском
      profile.experience = faker.number.int({ min: 1, max: 20 });

      profiles.push(profile);
    }

    await profileRepository.save(profiles, { chunk: 100 });
    console.log('1000 profiles inserted successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    await AppDataSource.destroy();
    console.log('Database connection closed');
  }
}

seedDatabase();