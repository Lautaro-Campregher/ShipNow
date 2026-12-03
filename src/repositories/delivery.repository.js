import Delivery from "../models/delivery.model.js";

class DeliveryRepository {
  async findAll(filter = {}, { skip = 0, limit = 10 } = {}) {
    const [items, total] = await Promise.all([
      Delivery.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),

      Delivery.countDocuments(filter),
    ]);

    return {
      items,
      total,
    };
  }

  async findById(id) {
    return Delivery.findById(id);
  }

  async create(deliveryData) {
    return Delivery.create(deliveryData);
  }

  async update(id, deliveryData) {
    return Delivery.findByIdAndUpdate(id, deliveryData, {
      new: true,
      runValidators: true,
    });
  }

  async addProof(deliveryId, proofMetadata) {
    return Delivery.findByIdAndUpdate(
      deliveryId,
      { $push: { proofs: proofMetadata } },
      { new: true, runValidators: true },
    );
  }

  async delete(id) {
    return Delivery.findByIdAndDelete(id);
  }

  async createMany(deliveries) {
    return Delivery.insertMany(deliveries);
  }
}

export default new DeliveryRepository();
