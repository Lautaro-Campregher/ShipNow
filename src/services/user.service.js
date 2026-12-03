import { USER_ROLES, DOCUMENT_TYPES } from "../utils/constants.js";
import AppError from "../utils/errors.js";
import path from "path";

class UserService {
  constructor(repository) {
    this.repository = repository;
  }

  async findAll({ page = 1, limit = 10 } = {}) {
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

    const { items, total } = await this.repository.findAll({ skip, limit });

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
    const user = await this.repository.findById(id);

    if (!user) {
      throw AppError.fromCode("USER_NOT_FOUND");
    }

    return user;
  }

  async create(userData) {
    if (userData.role === USER_ROLES.ADMIN) {
      throw AppError.fromCode("USER_ADMIN_CREATION_FORBIDDEN");
    }

    const existingUser = await this.repository.findByEmail(userData.email);

    if (existingUser) {
      throw AppError.fromCode("USER_EMAIL_ALREADY_EXISTS");
    }

    return this.repository.create({
      ...userData,
      role: USER_ROLES.CUSTOMER,
    });
  }

  async update(id, userData) {
    if (userData.role === USER_ROLES.ADMIN) {
      throw AppError.fromCode("USER_ADMIN_ROLE_ASSIGNMENT_FORBIDDEN");
    }

    const updatedUser = await this.repository.updateById(id, userData);

    if (!updatedUser) {
      throw AppError.fromCode("USER_NOT_FOUND");
    }

    return updatedUser;
  }

  async addDocument(userId, file, type) {
    const user = await this.findById(userId);

    const allowedTypes = Object.values(DOCUMENT_TYPES);

    if (!allowedTypes.includes(type)) {
      throw AppError.fromCode("INVALID_DOCUMENT_TYPE");
    }

    const documentMetadata = {
      originalName: file.originalname,
      fileName: file.filename,
      path: path.relative(process.cwd(), file.path).replace(/\\/g, "/"),
      mimeType: file.mimetype,
      size: file.size,
      type,
    };

    return this.repository.addDocument(userId, documentMetadata);
  }

  async addLicense(userId, file) {
    const user = await this.findById(userId);

    if (!userId) {
      throw AppError.fromCode("USER_NOT_FOUND");
    }

    if (user.role !== USER_ROLES.DRIVER) {
      throw AppError.fromCode("FORBIDDEN");
    }

    const licenseMetadata = {
      originalName: file.originalname,
      fileName: file.filename,
      path: path.relative(process.cwd(), file.path).replace(/\\/g, "/"),
      mimeType: file.mimetype,
      size: file.size,
      type: "driver_license",
    };

    return this.repository.addLicense(userId, licenseMetadata);
  }

  async delete(id) {
    const deletedUser = await this.repository.deleteById(id);

    if (!deletedUser) {
      throw AppError.fromCode("USER_NOT_FOUND");
    }

    return deletedUser;
  }
}

export default UserService;
