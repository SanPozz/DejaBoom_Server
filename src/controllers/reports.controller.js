import ReportsRepository from "../repositories/reports.repository.js";

const reportsRepository = new ReportsRepository();

const VALID_REASONS = ['SPAM', 'INAPPROPRIATE', 'HATE_SPEECH', 'HARASSMENT', 'OTHER']
const VALID_ACTIONS = ['NONE', 'USER_WARNED', 'CONTENT_REMOVED'];

class ReportsController {

    async getReports(req, res) {

        try {
            const reports = await reportsRepository.findAll();
            res.json(reports);
            
        } catch (error) {
            res.status(500).json({ error: error.message });
        }

    }
    async getPending(req, res) {
        try {
            const reports = await reportsRepository.getPending();
            res.json(reports);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async postReport(req, res) {
        try {

            const { reason, details, reviewId, commentId} = req.body;

            if (!VALID_REASONS.includes(reason)) {
                return res.status(400).json({ error: "Elegi un motivo válido" });
            }

            if (!reviewId === !commentId) {
                return res.status(400).json({ error: 'Tenés que reportar una reseña o un comentario' });
            }

            const targetType = reviewId ? 'REVIEW' : 'COMMENT';
            const targetId = reviewId ? Number(reviewId) : Number(commentId);

            if (!Number.isInteger(targetId)) {
                return res.status(400).json({ error: 'ID de contenido inválido' });
            }

            if (details && details.length > 500) {
                return res.status(400).json({ error: 'Los detalles no pueden superar los 500 caracteres' });
            }

            const target = await reportsRepository.findTarget(targetType, targetId);
            
            if (!target || target.deletedAt) {
                return res.status(404).json({ error: 'Contenido no encontrado' });
            }

            if (target.userId === req.user.id) {
                return res.status(400).json({ error: 'No puedes reportar tu propio contenido' });
            }

            const report = await reportsRepository.save({ 
                reporterId: req.user.id,
                reason,
                details: details?.trim() || null,
                reviewId: targetType === 'REVIEW' ? Number(reviewId) : null,
                commentId: targetType === 'COMMENT' ? Number(commentId) : null,
                targetType,
                targetId,
                targetContent: target.content,
                targetAuthorId: target.userId,
            });
            res.status(201).json(report);

        } catch (error) {

            if (error.code === 'P2002') {
                return res.status(409).json({ error: 'Ya reportaste este contenido' });
            }

            if (error.code === 'P2003') {
                return res.status(404).json({ error: 'Reporte no encontrado' });
            }

            res.status(500).json({ error: 'No se pudo procesar el reporte' });
        }
    }

    async resolveReports(req, res) {

        const { reportIds, action, resolutionNote } = req.body;

        if (!Array.isArray(reportIds) || reportIds.length === 0) {
            return res.status(400).json({ error: 'Debes proporcionar al menos un ID de reporte' });
        }

        const ids = reportIds.map(Number);

        if (!ids.every(Number.isInteger)) {
            return res.status(400).json({ error: 'Todos los IDs de reporte deben ser números válidos' });
        }

        if (!VALID_ACTIONS.includes(action)) {
            return res.status(400).json({ error: 'Acción inválida' });
        }

        if (resolutionNote && resolutionNote.length > 500) {
            return res.status(400).json({ error: 'La nota de resolución no puede superar los 500 caracteres' });
        }
        
        const status = action === 'NONE' ? 'DISMISSED' : 'RESOLVED';

        try {

            const data = {
                status,
                action,
                resolutionNote: resolutionNote?.trim() || null,
                resolvedById: req.user.id,
                resolvedAt: new Date()
            };

            const [, updatedReports] = await reportsRepository.resolveMany(
                ids,
                data
            );
            res.status(200).json(updatedReports);
            
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Error al intentar resolver los reportes' });
        }

        
    }

}

export default new ReportsController();