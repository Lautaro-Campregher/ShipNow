import User from "../models/user.model.js";

class UserRepository {
  async findAll({ skip = 0, limit = 10 } = {}) {
    const [items, total] = await Promise.all([
      User.find({}, { password: 0 })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments({}),
    ]);

    return {
      items,
      total,
    };
  }

  async findById(id) {
    return User.findById(id, { password: 0 }).lean();
  }

  async findByEmail(email) {
    return User.findOne({ email }).lean();
  }

  async create(userData) {
    const user = await User.create(userData);
    const userObject = user.toObject();
    delete userObject.password;
    return userObject;
  }

  async createMany(users) {
    return User.insertMany(users);
  }

  async updateById(id, updatedUser) {
    return User.findByIdAndUpdate(id, updatedUser, {
      new: true,
      runValidators: true,
      projection: { password: 0 },
    }).lean();
  }

  async addDocument(userId, documentMetadata) {
    return User.findByIdAndUpdate(
      userId,
      {
        $push: {
          documents: documentMetadata,
        },
      },
      {
        new: true,
        runValidators: true,
        projection: { password: 0 },
      },
    ).lean();
  }

  async addLicense(userId, licenseMetadata) {
    return User.findByIdAndUpdate(
      userId,
      {
        $push: {
          licenses: licenseMetadata,
        },
      },
      {
        new: true,
        runValidators: true,
        projection: { password: 0 },
      },
    ).lean();
  }

  async deleteById(id) {
    return User.findByIdAndDelete(id, { projection: { password: 0 } }).lean();
  }
}

export default new UserRepository();
