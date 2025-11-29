import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/requests/citizenship-card:
 *   post:
 *     tags:
 *       - Requests
 *     summary: Request citizenship card
 *     description: Creates a request for a citizenship card. Only one pending request is allowed per user
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       201:
 *         description: Citizenship card request created
 *       400:
 *         description: A pending citizenship card request already exists
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export async function POST(request: Request) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        // Check if there is already a pending request
        const existingRequest = await prisma.request.findFirst({
            where: {
                userId: user.userId,
                type: 'CITIZENSHIP_CARD',
                status: 'PENDING',
            },
        });

        if (existingRequest) {
            return NextResponse.json(
                { error: 'A pending citizenship card request already exists' },
                { status: 400 }
            );
        }

        const newRequest = await prisma.request.create({
            data: {
                userId: user.userId,
                type: 'CITIZENSHIP_CARD',
                status: 'PENDING',
            },
        });

        return NextResponse.json(
            {
                message: 'Citizenship card request queued. This process may take a few days.',
                request: newRequest,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Citizenship request error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
