import { POST } from './route';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';
import { NextResponse } from 'next/server';

jest.mock('@/lib/prisma', () => ({
    prisma: {
        request: {
            findFirst: jest.fn(),
            create: jest.fn(),
        },
    },
}));

jest.mock('@/lib/auth', () => ({
    getAuthenticatedUser: jest.fn(),
}));

describe('POST /api/requests/citizenship-card', () => {
    it('should return 401 if user is not authenticated', async () => {
        (getAuthenticatedUser as jest.Mock).mockReturnValue(null);
        const request = new Request('http://localhost/api/requests/citizenship-card', {
            method: 'POST',
        });
        const response = await POST(request);
        expect(response.status).toBe(401);
    });

    it('should return 400 if a pending request already exists', async () => {
        (getAuthenticatedUser as jest.Mock).mockReturnValue({ userId: 'user-1' });
        (prisma.request.findFirst as jest.Mock).mockResolvedValue({ id: 'req-1' });

        const request = new Request('http://localhost/api/requests/citizenship-card', {
            method: 'POST',
        });
        const response = await POST(request);
        expect(response.status).toBe(400);
        const json = await response.json();
        expect(json.error).toBe('A pending citizenship card request already exists');
    });

    it('should create a new request if none exists', async () => {
        (getAuthenticatedUser as jest.Mock).mockReturnValue({ userId: 'user-1' });
        (prisma.request.findFirst as jest.Mock).mockResolvedValue(null);
        (prisma.request.create as jest.Mock).mockResolvedValue({
            id: 'new-req',
            userId: 'user-1',
            type: 'CITIZENSHIP_CARD',
            status: 'PENDING',
        });

        const request = new Request('http://localhost/api/requests/citizenship-card', {
            method: 'POST',
        });
        const response = await POST(request);
        expect(response.status).toBe(201);
        const json = await response.json();
        expect(json.request.id).toBe('new-req');
    });
});
