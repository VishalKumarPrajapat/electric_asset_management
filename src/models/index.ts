import { AreasModel } from "./AreasModel"; 
import { AssetsModel } from "./AssetsModel";
import { OfficesModel } from "./OfficesModel";
import { UserAreasModel } from "./UserAreasModel";
import { UsersModel } from "./UsersModel";
import { AssetCategoriesModel } from "./AssetCategoriesModel";
import { AssetHistoriesModel } from "./AssetHistoriesModel";


/** Office -> Area */
OfficesModel.hasMany(AreasModel, { foreignKey: "office_id", as: "areas" });
AreasModel.belongsTo(OfficesModel, { foreignKey: "office_id", as: "office" });



UsersModel.hasMany(UserAreasModel, { foreignKey: "user_id", as: "user_areas" });
AreasModel.hasMany(UserAreasModel, { foreignKey: "area_id", as: "user_areas" });
UserAreasModel.belongsTo(UsersModel, { foreignKey: "user_id", as: "user" });
UserAreasModel.belongsTo(AreasModel, { foreignKey: "area_id", as: "area" });



UsersModel.hasMany(UserAreasModel, { foreignKey: "assigned_by", as: "assigned_user_areas" });
UserAreasModel.belongsTo(UsersModel, { foreignKey: "assigned_by", as: "assigned_by_user" });


// Area TO Asste
AreasModel.hasMany(AssetsModel, { foreignKey: "area_id", as: "assets" });
AssetsModel.belongsTo(AreasModel, { foreignKey: "area_id", as: "area" });



// Category TOO Asste
AssetCategoriesModel.hasMany(AssetsModel, { foreignKey: "category_id", as: "assets" });
AssetsModel.belongsTo(AssetCategoriesModel, { foreignKey: "category_id", as: "category" });


// Asset TO AssetHistory
AssetsModel.hasMany(AssetHistoriesModel, { foreignKey: "asset_id", as: "asset_histories" });
AssetHistoriesModel.belongsTo(AssetsModel, { foreignKey: "asset_id", as: "asset" });



// user To asset History
UsersModel.hasMany(AssetHistoriesModel, { foreignKey: "user_id", as: "asset_changes" });
AssetHistoriesModel.belongsTo(UsersModel, { foreignKey: "user_id", as: "perform_by" });




/** Export all models */
export {
  AreasModel,
  OfficesModel,
  UserAreasModel,
  AssetsModel,
  UsersModel,
  AssetCategoriesModel,
  AssetHistoriesModel
};
