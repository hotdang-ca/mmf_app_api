import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/requests/join-local:
 *   post:
 *     tags:
 *       - Requests
 *     summary: Request local membership
 *     description: Creates a request to join a local
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - localId
 *             properties:
 *               localId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the local to join
 *     responses:
 *       201:
 *         description: Local membership request created
 *       400:
 *         description: Local ID is required
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Local not found
 *       500:
 *         description: Internal server error
 */
export async function POST(request: Request) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { localId } = await request.json();

        if (!localId) {
            return NextResponse.json(
                { error: 'Local ID is required' },
                { status: 400 }
            );
        }

        // Verify local exists
        const local = await prisma.local.findUnique({
            where: { id: localId },
        });

        if (!local) {
            return NextResponse.json(
                { error: 'Local not found' },
                { status: 404 }
            );
        }

        const newRequest = await prisma.request.create({
            data: {
                userId: user.userId,
                type: 'LOCAL_MEMBERSHIP',
                status: 'PENDING',
                payload: JSON.stringify({ localId, localName: local.name }),
            },
        });

        return NextResponse.json(
            {
                message: 'Local membership request queued.',
                request: newRequest,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Join local request error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
