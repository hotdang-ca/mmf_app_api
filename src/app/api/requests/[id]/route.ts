import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/requests/{id}:
 *   get:
 *     tags:
 *       - Requests
 *     summary: Get single request
 *     description: Retrieves a specific request by ID. Users can only access their own requests
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Request ID
 *     responses:
 *       200:
 *         description: Request retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Not user's request
 *       404:
 *         description: Request not found
 *       500:
 *         description: Internal server error
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    try {
        const requestItem = await prisma.request.findUnique({
            where: { id },
        });

        if (!requestItem) {
            return NextResponse.json({ error: 'Request not found' }, { status: 404 });
        }

        if (requestItem.userId !== user.userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
        }

        return NextResponse.json(requestItem, { status: 200 });
    } catch (error) {
        console.error('Get request error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
