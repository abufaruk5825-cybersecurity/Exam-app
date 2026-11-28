import { prisma } from '../../config/database';
import { UserRole } from '../../common/enums';

export class AnalyticsService {
  async getDashboard(userId: string, role: string) {
    if (role === UserRole.SUPER_ADMIN || role === UserRole.ADMIN) {
      const [totalStudents, totalInstructors, totalAdmins, totalInstitutions, totalExams,
             draftExams, publishedExams, activeExamCount, completedExams,
             totalAttempts, pendingGrading, scoreAgg, totalCourses, totalResults,
             recentLogs, institutionsData, allUsers] = await Promise.all([
        prisma.user.count({ where: { isActive: true, role: 'STUDENT' } }),
        prisma.user.count({ where: { isActive: true, role: 'INSTRUCTOR' } }),
        prisma.user.count({ where: { isActive: true, role: 'ADMIN' } }),
        prisma.institution.count(),
        prisma.examination.count(),
        prisma.examination.count({ where: { status: 'DRAFT' } }),
        prisma.examination.count({ where: { status: 'PUBLISHED' } }),
        prisma.examination.count({ where: { status: 'ACTIVE' } }),
        prisma.examination.count({ where: { status: 'COMPLETED' } }),
        prisma.examAttempt.count({ where: { status: 'SUBMITTED' } }),
        prisma.examAttempt.count({
          where: { status: 'SUBMITTED', answers: { some: { isCorrect: null } } },
        }),
        prisma.result.aggregate({ _avg: { percentage: true } }),
        prisma.course.count({ where: { isActive: true } }),
        prisma.result.count(),
        prisma.securityLog.findMany({
          include: { user: { select: { id: true, firstName: true, lastName: true, email: true, role: true } } },
          orderBy: { createdAt: 'desc' },
          take: 6,
        }),
        prisma.institution.findMany({
          include: {
            _count: { select: { users: true, departments: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 5,
        }),
        prisma.user.findMany({
          select: { role: true, createdAt: true },
          where: {
            createdAt: { gte: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) },
          },
        }),
      ]);
      const totalUsers = totalStudents + totalInstructors + totalAdmins;
      const averageScore = scoreAgg._avg.percentage ?? 0;
      const activeExams = publishedExams + activeExamCount;

      // Group users by month for registration analytics & growth chart
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const growthMap: Record<string, { month: string; students: number; instructors: number; admins: number; total: number }> = {};
      
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${months[d.getMonth()]} ${d.getFullYear() % 100}`;
        growthMap[key] = { month: key, students: 0, instructors: 0, admins: 0, total: 0 };
      }

      allUsers.forEach(u => {
        const d = new Date(u.createdAt);
        const key = `${months[d.getMonth()]} ${d.getFullYear() % 100}`;
        if (growthMap[key]) {
          if (u.role === 'STUDENT') growthMap[key].students++;
          else if (u.role === 'INSTRUCTOR') growthMap[key].instructors++;
          else if (u.role === 'ADMIN' || u.role === 'SUPER_ADMIN') growthMap[key].admins++;
          growthMap[key].total++;
        }
      });

      const userGrowth = Object.values(growthMap);

      // passRate
      const passCount = await prisma.result.count({ where: { isPassed: true } });
      const passRate = totalResults ? (passCount / totalResults) * 100 : 0;

      const systemHealth = {
        database: 'ONLINE',
        uptime: Math.floor(process.uptime()),
        nodeVersion: process.version,
        memoryUsage: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
        environment: process.env.NODE_ENV || 'development',
      };

      return {
        totalUsers, totalStudents, totalInstructors, totalAdmins, totalInstitutions,
        totalExams, draftExams, activeExams, completedExams, publishedExams,
        totalAttempts, pendingGrading, totalCourses, totalResults,
        averageScore, passRate,
        userGrowth,
        recentAuditLogs: recentLogs,
        institutions: institutionsData,
        systemHealth,
      };
    }

    if (role === UserRole.INSTRUCTOR) {
      const myExamIds = (await prisma.examination.findMany({
        where: { createdById: userId }, select: { id: true },
      })).map(e => e.id);

      const [myExams, totalAttempts, pendingGrading, scoreAgg, passCount, totalResults] = await Promise.all([
        prisma.examination.count({ where: { createdById: userId } }),
        prisma.examAttempt.count({
          where: { status: 'SUBMITTED', examinationId: { in: myExamIds } },
        }),
        prisma.examAttempt.count({
          where: {
            status: 'SUBMITTED',
            examinationId: { in: myExamIds },
            answers: { some: { isCorrect: null } },
          },
        }),
        prisma.result.aggregate({
          where: { examinationId: { in: myExamIds } },
          _avg: { percentage: true },
        }),
        prisma.result.count({ where: { examinationId: { in: myExamIds }, isPassed: true } }),
        prisma.result.count({ where: { examinationId: { in: myExamIds } } }),
      ]);

      const avgScore = scoreAgg._avg.percentage ?? 0;
      const passRate = totalResults ? (passCount / totalResults) * 100 : 0;
      return { myExams, totalAttempts, pendingGrading, avgScore, passRate, totalResults };
    }

    // Student dashboard
    const [availableExams, myAttempts, myResults] = await Promise.all([
      prisma.examination.count({ where: { status: 'PUBLISHED' } }),
      prisma.examAttempt.count({ where: { studentId: userId } }),
      prisma.result.aggregate({
        where: { studentId: userId },
        _avg: { percentage: true },
        _count: { id: true },
      }),
    ]);
    const passCount = await prisma.result.count({ where: { studentId: userId, isPassed: true } });
    return {
      availableExams,
      myAttempts,
      completedExams: myResults._count.id,
      avgScore: myResults._avg.percentage ?? 0,
      passCount,
    };
  }

  async getPublicStats() {
    const [totalStudents, totalInstructors, totalExams, totalAttempts, totalCourses, totalQuestions] = await Promise.all([
      prisma.user.count({ where: { isActive: true, role: 'STUDENT' } }),
      prisma.user.count({ where: { isActive: true, role: 'INSTRUCTOR' } }),
      prisma.examination.count(),
      prisma.examAttempt.count(),
      prisma.course.count({ where: { isActive: true } }),
      prisma.question.count({ where: { isActive: true } }),
    ]);

    return {
      totalStudents,
      totalInstructors,
      totalExams,
      totalAttempts,
      totalCourses,
      totalQuestions,
      verifiedAt: new Date().toISOString(),
    };
  }

  async getExamAnalytics(examinationId: string) {
    const [results, attemptStats] = await Promise.all([
      prisma.result.findMany({
        where: { examinationId },
        select: { percentage: true, isPassed: true, obtainedMarks: true },
      }),
      prisma.examAttempt.groupBy({
        by: ['status'],
        where: { examinationId },
        _count: { id: true },
      }),
    ]);

    if (!results.length) return { message: 'No results yet', totalSubmissions: 0 };

    const percentages  = results.map((r) => r.percentage);
    const avgScore     = percentages.reduce((a, b) => a + b, 0) / percentages.length;
    const highestScore = Math.max(...percentages);
    const lowestScore  = Math.min(...percentages);
    const passCount    = results.filter((r) => r.isPassed).length;
    const passRate     = (passCount / results.length) * 100;

    return { totalSubmissions: results.length, avgScore, highestScore, lowestScore, passRate, passCount, attemptStats };
  }

  async getExamList(userId?: string, role?: string) {
    const where = (role === 'INSTRUCTOR' && userId) ? { createdById: userId } : {};
    const exams = await prisma.examination.findMany({
      where,
      select: {
        id: true, title: true,
        _count: { select: { attempts: true } },
      },
    });

    return Promise.all(exams.map(async (exam) => {
      const results = await prisma.result.findMany({
        where: { examinationId: exam.id },
        select: { percentage: true, isPassed: true },
      });
      const totalAttempts = results.length;
      const avgScore = totalAttempts
        ? results.reduce((s, r) => s + r.percentage, 0) / totalAttempts : 0;
      const passRate = totalAttempts
        ? (results.filter(r => r.isPassed).length / totalAttempts) * 100 : 0;
      return { id: exam.id, title: exam.title, totalAttempts, averageScore: avgScore, passRate };
    }));
  }

  async getStudentProfile(studentId: string) {
    const [results, recentAttempts] = await Promise.all([
      prisma.result.findMany({
        where: { studentId },
        orderBy: { gradedAt: 'desc' },
        take: 10,
      }),
      prisma.examAttempt.findMany({
        where: { studentId },
        include: { examination: { select: { title: true } } },
        orderBy: { startedAt: 'desc' },
        take: 5,
      }),
    ]);

    const avg = results.length
      ? results.reduce((s, r) => s + r.percentage, 0) / results.length
      : 0;

    return { results, recentAttempts, averageScore: avg, totalExamsTaken: results.length };
  }
}
