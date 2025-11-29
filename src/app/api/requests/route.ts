import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/requests:
 *   get:
 *     tags:
 *       - Requests
 *     summary: Get all user requests
 *     description: Retrieves all requests for the authenticated user, ordered by creation date (newest first)
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Requests retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export async function GET(request: Request) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const requests = await prisma.request.findMany({
            where: { userId: user.userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json(requests, { status: 200 });
    } catch (error) {
        console.error('Get requests error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
