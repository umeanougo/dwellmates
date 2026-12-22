# Deployment boundary

Use Node 24.13 or newer and npm. The Next.js build uses local fonts and images. Its default production state is a disabled preview with protected APIs returning access denied, regardless of the demo flag. A successful build demonstrates packaging only. No remote database or hosted environment is configured.

Before deployment, replace the local adapter, use verified sign-in and session revocation, enforce database row and private object policies, test access across tenants, implement retention and deletion, configure a worker and distributed rate limits, and review the actual flows with housing, privacy and security specialists. Keep all privileged secrets server-side. Test environment isolation and rollback with synthetic data. A public launch requires product-owner approval.
