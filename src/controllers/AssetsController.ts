import { Request, Response } from "express";
import { Op } from "sequelize";

import { sequelize } from "../config/db";
import {
  AssetsModel,
  AreasModel,
  AssetCategoriesModel,
  AssetHistoriesModel,
  UserAreasModel
} from "../models";

import { AuthenticatedRequest } from "../middilewares/auth.middleware";

import {
  formatResponse,
  NOT_FOUND_ERROR_CODE,
  SERVER_ERROR,
  STATUS_SUCCESS_CODE,
  VALIDATION_ERROR_CODE
} from "../utils/constants";

export class AssetsController {

  // Check whether user can access the area
  private HasAreaAccess = async (userId: number, role: string, areaId: number) => {

    if (role === "ADMIN") {
      return true;
    }

    const assignment = await UserAreasModel.findOne({
      where: {
        user_id: userId,
        area_id: areaId
      }
    });

    return !!assignment;
  };


  // Create Asset
  Create = async (req: AuthenticatedRequest, res: Response) => {
    const transaction = await sequelize.transaction();

    try {
      const { area_id, category_id, asset_code, name, description, qty, status } = req.body;

      const userId = req.user!.id;
      const role = req.user!.role;

      if (!area_id || !category_id || !asset_code || !name || qty === undefined) {
        await transaction.rollback();

        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Missing required fields",)
        );
      }

      if (!Number.isInteger(Number(qty)) || Number(qty) <= 0) {
        await transaction.rollback();

        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Quantity must be a positive number")
        );
      }

      // Check area
      const area = await AreasModel.findByPk(area_id, { transaction });

