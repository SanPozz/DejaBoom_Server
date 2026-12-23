import prisma from '../database/db.js';

const REPORT_INCLUDE = {
    reporter: { select: {nickname: true}},
    resolvedBy: { select: {nickname: true} },
    review: {
        select: { 
            id: true,
            content: true,
            user: { select: {nickname: true} }
        }
    },
    comment: {
        select: {
            id: true,
            content: true,
            reviewId: true,
            user: { select: {nickname: true} }
        }
    },
    targetAuthor: { select: {nickname: true} }
}

class ReportsRepository {

    save(data){ 
        return prisma.reports.create({
            data
        });
    }

    findAll(){
        return prisma.reports.findMany({
            include: REPORT_INCLUDE,
            orderBy: { createdAt: 'desc' }
        });
    }

    findById(id){
        return prisma.reports.findUnique({
            where: { id },
            include: REPORT_INCLUDE
        });
    }

    getPending(){
        return prisma.reports.findMany({
            where: { status: 'PENDING' },
            include: REPORT_INCLUDE,
            orderBy: { createdAt: 'desc' }
        });
    }

    resolveMany(ids, data){
        return prisma.$transaction([
            prisma.reports.updateMany({
                where: { 
                    id: { in: ids },
                    status: 'PENDING'
                },
                data
            }),
            prisma.reports.findMany({
                where: { id: { in: ids } },
                include: REPORT_INCLUDE
            })
        ]);
    }

    findTarget(targetType, targetId){
        
        if (targetType === 'REVIEW') {
            return prisma.reviews.findUnique({
                where: { id: targetId },
                select: {
                    userId: true,
                    content: true
                }
            });
        }
        if (targetType === 'COMMENT') {
            return prisma.comments.findUnique({
                where: { id: targetId },
                select: {
                    userId: true,
                    content: true,
                    deletedAt: true
                }
            });
        }

    }

}

export default ReportsRepository;