import { createSwaggerSpec } from 'next-swagger-doc';

export const getApiDocs = async () => {
    const spec = createSwaggerSpec({
        apiFolder: 'src/app/api',
        definition: {
            openapi: '3.0.0',
            info: {
                title: 'MMF App API',
                version: '1.0.0',
                description: 'API for Manitoba Metis Federation citizen services, including authentication, profile management, local memberships, document requests, and citizenship cards.',
            },
            components: {
                securitySchemes: {
                    BearerAuth: {
                        type: 'http',
                        scheme: 'bearer',
                        bearerFormat: 'JWT',
                        description: 'JWT token obtained from /api/auth/login',
                    },
                    ApiKeyAuth: {
                        type: 'apiKey',
                        in: 'header',
                        name: 'x-api-key',
                        description: 'API key for webhook endpoints',
                    },
                },
            },
            tags: [
                {
                    name: 'Authentication',
                    description: 'User authentication endpoints',
                },
                {
                    name: 'User Profile',
                    description: 'User profile management',
                },
                {
                    name: 'Requests',
                    description: 'User request management (citizenship cards, memberships, documents)',
                },
                {
                    name: 'Locals',
                    description: 'Local organization information',
                },
                {
                    name: 'Webhooks',
                    description: 'Administrative webhook endpoints',
                },
            ],
        },
    });
    return spec;
};
