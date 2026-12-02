
import { AreasModel } from "../models";
import { Request, Response } from "express";
import {
    formatResponse,
    NOT_FOUND_ERROR_CODE,
    SERVER_ERROR,
    STATUS_SUCCESS_CODE,
    VALIDATION_ERROR_CODE
} from "../utils/constants";

export class AreasController {

    // CREATE AREA
    Create = async (req: Request, res: Response) => {
        try {
            const { office_id, name, description } = req.body;

            // Validation
            if (!office_id || !name) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Office ID and area name are required"
                    )
                );
            }

            // Check duplicate area in same office
            const existingArea = await AreasModel.findOne({
                where: {
                    office_id,
                    name: name.trim()
                }
            });

            if (existingArea) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Area already exists in this office"
                    )
                );
            }

            // Create area
            const createdArea = await AreasModel.create({
                office_id,
                name: name.trim(),
                description: description || null
            });

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Area created successfully",
                    createdArea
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


    // LIST AREAS BY OFFICE ID
    List = async (req: Request, res: Response) => {
        try {
            const { head_office_id } = req.params;

            const areasList = await AreasModel.findAll({
                where: {
                    office_id: head_office_id
                },
                order: [["id", "DESC"]]
            });

            if (areasList.length > 0) {
                return res.status(STATUS_SUCCESS_CODE).json(
                    formatResponse(
                        STATUS_SUCCESS_CODE,
                        true,
                        "Areas fetched successfully",
                        areasList
                    )
                );
            }

            return res.status(NOT_FOUND_ERROR_CODE).json(
                formatResponse(
                    NOT_FOUND_ERROR_CODE,
                    false,
                    "No areas found"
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


    // AREA DETAILS BY ID
    Details = async (req: Request, res: Response) => {
        try {
            const { id }:any = req.params;

            const area = await AreasModel.findByPk(id);

            if (!area) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Area not found"
                    )
                );
            }

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Area fetched successfully",
                    area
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


    // UPDATE AREA
    Update = async (req: Request, res: Response) => {
        try {
            const { id }: any = req.params;
            const { office_id, name, description } = req.body;

            const area: any = await AreasModel.findByPk(id);

            if (!area) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Area not found"
                    )
                );
            }

            if (name !== undefined && !name.trim()) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Area name cannot be empty"
                    )
                );
            }

            // Check duplicate name in same office
            const targetOfficeId = office_id ?? area.office_id;
            const targetName = name !== undefined
                ? name.trim()
                : area.name;

            const existingArea = await AreasModel.findOne({
                where: {
                    office_id: targetOfficeId,
                    name: targetName,
                    id: { [require("sequelize").Op.ne]: id }
                }
            });

            if (existingArea) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Area already exists in this office"
                    )
                );
            }

            await area.update({
                ...(office_id !== undefined && { office_id }),
                ...(name !== undefined && { name: name.trim() }),
                ...(description !== undefined && { description })
            });

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Area updated successfully",
                    area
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


    // DELETE AREA
    Delete = async (req: Request, res: Response) => {
        try {
            const { id }:any = req.params;

            const area = await AreasModel.findByPk(id);

            if (!area) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "Area not found"
                    )
                );
            }

            await area.destroy();

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Area deleted successfully"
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
