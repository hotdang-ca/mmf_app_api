import { hashPassword, comparePassword, generateToken, verifyToken } from './auth';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

jest.mock('jsonwebtoken');
jest.mock('bcryptjs');

describe('Auth Utilities', () => {
    describe('hashPassword', () => {
        it('should hash the password', async () => {
            (bcrypt.hash as jest.Mock).mockResolvedValue('hashed_password');
            const result = await hashPassword('password');
            expect(bcrypt.hash).toHaveBeenCalledWith('password', 10);
            expect(result).toBe('hashed_password');
        });
    });

    describe('comparePassword', () => {
        it('should return true if passwords match', async () => {
            (bcrypt.compare as jest.Mock).mockResolvedValue(true);
            const result = await comparePassword('password', 'hash');
            expect(bcrypt.compare).toHaveBeenCalledWith('password', 'hash');
            expect(result).toBe(true);
        });

        it('should return false if passwords do not match', async () => {
            (bcrypt.compare as jest.Mock).mockResolvedValue(false);
            const result = await comparePassword('password', 'hash');
            expect(result).toBe(false);
        });
    });

    describe('generateToken', () => {
        it('should generate a JWT token', () => {
            (jwt.sign as jest.Mock).mockReturnValue('token');
            const result = generateToken('user-id');
            expect(jwt.sign).toHaveBeenCalledWith({ userId: 'user-id' }, expect.any(String), { expiresIn: '7d' });
            expect(result).toBe('token');
        });
    });

    describe('verifyToken', () => {
        it('should verify the token and return payload', () => {
            (jwt.verify as jest.Mock).mockReturnValue({ userId: 'user-id' });
            const result = verifyToken('token');
            expect(jwt.verify).toHaveBeenCalledWith('token', expect.any(String));
            expect(result).toEqual({ userId: 'user-id' });
        });

        it('should return null if verification fails', () => {
            (jwt.verify as jest.Mock).mockImplementation(() => {
                throw new Error('Invalid token');
            });
            const result = verifyToken('token');
            expect(result).toBeNull();
        });
    });
});
