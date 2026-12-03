import Order from "../models/order.model.js";

class OrderRepository {
  async findAll(filter = {}, { skip = 0, limit = 10 } = {}) {
    const [items, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),

      Order.countDocuments(filter),
    ]);

    return {
      items,
      total,
    };
  }

  async findById(id) {
    return Order.findById(id);
  }

  async create(orderData) {
    return Order.create(orderData);
  }

  async update(id, orderData) {
    return Order.findByIdAndUpdate(id, orderData, {
      new: true,
      runValidators: true,
    });
  }

  async addProof(orderId, proofMetadata) {
    return Order.findByIdAndUpdate(
      orderId,
      {
        $push: {
          proofs: proofMetadata,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
  }

  async delete(id) {
    return Order.findByIdAndDelete(id);
  }

  async createMany(orders) {
    return Order.insertMany(orders);
  }

  async setDelivery(orderId, deliveryId) {
    return Order.findByIdAndUpdate(
      orderId,
      { delivery: deliveryId },
      { new: true, runValidators: true },
    );
  }
}

export default new OrderRepository();
