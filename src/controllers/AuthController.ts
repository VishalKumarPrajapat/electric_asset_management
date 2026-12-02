
import { Request, Response } from "express";
import bcrypt from "bcrypt";

import { createToken } from "../utils/createToken";
import { AuthenticatedRequest } from "../middilewares/auth.middleware";
import { UsersModel } from "../models";
import {
    formatResponse,
    NOT_FOUND_ERROR_CODE,
    SERVER_ERROR,
    STATUS_SUCCESS_CODE
} from "../utils/constants";

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
});

export class AuthController {

    // LOGIN API
    Login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Email and password are required"
                });
            }

            const user: any = await UsersModel.findOne({
                where: { email: email.trim().toLowerCase() }
            });

            if (!user || !user.status) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const isPasswordValid = await bcrypt.compare(
                password,
                user.password
            );

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }

            const token = createToken({
                id: user.id,
                role: user.role
            });

            const cookieName = process.env.COOKIE_NAME || "auth_token";

            res.cookie(cookieName, token, cookieOptions());

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(STATUS_SUCCESS_CODE, true, "Login successful", {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                })
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(SERVER_ERROR, false, "Internal server error")
            );
        }
    };


    // GET ME API - LOGGED IN USER DETAILS
    GetMe = async (req: AuthenticatedRequest, res: Response) => {
        try {
            const userId = req.user?.id;

            if (!userId) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            const user: any = await UsersModel.findByPk(userId, {
                attributes: [
                    "id",
                    "name",
                    "email",
                    "role",
                    "status",
                    "createdAt"
                ]
            });

            if (!user || !user.status) {
                return res.status(NOT_FOUND_ERROR_CODE).json(
                    formatResponse(
                        NOT_FOUND_ERROR_CODE,
                        false,
                        "User not found"
                    )
                );
            }

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "User details fetched successfully",
                    user
                )
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(SERVER_ERROR, false, "Internal server error")
            );
        }
    };


    // LOGOUT API
    Logout = async (req: Request, res: Response) => {
        try {
            const cookieName = process.env.COOKIE_NAME || "auth_token";

            res.clearCookie(cookieName, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/"
            });

            return res.status(STATUS_SUCCESS_CODE).json(
                formatResponse(
                    STATUS_SUCCESS_CODE,
                    true,
                    "Logout successful"
                )
            );

        } catch (error) {
            return res.status(SERVER_ERROR).json(
                formatResponse(SERVER_ERROR, false, "Internal server error")
            );
        }
    };

}
