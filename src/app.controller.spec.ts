import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './entities/user.entity';

describe('AppController', () => {
  let appController: AppController;

  const mockUser: User = {
    userId: 1,
    username: 'testuser',
    email: 'test@example.com',
    passwordHash: 'hash',
    role: 'user',
    reputation: 100,
    expertiseLevel: 5,
    coinBalance: 50,
    createdAt: new Date(),
    updatedAt: new Date(),
    submissions: [],
    votes: [],
    adminActions: [],
    coinTransactions: [],
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(appController.getHello()).toBe('Hello World!');
    });
  });

  describe('profile', () => {
    it('should return user profile data', () => {
      const result = appController.getProfile(mockUser);
      
      expect(result.message).toBe('This is a protected route');
      expect(result.user.userId).toBe(1);
      expect(result.user.username).toBe('testuser');
      expect(result.user.email).toBe('test@example.com');
      expect(result.user.coinBalance).toBe(50);
    });

    it('should not include password hash', () => {
      const result = appController.getProfile(mockUser);
      
      expect(result.user).not.toHaveProperty('passwordHash');
    });
  });
});
