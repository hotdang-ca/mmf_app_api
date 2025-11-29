import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/locals:
 *   get:
 *     tags:
 *       - Locals
 *     summary: Get all locals
 *     description: Retrieves all available locals
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Locals retrieved successfully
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
        const locals = await prisma.local.findMany();
        return NextResponse.json(locals, { status: 200 });
    } catch (error) {
        console.error('Get locals error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
