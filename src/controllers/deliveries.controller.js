import deliveriesService from "../services/deliveries.service.js";
import AppError from "../utils/errors.js";
import { deleteUploadedFile } from "../utils/fileDelete.js";
import logger from "../utils/logger.js";

class DeliveriesController {
  async findAll(req, res, next) {
    try {
      const { page, limit } = req.query;

      const deliveries = await deliveriesService.findAll({}, { page, limit });

      res.json({ status: "success", payload: deliveries });
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const delivery = await deliveriesService.findById(req.params.id);
      res.json({ status: "success", payload: delivery });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const delivery = await deliveriesService.create(req.body);
      res.status(201).json({ status: "success", payload: delivery });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const delivery = await deliveriesService.update(req.params.id, req.body);
      res.json({ status: "success", payload: delivery });
    } catch (error) {
      next(error);
    }
  }

  async addProof(req, res, next) {
    try {
      if (!req.file) {
        throw AppError.fromCode("FILE_REQUIRED");
      }

      const { id } = req.params;

      const updatedDelivery = await deliveriesService.addProof(id, req.file);

      res.status(201).json({
        status: "success",
        message: "Comprobante de la entrega cargado correctamente",
        payload: updatedDelivery,
      });
    } catch (error) {
      if (req.file?.path) {
        try {
          await deleteUploadedFile(req.file.path);
        } catch (cleanupError) {
          logger.error(
            `Error al eliminar archivo huérfano: ${cleanupError.message}`,
          );
        }
      }

      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      await deliveriesService.delete(req.params.id);
      res.json({ status: "success", message: "Entrega eliminada" });
    } catch (error) {
      next(error);
    }
  }
}

export default new DeliveriesController();
