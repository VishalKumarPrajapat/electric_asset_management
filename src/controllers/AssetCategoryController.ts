
import { Request, Response } from "express";
import { Op } from "sequelize";
import { AssetCategoriesModel } from "../models";
import {
  formatResponse,
  NOT_FOUND_ERROR_CODE,
  SERVER_ERROR,
  STATUS_SUCCESS_CODE,
  VALIDATION_ERROR_CODE
} from "../utils/constants";

export class AssetCategoryController {

  // Create Category
  Create = async (req: Request, res: Response) => {
    try {
      const { name, description } = req.body;

      if (!name || !name.trim()) {
        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE,false, "Category name is required", {})
        );
      }

      const existingCategory = await AssetCategoriesModel.findOne({
        where: {
          name: name.trim()
        }
      });

      if (existingCategory) {
                        return res.status(VALIDATION_ERROR_CODE).json(
                        formatResponse(VALIDATION_ERROR_CODE,   false, "Category already exists",)
        );
      }

      const category = await AssetCategoriesModel
      .create({
        name: name.trim(),
        description: description || null
      });

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Category created successfully", category)
      );

    } catch (error) {
      console.error("Create Category Error:", error);
      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong")
      );
    }
  };


  // List Categories
  List = async (req: Request, res: Response) => {
    try {
      const categories = await AssetCategoriesModel.findAll({
        order: [["id", "DESC"]]
      });

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Categories fetched successfully", categories)
      );

    } catch (error) {
      console.error("List Categories Error:", error);
      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong")
      );
    }
  };


  // Category Details
  Details = async (req: Request, res: Response) => {
    try {
      const { id } :any = req.params;

      const category = await AssetCategoriesModel.findByPk(id);

      if (!category) {
        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Category not found", {})
        );
      }

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Category details fetched successfully", category)
      );

    } catch (error) {
      console.error("Category Details Error:", error);
      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong"  )
      );
    }
  };


  // Update Category
  Update = async (req: Request, res: Response) => {
    try {
      const { id } :any = req.params;
      const { name, description } = req.body;

      const category = await AssetCategoriesModel.findByPk(id);

      if (!category) {
        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Category not found")
        );
      }

      if (name !== undefined && !name.trim()) {
        return res.status(VALIDATION_ERROR_CODE).json(
          formatResponse(VALIDATION_ERROR_CODE, false, "Category name cannot be empty")
        );
      }

      if (name !== undefined) {
        const existingCategory = await AssetCategoriesModel.findOne({
          where: {
            name: name.trim(),
            id: { [Op.ne]: Number(id) }
          }
        });

        if (existingCategory) {
          return res.status(VALIDATION_ERROR_CODE).json(
            formatResponse(VALIDATION_ERROR_CODE, false, "Category name already exists")
          );
        }
      }

      await category.update({
        ...(name !== undefined && { name: name.trim() }),
        ...(description !== undefined && { description })
      });

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Category updated successfully", category)
      );

    } catch (error) {
      console.error("Update Category Error:", error);
      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };


  // Delete Category
  Delete = async (req: Request, res: Response) => {
    try {
      const { id }:any = req.params;

      const category = await AssetCategoriesModel.findByPk(id);

      if (!category) {
        return res.status(NOT_FOUND_ERROR_CODE).json(
          formatResponse(NOT_FOUND_ERROR_CODE, false, "Category not found", {})
        );
      }

      // Category is used by assets, so do not hard-delete it.
      // Deactivate it if your model has a status column.
      await category.destroy();

      return res.status(STATUS_SUCCESS_CODE).json(
        formatResponse(STATUS_SUCCESS_CODE, true, "Category deleted successfully", {})
      );

    } catch (error) {
      console.error("Delete Category Error:", error);
      return res.status(SERVER_ERROR).json(
        formatResponse(SERVER_ERROR, false, "Something went wrong", {})
      );
    }
  };
}
