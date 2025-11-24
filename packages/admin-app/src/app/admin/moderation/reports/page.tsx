import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession, hasPermission } from '@/lib/admin-auth';
import ContentReportsList from '@/components/admin/moderation/ContentReportsList';

export default async function ContentReportsPage() {
  const admin = await getAdminSession();
  
  if (!admin) {
    redirect('/');
  }

  if (!hasPermission(admin, 'content.moderate')) {
    redirect('/admin');
  }

  // Fetch content reports with related data
  const reports = await prisma.contentReport.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      reporter: {
        select: {
          id: true,
          username: true,
          email: true
        }
      },
      reported: {
        select: {
          id: true,
          username: true,
          email: true
        }
      }
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Content Reports</h1>
        <div className="text-sm text-gray-500">
          {reports.length} total reports
        </div>
      </div>

      <ContentReportsList reports={reports} />
    </div>
  );
}
