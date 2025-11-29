import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthenticatedUser } from '@/lib/auth';

/**
 * @swagger
 * /api/user/profile:
 *   get:
 *     tags:
 *       - User Profile
 *     summary: Get user profile
 *     description: Retrieves the authenticated user's profile, citizenship, requested documents, and roles
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
export async function GET(request: Request) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const userData = await prisma.user.findUnique({
            where: { id: user.userId },
            include: {
                profile: true,
                citizenship: true,
                requestedDocuments: {
                    include: {
                        document: true,
                        local: true,
                    },
                },
                roles: {
                    include: {
                        local: true,
                    },
                },
            },
        });

        if (!userData) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json(
            {
                ...(userData.profile || {}),
                citizenship: userData.citizenship,
                requestedDocuments: userData.requestedDocuments,
                roles: userData.roles,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error('Get profile error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

/**
 * @swagger
 * /api/user/profile:
 *   put:
 *     tags:
 *       - User Profile
 *     summary: Update user profile
 *     description: Updates the authenticated user's profile information
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstName
 *               - lastName
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               citizenshipNumber:
 *                 type: string
 *               address:
 *                 type: string
 *               city:
 *                 type: string
 *               province:
 *                 type: string
 *               postalCode:
 *                 type: string
 *               phone:
 *                 type: string
 *               altPhone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: First Name and Last Name are required
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
export async function PUT(request: Request) {
    const user = getAuthenticatedUser(request);
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const {
            firstName,
            lastName,
            citizenshipNumber,
            address,
            city,
            province,
            postalCode,
            phone,
            altPhone,
        } = body;

        // Basic validation
        if (!firstName || !lastName) {
            return NextResponse.json(
                { error: 'First Name and Last Name are required' },
                { status: 400 }
            );
        }

        const profile = await prisma.profile.upsert({
            where: { userId: user.userId },
            update: {
                firstName,
                lastName,
                citizenshipNumber,
                address,
                city,
                province,
                postalCode,
                phone,
                altPhone,
            },
            create: {
                userId: user.userId,
                firstName,
                lastName,
                citizenshipNumber,
                address,
                city,
                province,
                postalCode,
                phone,
                altPhone,
            },
        });

        return NextResponse.json(profile, { status: 200 });
    } catch (error) {
        console.error('Update profile error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
