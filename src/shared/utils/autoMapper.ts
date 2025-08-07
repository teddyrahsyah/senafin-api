import { plainToClass, ClassConstructor } from 'class-transformer';

export class AutoMapper {
  static map<T, V>(cls: ClassConstructor<T>, plainObject: V): T {
    return plainToClass(cls, plainObject, { excludeExtraneousValues: true });
  }

  static mapArray<T, V>(cls: ClassConstructor<T>, plainArray: V[]): T[] {
    return plainArray.map(item => this.map(cls, item));
  }

  static mapPartial<T, V>(cls: ClassConstructor<T>, plainObject: Partial<V>): Partial<T> {
    return plainToClass(cls, plainObject, { 
      excludeExtraneousValues: true
    }) as Partial<T>;
  }
} 