import { AutoMapper } from '../autoMapper';
import { plainToClass } from 'class-transformer';

// Test DTO class
class TestDto {
  id!: string;
  name!: string;
  email!: string;
  createdAt!: Date;

  constructor(partial: Partial<TestDto>) {
    Object.assign(this, partial);
  }
}

describe('AutoMapper', () => {
  describe('map', () => {
    it('should map plain object to DTO instance', () => {
      const plainObject = {
        id: 'test-id',
        name: 'Test User',
        email: 'test@example.com',
        createdAt: new Date(),
      };

      const result = AutoMapper.map(plainObject, TestDto);

      expect(result).toBeInstanceOf(TestDto);
      expect(result.id).toBe(plainObject.id);
      expect(result.name).toBe(plainObject.name);
      expect(result.email).toBe(plainObject.email);
      expect(result.createdAt).toEqual(plainObject.createdAt);
    });

    it('should map array of plain objects to DTO instances', () => {
      const plainObjects = [
        {
          id: 'test-id-1',
          name: 'Test User 1',
          email: 'test1@example.com',
          createdAt: new Date(),
        },
        {
          id: 'test-id-2',
          name: 'Test User 2',
          email: 'test2@example.com',
          createdAt: new Date(),
        },
      ];

      const result = AutoMapper.mapArray(plainObjects, TestDto);

      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(TestDto);
      expect(result[1]).toBeInstanceOf(TestDto);
      expect(result[0].id).toBe(plainObjects[0].id);
      expect(result[1].id).toBe(plainObjects[1].id);
    });

    it('should handle empty array', () => {
      const result = AutoMapper.mapArray([], TestDto);

      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });

    it('should handle null and undefined values', () => {
      const plainObject = {
        id: 'test-id',
        name: null,
        email: undefined,
        createdAt: new Date(),
      };

      const result = AutoMapper.map(plainObject, TestDto);

      expect(result).toBeInstanceOf(TestDto);
      expect(result.id).toBe(plainObject.id);
      expect(result.name).toBeNull();
      expect(result.email).toBeUndefined();
    });
  });

  describe('mapPartial', () => {
    it('should map partial object to DTO instance', () => {
      const partialObject = {
        name: 'Test User',
        email: 'test@example.com',
      };

      const result = AutoMapper.mapPartial(partialObject, TestDto);

      expect(result).toBeInstanceOf(TestDto);
      expect(result.name).toBe(partialObject.name);
      expect(result.email).toBe(partialObject.email);
      expect(result.id).toBeUndefined();
      expect(result.createdAt).toBeUndefined();
    });

    it('should handle empty partial object', () => {
      const result = AutoMapper.mapPartial({}, TestDto);

      expect(result).toBeInstanceOf(TestDto);
      expect(result.id).toBeUndefined();
      expect(result.name).toBeUndefined();
      expect(result.email).toBeUndefined();
      expect(result.createdAt).toBeUndefined();
    });
  });

  describe('mapWithOptions', () => {
    it('should map with custom options', () => {
      const plainObject = {
        id: 'test-id',
        name: 'Test User',
        email: 'test@example.com',
        createdAt: new Date(),
        extraField: 'should be ignored',
      };

      const result = AutoMapper.mapWithOptions(plainObject, TestDto, {
        excludeExtraneousValues: true,
      });

      expect(result).toBeInstanceOf(TestDto);
      expect(result.id).toBe(plainObject.id);
      expect(result.name).toBe(plainObject.name);
      expect(result.email).toBe(plainObject.email);
      expect(result.createdAt).toEqual(plainObject.createdAt);
      // extraField should be excluded
      expect((result as any).extraField).toBeUndefined();
    });
  });

  describe('mapArrayWithOptions', () => {
    it('should map array with custom options', () => {
      const plainObjects = [
        {
          id: 'test-id-1',
          name: 'Test User 1',
          email: 'test1@example.com',
          createdAt: new Date(),
          extraField: 'should be ignored',
        },
        {
          id: 'test-id-2',
          name: 'Test User 2',
          email: 'test2@example.com',
          createdAt: new Date(),
          extraField: 'should be ignored',
        },
      ];

      const result = AutoMapper.mapArrayWithOptions(plainObjects, TestDto, {
        excludeExtraneousValues: true,
      });

      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(TestDto);
      expect(result[1]).toBeInstanceOf(TestDto);
      expect((result[0] as any).extraField).toBeUndefined();
      expect((result[1] as any).extraField).toBeUndefined();
    });
  });
}); 