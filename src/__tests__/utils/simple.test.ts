import bcrypt from 'bcryptjs';

describe('Simple Utils Test', () => {
  it('should hash password correctly', async () => {
    const password = 'testpassword';
    const hashedPassword = await bcrypt.hash(password, 12);
    
    expect(hashedPassword).toBeDefined();
    expect(typeof hashedPassword).toBe('string');
    expect(hashedPassword).not.toBe(password);
    
    const isMatch = await bcrypt.compare(password, hashedPassword);
    expect(isMatch).toBe(true);
  });

  it('should compare passwords correctly', async () => {
    const password = 'testpassword';
    const wrongPassword = 'wrongpassword';
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const isMatch = await bcrypt.compare(password, hashedPassword);
    const isWrongMatch = await bcrypt.compare(wrongPassword, hashedPassword);
    
    expect(isMatch).toBe(true);
    expect(isWrongMatch).toBe(false);
  });
}); 