      if (!area) {
        await transaction.rollback();

        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Area not found",)
        );
      }

      // Check area permission
      const hasAccess = await this.HasAreaAccess(
        userId,
        role,
        Number(area_id)
      );

      if (!hasAccess) {
        await transaction.rollback();

        return res.status(403).json(
          formatResponse(403, false, "You are not assigned to this area", {})
        );
      }

      // Check category
      const category = await AssetCategoriesModel.findByPk(category_id, {
        transaction
      });

      if (!category) {
        await transaction.rollback();

        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Asset category not found", {})
        );
      }

      // Check duplicate asset code
      const existingAsset = await AssetsModel.findOne({
        where: { asset_code },
        transaction
      });

      if (existingAsset) {
        await transaction.rollback();

        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Asset code already exists", {})
        );
      }

      const now = new Date();

      const asset = await AssetsModel.create(
        {
          area_id,
          category_id,
          asset_code: asset_code.trim(),
          name: name.trim(),
          description: description || null,
          qty: Number(qty),
          status: status ?? 1,
          created_at: now,
          update_dat: now
        },
        { transaction }
      );

      // Create automatic history
      await AssetHistoriesModel.create(
        {
          asset_id: asset.get("id"),
          user_id: userId,
          description: `CREATE: Asset ${asset_code} created`,
          reason: "Initial asset creation",
          created_at: now,
          updated_at: now
        },
        { transaction }
      );

      await transaction.commit();

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Asset created successfully", asset)
      );

    } catch (error) {
      await transaction.rollback();

      console.error("Create Asset Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // List Assets
  List = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const role = req.user!.role;

      let whereCondition: any = {
        status: 1
      };

      // Employee can see only assigned areas
      if (role === "EMPLOYEE") {

        const assignments = await UserAreasModel.findAll({
          where: { user_id: userId },
          attributes: ["area_id"]
        });

        const areaIds = assignments.map((item: any) => item.area_id);

        whereCondition.area_id = {
          [Op.in]: areaIds
        };
      }

      const assets = await AssetsModel.findAll({
        where: whereCondition,
        include: [
          {
            model: AreasModel,
            as: "area"
          },
          {
            model: AssetCategoriesModel,
            as: "category"
          }
        ],
        order: [["id", "DESC"]]
      });

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Assets fetched successfully", assets)
      );

    } catch (error) {
      console.error("List Assets Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // Asset Details
  Details = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;

      const userId = req.user!.id;
      const role = req.user!.role;

      const asset = await AssetsModel.findOne({
        where: {
          id,
          status: 1
        },
        include: [
          {
            model: AreasModel,
            as: "area"
          },
          {
            model: AssetCategoriesModel,
            as: "category"
          }
        ]
      });

      if (!asset) {
        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Asset not found", {})
        );
      }

      const areaId = Number(asset.get("area_id"));

      const hasAccess = await this.HasAreaAccess(
        userId,
        role,
        areaId
      );

      if (!hasAccess) {
        return res.status(403).json(
          formatResponse(403, false, "You are not assigned to this area", {})
        );
      }

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Asset details fetched successfully", asset)
      );

    } catch (error) {
      console.error("Asset Details Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // Update Asset
  Update = async (req: AuthenticatedRequest, res: Response) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const { area_id, category_id, asset_code, name, description, qty, status, reason } = req.body;

      const userId = req.user!.id;
      const role = req.user!.role;

      if (!reason || !reason.trim()) {
        await transaction.rollback();

        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Reason is required for updating asset", {})
        );
      }

      const asset = await AssetsModel.findOne({
        where: {
          id,
          status: 1
        },
        transaction
      });

      if (!asset) {
        await transaction.rollback();

        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Asset not found", {})
        );
      }

      const currentAreaId = Number(asset.get("area_id"));
      const newAreaId = area_id !== undefined
        ? Number(area_id)
        : currentAreaId;

      // Check access to current area
      const currentAreaAccess = await this.HasAreaAccess(
        userId,
        role,
        currentAreaId
      );

      if (!currentAreaAccess) {
        await transaction.rollback();

        return res.status(403).json(
          formatResponse(403, false, "You are not assigned to this asset area", {})
        );
      }

      // If area is changed, check access to new area too
      if (newAreaId !== currentAreaId) {

        const newArea = await AreasModel.findByPk(newAreaId, {
          transaction
        });

        if (!newArea) {
          await transaction.rollback();

          return res.status(NOT_FOUND_ERROR_CODE).json(
            formatResponse(NOT_FOUND_ERROR_CODE, false, "New area not found", {})
          );
        }

        const newAreaAccess = await this.HasAreaAccess(
          userId,
          role,
          newAreaId
        );

        if (!newAreaAccess) {
          await transaction.rollback();

          return res.status(403).json(
            formatResponse(403, false, "You are not assigned to the new area", {})
          );
        }
      }

      // Validate category if provided
      if (category_id !== undefined) {
        const category = await AssetCategoriesModel.findByPk(category_id, {
          transaction
        });

        if (!category) {
          await transaction.rollback();

          return res.status(NOT_FOUND_ERROR_CODE).json(
            formatResponse(NOT_FOUND_ERROR_CODE, false, "Asset category not found", {})
          );
        }
      }

      // Check duplicate asset code
      if (asset_code !== undefined) {
        const existingAsset = await AssetsModel.findOne({
          where: {
            asset_code: asset_code.trim(),
            id: { [Op.ne]: Number(id) }
          },
          transaction
        });

        if (existingAsset) {
          await transaction.rollback();

          return res.status(VALIDATION_ERROR_CODE).json(
            formatResponse(VALIDATION_ERROR_CODE, false, "Asset code already exists", {})
          );
        }
      }

      if (qty !== undefined && (!Number.isInteger(Number(qty)) || Number(qty) <= 0)) {
        await transaction.rollback();

        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Quantity must be a positive number", {})
        );
      }

      const updateData: any = {
        update_dat: new Date()
      };

      if (area_id !== undefined) updateData.area_id = newAreaId;
      if (category_id !== undefined) updateData.category_id = category_id;
      if (asset_code !== undefined) updateData.asset_code = asset_code.trim();
      if (name !== undefined) updateData.name = name.trim();
      if (description !== undefined) updateData.description = description;
      if (qty !== undefined) updateData.qty = Number(qty);
      if (status !== undefined) updateData.status = status;

      await asset.update(updateData, { transaction });

      // Create update history
      const now = new Date();

      await AssetHistoriesModel.create(
        {
          asset_id: Number(id),
          user_id: userId,
          description: `UPDATE: Asset ${asset.get("asset_code")} updated`,
          reason: reason.trim(),
          created_at: now,
          updated_at: now
        },
        { transaction }
      );

      await transaction.commit();

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Asset updated successfully", asset)
      );

    } catch (error) {
      await transaction.rollback();

      console.error("Update Asset Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // Delete Asset (Soft Delete)
  Delete = async (req: AuthenticatedRequest, res: Response) => {
    const transaction = await sequelize.transaction();

    try {
      const { id } = req.params;
      const { reason } = req.body;

      const userId = req.user!.id;
      const role = req.user!.role;

      if (!reason || !reason.trim()) {
        await transaction.rollback();

        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Reason is required for deleting asset", {})
        );
      }

      const asset = await AssetsModel.findOne({
        where: {
          id,
          status: 1
        },
        transaction
      });

      if (!asset) {
        await transaction.rollback();

        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Asset not found", {})
        );
      }

      const areaId = Number(asset.get("area_id"));

      const hasAccess = await this.HasAreaAccess(
        userId,
        role,
        areaId
      );

      if (!hasAccess) {
        await transaction.rollback();

        return res.status(403).json(
          formatResponse(403, false, "You are not assigned to this area", {})
        );
      }

      const now = new Date();

      // Soft delete: status 0
      await asset.update(
        {
          status: 0,
          update_dat: now
        },
        { transaction }
      );

      // Create delete history
      await AssetHistoriesModel.create(
        {
          asset_id: Number(id),
          user_id: userId,
          description: `DELETE: Asset ${asset.get("asset_code")} deactivated`,
          reason: reason.trim(),
          created_at: now,
          updated_at: now
        },
        { transaction }
      );

      await transaction.commit();

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Asset deleted successfully", {})
      );

    } catch (error) {
      await transaction.rollback();

      console.error("Delete Asset Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };

}