import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/requests/document:
 *   post:
 *     tags:
 *       - Requests
 *     summary: Request document
 *     description: Creates a request for a specific document
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - documentId
 *             properties:
 *               documentId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the document to request
 *     responses:
 *       201:
 *         description: Document request created
 *       400:
 *         description: Document ID is required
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
        const { documentId } = await request.json();

        if (!documentId) {
            return NextResponse.json(
                { error: 'Document ID is required' },
                { status: 400 }
            );
        }

        // Note: In a real app we might validate documentId against a list of available documents
        // but here we assume the frontend sends a valid ID from the approved membership request.

        const newRequest = await prisma.request.create({
            data: {
                userId: user.userId,
                type: 'DOCUMENT',
                status: 'PENDING',
                payload: JSON.stringify({ documentId }),
            },
        });

        return NextResponse.json(
            {
                message: 'Document request queued.',
                request: newRequest,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Document request error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
