import { Request, Response } from "express";

import {
  AssetHistoriesModel,
  AssetsModel,
  AreasModel,
  UsersModel,
  UserAreasModel
} from "../models";

import { AuthenticatedRequest } from "../middilewares/auth.middleware";

import {
  formatResponse,
  NOT_FOUND_ERROR_CODE,
  SERVER_ERROR,
  STATUS_SUCCESS_CODE
} from "../utils/constants";

export class AssetHistoriesController {

  // List All Asset Histories
  List = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const role = req.user!.role;

      let whereCondition: any = {};

      if (role === "EMPLOYEE") {
        const assignments = await UserAreasModel.findAll({
          where: { user_id: userId },
          attributes: ["area_id"]
        });

        const areaIds = assignments.map((item: any) => item.area_id);

        const assets = await AssetsModel.findAll({
          where: { area_id: areaIds },
          attributes: ["id"]
        });

        const assetIds = assets.map((item: any) => item.get("id"));

        whereCondition.asset_id = assetIds;
      }

      const histories = await AssetHistoriesModel.findAll({
        where: whereCondition,
        include: [
          {
            model: AssetsModel,
            as: "asset",
            include: [
              {
                model: AreasModel,
                as: "area"
              }
            ]
          },
          {
            model: UsersModel,
            as: "perform_by",
            attributes: ["id", "name", "email"]
          }
        ],
        order: [["id", "DESC"]]
      });

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Asset histories fetched successfully", histories)
      );

    } catch (error) {
      console.error("List Asset Histories Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // Single History Details
  Details = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } :any = req.params;

      const userId = req.user!.id;
      const role = req.user!.role;

      const history = await AssetHistoriesModel.findByPk(id, {
        include: [
          {
            model: AssetsModel,
            as: "asset",
            include: [
              {
                model: AreasModel,
                as: "area"
              }
            ]
          },
          {
            model: UsersModel,
            as: "perform_by",
            attributes: ["id", "name", "email"]
          }
        ]
      });

      if (!history) {
        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "History not found", {})
        );
      }

      if (role === "EMPLOYEE") {
        const asset = history.get("asset") as any;

        const hasAccess = await UserAreasModel.findOne({
          where: {
            user_id: userId,
            area_id: asset?.area_id
          }
        });

        if (!hasAccess) {
          return res.status(403).json(
            formatResponse(403, false, "You are not assigned to this area", {})
          );
        }
      }

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "History details fetched successfully", history)
      );

    } catch (error) {
      console.error("History Details Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // Particular Asset History
  AssetHistory = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { asset_id }:any = req.params;

      const userId = req.user!.id;
      const role = req.user!.role;

      const asset = await AssetsModel.findByPk(asset_id);

      if (!asset) {
        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Asset not found", {})
        );
      }

      if (role === "EMPLOYEE") {
        const hasAccess = await UserAreasModel.findOne({
          where: {
            user_id: userId,
            area_id: asset.get("area_id")
          }
        });

        if (!hasAccess) {
          return res.status(403).json(
            formatResponse(403, false, "You are not assigned to this area", {})
          );
        }
      }

      const histories = await AssetHistoriesModel.findAll({
        where: { asset_id },
        include: [
          {
            model: UsersModel,
            as: "perform_by",
            attributes: ["id", "name", "email"]
          }
        ],
        order: [["id", "DESC"]]
      });

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Asset history fetched successfully", histories)
      );

    } catch (error) {
      console.error("Asset History Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };

}