import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'TESTIMONIAL_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    
    console.log('Updating testimonial:', { id, body });
    
    // Validate the testimonial exists
    const existingTestimonial = await prisma.testimonial.findUnique({
      where: { id }
    });

    console.log('Existing testimonial:', existingTestimonial);

    if (!existingTestimonial) {
      console.log('Testimonial not found for id:', id);
      await writeAudit({ adminId: admin.id, action: 'TESTIMONIAL_UPDATE', outcome: 'ERROR', req: request, metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
    }

    // Update the testimonial
    console.log('Attempting to update testimonial with data:', { ...body, updatedAt: new Date() });
    
    const updatedTestimonial = await prisma.testimonial.update({
      where: { id },
      data: {
        ...body,
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            userLevel: true
          }
        }
      }
    });

    console.log('Successfully updated testimonial:', updatedTestimonial);

    await writeAudit({ adminId: admin.id, action: 'TESTIMONIAL_UPDATE', outcome: 'SUCCESS', req: request, metadata: { id, changes: body } });
    return NextResponse.json(updatedTestimonial);
  } catch (error) {
    console.error('Error updating testimonial:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'TESTIMONIAL_UPDATE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'TESTIMONIAL_DELETE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;
    
    // Validate the testimonial exists
    const existingTestimonial = await prisma.testimonial.findUnique({
      where: { id }
    });

    if (!existingTestimonial) {
      await writeAudit({ adminId: admin.id, action: 'TESTIMONIAL_DELETE', outcome: 'ERROR', req: request, metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Testimonial not found' }, { status: 404 });
    }

    // Delete the testimonial
    await prisma.testimonial.delete({
      where: { id }
    });

    await writeAudit({ adminId: admin.id, action: 'TESTIMONIAL_DELETE', outcome: 'SUCCESS', req: request, metadata: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting testimonial:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'TESTIMONIAL_DELETE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
