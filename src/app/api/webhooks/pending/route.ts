import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const WEBHOOK_API_KEY = process.env.WEBHOOK_API_KEY || 'default-webhook-key';

/**
 * @swagger
 * /api/webhooks/pending:
 *   get:
 *     tags:
 *       - Webhooks
 *     summary: Get pending requests
 *     description: Retrieves all pending requests with user information (admin only)
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Pending requests retrieved successfully
 *       401:
 *         description: Unauthorized - Invalid API key
 *       500:
 *         description: Internal server error
 */
export async function GET(request: Request) {
    const apiKey = request.headers.get('x-api-key');

    if (apiKey !== WEBHOOK_API_KEY) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const pendingRequests = await prisma.request.findMany({
            where: { status: 'PENDING' },
            orderBy: { createdAt: 'asc' },
            include: {
                user: {
                    select: {
                        email: true,
                        profile: true,
                    },
                },
            },
        });

        return NextResponse.json(pendingRequests, { status: 200 });
    } catch (error) {
        console.error('Get pending requests error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
