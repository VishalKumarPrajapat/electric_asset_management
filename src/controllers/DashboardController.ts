
import { Request, Response } from "express";

import {
  OfficesModel,
  AreasModel,
  UsersModel,
  UserAreasModel,
  AssetsModel,
  AssetCategoriesModel,
  AssetHistoriesModel
} from "../models";

import { AuthenticatedRequest } from "../middilewares/auth.middleware";

import {
  formatResponse,
  SERVER_ERROR,
  STATUS_SUCCESS_CODE
} from "../utils/constants";

export class DashboardController {

  GetDashboard = async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;
      const role = req.user!.role;

      let dashboardData: any = {};

      if (role === "ADMIN") {

        const [
          totalOffices,
          totalAreas,
          totalEmployees,
          totalCategories,
          totalActiveAssets,
          totalInactiveAssets,
          recentActivities
        ] = await Promise.all([
          OfficesModel.count(),
          AreasModel.count(),
          UsersModel.count({ where: { role: "EMPLOYEE" } }),
          AssetCategoriesModel.count(),
          AssetsModel.count({ where: { status: 1 } }),
          AssetsModel.count({ where: { status: 0 } }),
          AssetHistoriesModel.findAll({
            limit: 10,
            include: [
              {
                model: AssetsModel,
                as: "asset"
              },
              {
                model: UsersModel,
                as: "perform_by",
                attributes: ["id", "name", "email"]
              }
            ],
            order: [["id", "DESC"]]
          })
        ]);

        dashboardData = {
          total_offices: totalOffices,
          total_areas: totalAreas,
          total_employees: totalEmployees,
          total_categories: totalCategories,
          total_active_assets: totalActiveAssets,
          total_inactive_assets: totalInactiveAssets,
          recent_activities: recentActivities
        };

      } else {

        const assignments = await UserAreasModel.findAll({
          where: { user_id: userId },
          attributes: ["area_id"]
        });

        const areaIds = assignments.map((item: any) => item.area_id);

        const [
          totalAssignedAreas,
          totalActiveAssets,
          totalInactiveAssets,
          recentActivities
        ] = await Promise.all([
          UserAreasModel.count({
            where: { user_id: userId }
          }),
          AssetsModel.count({
            where: {
              area_id: areaIds,
              status: 1
            }
          }),
          AssetsModel.count({
            where: {
              area_id: areaIds,
              status: 0
            }
          }),
          AssetHistoriesModel.findAll({
            limit: 10,
            include: [
              {
                model: AssetsModel,
                as: "asset",
                where: {
                  area_id: areaIds
                }
              },
              {
                model: UsersModel,
                as: "perform_by",
                attributes: ["id", "name", "email"]
              }
            ],
            order: [["id", "DESC"]]
          })
        ]);

        dashboardData = {
          total_assigned_areas: totalAssignedAreas,
          total_active_assets: totalActiveAssets,
          total_inactive_assets: totalInactiveAssets,
          recent_activities: recentActivities
        };
      }

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(
          STATUS_SUCCESS_CODE,
          true,
          "Dashboard data fetched successfully",
          dashboardData
        )
      );

    } catch (error) {
      console.error("Dashboard Error:", error);

      return res.status(SERVER_ERROR).json(
        formatResponse(
          SERVER_ERROR,
          false,
          "Something went wrong",
          {}
        )
      );
    }
  };

}
