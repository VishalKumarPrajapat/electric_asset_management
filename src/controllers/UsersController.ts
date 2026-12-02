
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { Op, Transaction } from "sequelize";
import { sequelize } from "../config/db";
import {
    formatResponse,
    NOT_FOUND_ERROR_CODE,
    SERVER_ERROR,
    STATUS_SUCCESS_CODE,
    VALIDATION_ERROR_CODE
} from "../utils/constants";
import { UsersModel } from "../models";

/** CONTROLLER */
export class USersController {

    // CREATE
    Create = async (req: Request, res: Response) => {
        let transaction: Transaction | null = null;

        try {
            const {
                name,
                user_name,
                email,
                role,
                password
            } = req.body;

            if (!name || !user_name || !email || !role || !password) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "All fields are required"
                    )
                );
            }

            const existingUser: any = await UsersModel.findOne({
                where: {
                    [Op.or]: [{ user_name }, { email }]
                }
            });

            const errors: string[] = [];

            if (existingUser) {
                if (existingUser.user_name === user_name)
                    errors.push("Username already exists");

                if (existingUser.email === email)
                    errors.push("Email already registered");
            }

            if (errors.length > 0) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Supplier already exists",
                        errors
                    )
                );
            }

            transaction = await sequelize.transaction();

            const hashedPassword = await bcrypt.hash(password, 14);

            const createdUser: any = await UsersModel.create(
                {
                    name,
                    user_name,
                    email,
                    password: hashedPassword,
                    role_id: role,
                    status: 1
                },
                { transaction }
            );

            await transaction.commit();

            const respData = {
                id: createdUser.id,
                name: createdUser.name,
                user_name: createdUser.user_name
            };

            return res.status(STATUS_SUCCESS_CODE).json({
                status: STATUS_SUCCESS_CODE,
                success: true,
                message: "User created successfully",
                respData
            });

        } catch (err: any) {
            if (transaction) {
                await transaction.rollback();
            }

            return res.status(SERVER_ERROR).json(
                formatResponse(
                    SERVER_ERROR,
                    false,
                    "Internal Server Error"
                )
            );
        }
    };


    // UPDATE
    Update = async (req: Request, res: Response) => {
        let transaction: Transaction | null = null;

        try {
            const { id } :any = req.params;
            const {
                name,
                user_name,
                email,
                role,
                password,
                status
            } = req.body;

            const user: any = await UsersModel.findByPk(id);

            if (!user) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "User not found"
                    )
                );
            }

            // Check duplicate username/email excluding current user
            const existingUser: any = await UsersModel.findOne({
                where: {
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        ...(user_name ? [{ user_name }] : []),
                        ...(email ? [{ email }] : [])
                    ]
                }
            });

            const errors: string[] = [];

            if (existingUser) {
                if (user_name && existingUser.user_name === user_name)
                    errors.push("Username already exists");

                if (email && existingUser.email === email)
                    errors.push("Email already registered");
            }

            if (errors.length > 0) {
                return res.status(VALIDATION_ERROR_CODE).json(
                    formatResponse(
                        VALIDATION_ERROR_CODE,
                        false,
                        "Validation failed",
                        errors
                    )
                );
            }

            transaction = await sequelize.transaction();

            const updateData: any = {
                name,
                user_name,
                email,
                role_id: role,
                status
            };

            // Update password only when provided
            if (password) {
                updateData.password = await bcrypt.hash(password, 14);
            }

            // Remove undefined fields so existing values remain unchanged
            Object.keys(updateData).forEach((key) => {
                if (updateData[key] === undefined) {
                    delete updateData[key];
                }
            });

            await user.update(updateData, { transaction });

            await transaction.commit();

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "User updated successfully",
                    {
                        id: user.id,
                        name: user.name,
                        user_name: user.user_name,
                        email: user.email,
                        role_id: user.role_id,
                        status: user.status
                    }
                )
            );

        } catch (err: any) {
            if (transaction) {
                await transaction.rollback();
            }

            return res.status(SERVER_ERROR).json(
                formatResponse(
                    SERVER_ERROR,
                    false,
                    "Internal Server Error"
                )
            );
        }
    };


    // DELETE
    Delete = async (req: Request, res: Response) => {
        try {
            const { id } :any = req.params;

            const user: any = await UsersModel.findByPk(id);

            if (!user) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "User not found"
                    )
                );
            }

            await user.destroy();

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "User deleted successfully"
                )
            );

        } catch (err: any) {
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
