'use client';

import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';

export default function ApiDocs() {
  return (
    <div className="api-docs-container">
      <SwaggerUI url="/openapi.json" />
    </div>
  );
}
