import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const WEBHOOK_API_KEY = process.env.WEBHOOK_API_KEY || 'default-webhook-key';

/**
 * @swagger
 * /api/webhooks/documents:
 *   post:
 *     tags:
 *       - Webhooks
 *     summary: Post document
 *     description: Creates a new document for a local (admin only)
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - localId
 *               - title
 *               - postDate
 *             properties:
 *               localId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the local
 *               title:
 *                 type: string
 *                 description: Document title
 *               postDate:
 *                 type: string
 *                 format: date-time
 *                 description: Document post date
 *     responses:
 *       201:
 *         description: Document created successfully
 *       400:
 *         description: localId, title, and postDate are required
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Local not found
 *       500:
 *         description: Internal server error
 */
export async function POST(request: Request) {
    const apiKey = request.headers.get('x-api-key');

    if (apiKey !== WEBHOOK_API_KEY) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { localId, title, postDate } = await request.json();

        if (!localId || !title || !postDate) {
            return NextResponse.json(
                { error: 'localId, title, and postDate are required' },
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

        const document = await prisma.document.create({
            data: {
                localId,
                title,
                postDate: new Date(postDate),
            },
        });

        return NextResponse.json(document, { status: 201 });
    } catch (error) {
        console.error('Post document error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
