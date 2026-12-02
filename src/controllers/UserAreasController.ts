
import { Request, Response } from "express";
import { Op } from "sequelize";

import {
    formatResponse,
    NOT_FOUND_ERROR_CODE,
    SERVER_ERROR,
    STATUS_SUCCESS_CODE,
    VALIDATION_ERROR_CODE
} from "../utils/constants";

import {
    UserAreasModel,
    UsersModel,
    AreasModel
} from "../models";

import { AuthenticatedRequest } from "../middilewares/auth.middleware";


export class UserAreasController {

    // ASSIGN AREA TO EMPLOYEE
    Create = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const { user_id, area_id } = req.body;

            if (!user_id || !area_id) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "User ID and Area ID are required"
                    )
                );
            }

            // Check employee
            const user:any = await UsersModel.findByPk(user_id);

            if (!user || !user.status) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Employee not found"
                    )
                );
            }

            // Check area
            const area = await AreasModel.findByPk(area_id);

            if (!area) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Area not found"
                    )
                );
            }

            // Check duplicate assignment
            const existingAssignment = await UserAreasModel.findOne({
                where: {
                    user_id,
                    area_id
                }
            });

            if (existingAssignment) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "This area is already assigned to this employee"
                    )
                );
            }

            const assignedArea = await UserAreasModel.create({
                user_id,
                area_id,
                assigned_by: req.user?.id
            });

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Area assigned successfully",
                    assignedArea
                )
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(
                    SERVER_ERROR,
                    false,
                    "Internal Server Error"
                )
            );
        }
    };


    // LIST EMPLOYEE ASSIGNED AREAS
    List = async (req: Request, res: Response) => {
        try {
            const { user_id } :any = req.params;

            const user = await UsersModel.findByPk(user_id);

            if (!user) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Employee not found"
                    )
                );
            }

            const assignedAreas = await UserAreasModel.findAll({
                where: { user_id },
                include: [
                    {
                        model: AreasModel,
                        as: "area"
                    }
                ],
                order: [["id", "DESC"]]
            });

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Assigned areas fetched successfully",
                    assignedAreas
                )
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(
                    SERVER_ERROR,
                    false,
                    "Internal Server Error"
                )
            );
        }
    };


    // UPDATE ASSIGNED AREA
    Update = async (req: Request, res: Response) => {
        try {
            const { id }:any = req.params;
            const { area_id } = req.body;

            if (!area_id) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Area ID is required"
                    )
                );
            }

            const assignment: any = await UserAreasModel.findByPk(id);

            if (!assignment) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Assignment not found"
                    )
                );
            }

            const area = await AreasModel.findByPk(area_id);

            if (!area) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Area not found"
                    )
                );
            }

            // Check duplicate assignment
            const existingAssignment = await UserAreasModel.findOne({
                where: {
                    user_id: assignment.user_id,
                    area_id,
                    id: { [Op.ne]: id }
                }
            });

            if (existingAssignment) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "This area is already assigned to this employee"
                    )
                );
            }

            await assignment.update({ area_id });

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Assignment updated successfully",
                    assignment
                )
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(
                    SERVER_ERROR,
                    false,
                    "Internal Server Error"
                )
            );
        }
    };


    // REMOVE AREA ASSIGNMENT
    Delete = async (req: Request, res: Response) => {
        try {
            const { id }:any = req.params;

            const assignment = await UserAreasModel.findByPk(id);

            if (!assignment) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Assignment not found"
                    )
                );
            }

            await assignment.destroy();

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Area assignment removed successfully"
                )
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(
                    SERVER_ERROR,
                    false,
                    "Internal Server Error"
                )
            );
        }
    };

}
