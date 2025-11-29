import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/locals/{localId}/documents:
 *   get:
 *     tags:
 *       - Locals
 *     summary: Get local documents
 *     description: Retrieves all documents for a specific local, ordered by post date (newest first)
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: localId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Local ID
 *     responses:
 *       200:
 *         description: Documents retrieved successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export async function GET(
    request: Request,
    { params }: { params: Promise<{ localId: string }> }
) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { localId } = await params;

    try {
        const documents = await prisma.document.findMany({
            where: { localId },
            orderBy: { postDate: 'desc' },
        });

        return NextResponse.json(documents, { status: 200 });
    } catch (error) {
        console.error('Get local documents error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
