import deliveryRepository from "../repositories/delivery.repository.js";
import orderRepository from "../repositories/order.repository.js";
import userRepository from "../repositories/user.repository.js";
import AppError from "../utils/errors.js";
import path from "path";
import {
  USER_ROLES,
  DELIVERY_STATUS,
  DELIVERY_PRIORITY,
} from "../utils/constants.js";

class DeliveriesService {
  async findAll(filter = {}, { page = 1, limit = 10 } = {}) {
    page = Number(page);
    limit = Number(limit);

    if (!Number.isInteger(page) || page < 1) {
      throw new AppError(
        "El número de página debe ser un entero mayor a 0",
        400,
        "VALIDATION_ERROR",
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      throw new AppError(
        "El límite debe ser un entero entre 1 y 100",
        400,
        "VALIDATION_ERROR",
      );
    }

    const skip = (page - 1) * limit;

    const { items, total } = await deliveryRepository.findAll(filter, {
      skip,
      limit,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      total,
      page,
      limit,
      totalPages,
    };
  }

  async findById(id) {
    const delivery = await deliveryRepository.findById(id);

    if (!delivery) {
      throw AppError.fromCode("DELIVERY_NOT_FOUND");
    }

    return delivery;
  }

  async create(deliveryData) {
    const order = await orderRepository.findById(deliveryData.order);

    if (!order) {
      throw AppError.fromCode("ORDER_NOT_FOUND");
    }

    if (deliveryData.driver) {
      const driver = await userRepository.findById(deliveryData.driver);

      if (!driver || driver.role !== USER_ROLES.DRIVER) {
        throw AppError.fromCode("DELIVERY_DRIVER_INVALID");
      }
    }

    const newDelivery = await deliveryRepository.create({
      ...deliveryData,
      status: deliveryData.status ?? DELIVERY_STATUS.PENDING,
      priority: deliveryData.priority ?? DELIVERY_PRIORITY.NORMAL,
    });

    await orderRepository.setDelivery(order._id, newDelivery._id);

    return newDelivery;
  }

  async update(id, deliveryData) {
    if (deliveryData.order) {
      const order = await orderRepository.findById(deliveryData.order);

      if (!order) {
        throw AppError.fromCode("DELIVERY_ORDER_NOT_FOUND");
      }
    }

    if (deliveryData.driver) {
      const driver = await userRepository.findById(deliveryData.driver);

      if (!driver || driver.role !== USER_ROLES.DRIVER) {
        throw AppError.fromCode("DELIVERY_DRIVER_INVALID");
      }
    }

    const updatedDelivery = await deliveryRepository.update(id, deliveryData);

    if (!updatedDelivery) {
      throw AppError.fromCode("DELIVERY_NOT_FOUND");
    }

    return updatedDelivery;
  }

  async addProof(deliveryId, file) {
    await this.findById(deliveryId);

    const proofMetadata = {
      originalName: file.originalname,
      fileName: file.filename,
      path: path.relative(process.cwd(), file.path).replace(/\\/g, "/"),
      mimeType: file.mimetype,
      size: file.size,
      type: "delivery_proof",
    };

    const updatedDelivery = await deliveryRepository.addProof(
      deliveryId,
      proofMetadata,
    );

    return updatedDelivery;
  }

  async delete(id) {
    const deletedDelivery = await deliveryRepository.delete(id);

    if (!deletedDelivery) {
      throw AppError.fromCode("DELIVERY_NOT_FOUND");
    }

    return deletedDelivery;
  }
}

export default new DeliveriesService();
