import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';

export interface AuditParams {
  adminId: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  outcome: 'SUCCESS' | 'FORBIDDEN' | 'ERROR';
  req?: NextRequest;
  metadata?: Record<string, any>;
}

function getIp(req?: NextRequest): string | undefined {
  if (!req) return undefined;
  return (req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || undefined) as string | undefined;
}

function getUserAgent(req?: NextRequest): string | undefined {
  if (!req) return undefined;
  return (req.headers.get('user-agent') || undefined) as string | undefined;
}

export async function writeAudit(params: AuditParams) {
  try {
    await prisma.adminActionLog.create({
      data: {
        adminId: params.adminId || '000000000000000000000000',
        action: params.action,
        targetType: params.targetType || 'UNKNOWN',
        targetId: params.targetId || 'UNKNOWN',
        details: {
          outcome: params.outcome,
          ip: getIp(params.req),
          userAgent: getUserAgent(params.req),
          ...(params.metadata || {}),
        } as any,
      },
    });
  } catch (e) {
    console.error('Failed to write audit', e);
  }
}

export async function withAudit<T>(
  req: NextRequest,
  action: string,
  executor: () => Promise<{ result?: T; adminId?: string; targetType?: string; targetId?: string }>
): Promise<{ result?: T; status: number; body: any }> {
  try {
    const { result, adminId, targetType, targetId } = await executor();
    await writeAudit({ adminId: adminId || null, action, targetType, targetId, outcome: 'SUCCESS', req });
    return { result, status: 200, body: result ?? { success: true } };
  } catch (e: any) {
    const message = e?.message || 'Error';
    // Caller should handle forbidden separately when possible
    await writeAudit({ adminId: null, action, outcome: 'ERROR', req, metadata: { message } });
    return { status: 500, body: { error: message } };
  }
}


