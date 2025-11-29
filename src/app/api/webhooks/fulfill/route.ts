import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const WEBHOOK_API_KEY = process.env.WEBHOOK_API_KEY || 'default-webhook-key';

/**
 * @swagger
 * /api/webhooks/fulfill:
 *   post:
 *     tags:
 *       - Webhooks
 *     summary: Fulfill request
 *     description: Approves or denies a request and performs associated actions (admin only)
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - requestId
 *               - status
 *               - result
 *             properties:
 *               requestId:
 *                 type: string
 *                 format: uuid
 *                 description: ID of the request to fulfill
 *               status:
 *                 type: string
 *                 enum: [APPROVED, DENIED]
 *                 description: Approval status
 *               result:
 *                 type: object
 *                 description: Result data (varies by request type)
 *     responses:
 *       200:
 *         description: Request fulfilled successfully
 *       400:
 *         description: Bad request - Missing fields, invalid status, or request already fulfilled
 *       401:
 *         description: Unauthorized - Invalid API key
 *       404:
 *         description: Request not found
 *       500:
 *         description: Internal server error
 */
export async function POST(request: Request) {
    const apiKey = request.headers.get('x-api-key');

    if (apiKey !== WEBHOOK_API_KEY) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { requestId, status, result } = await request.json();

        if (!requestId || !status || !result) {
            return NextResponse.json(
                { error: 'requestId, status, and result are required' },
                { status: 400 }
            );
        }

        if (!['APPROVED', 'DENIED'].includes(status)) {
            return NextResponse.json(
                { error: 'Status must be APPROVED or DENIED' },
                { status: 400 }
            );
        }

        const existingRequest = await prisma.request.findUnique({
            where: { id: requestId },
        });

        if (!existingRequest) {
            return NextResponse.json(
                { error: 'Request not found' },
                { status: 404 }
            );
        }

        if (existingRequest.status === 'APPROVED') {
            return NextResponse.json(
                { error: 'Request has already been fulfilled' },
                { status: 400 }
            );
        }

        const updatedRequest = await prisma.request.update({
            where: { id: requestId },
            data: {
                status,
                result: JSON.stringify(result),
            },
        });

        // If request type is LOCAL_MEMBERSHIP and status is APPROVED, create membership
        if (updatedRequest.type === 'LOCAL_MEMBERSHIP' && status === 'APPROVED') {
            try {
                const payload = JSON.parse(updatedRequest.payload || '{}');
                const { localId } = payload;

                if (localId) {
                    // Check for role info in result
                    const roleData = result.role; // Expecting { title, startDate, endDate? }
                    let roleId = null;

                    if (roleData && roleData.title && roleData.startDate) {
                        const newRole = await prisma.role.create({
                            data: {
                                userId: updatedRequest.userId,
                                localId: localId,
                                title: roleData.title,
                                startDate: new Date(roleData.startDate),
                                endDate: roleData.endDate ? new Date(roleData.endDate) : null,
                            },
                        });
                        roleId = newRole.id;
                    }

                    await prisma.localMembership.create({
                        data: {
                            userId: updatedRequest.userId,
                            localId: localId,
                            roleId: roleId,
                        },
                    });
                }
            } catch (err) {
                console.error('Error creating local membership:', err);
                // We don't fail the request update if membership creation fails, but we log it.
                // In a real system, we might want to use a transaction.
            }
        }

        // If request type is CITIZENSHIP_CARD and status is APPROVED, create citizenship
        if (updatedRequest.type === 'CITIZENSHIP_CARD' && status === 'APPROVED') {
            try {
                const { citizenshipNumber, photoUrl } = result;
                if (citizenshipNumber) {
                    await prisma.citizenship.create({
                        data: {
                            userId: updatedRequest.userId,
                            citizenshipNumber,
                            photoUrl,
                        },
                    });
                }
            } catch (err) {
                console.error('Error creating citizenship:', err);
            }
        }

        // If request type is DOCUMENT and status is APPROVED, create requested document
        if (updatedRequest.type === 'DOCUMENT' && status === 'APPROVED') {
            try {
                const docResult = result.document || {};
                const { localId, documentId, documentUrl } = docResult;

                if (localId && documentId && documentUrl) {
                    await prisma.requestedDocument.create({
                        data: {
                            userId: updatedRequest.userId,
                            localId,
                            documentId,
                            documentUrl,
                        },
                    });
                }
            } catch (err) {
                console.error('Error creating requested document:', err);
            }
        }

        return NextResponse.json(updatedRequest, { status: 200 });
    } catch (error) {
        console.error('Fulfill request error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
