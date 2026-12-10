import apiClient from "./apiClient";
import CategoryMapper from "./mappers/CategoryMapper";

const CategoriesService = {
  async listCategories(signal) {
    const categories = await apiClient.get("/categories", { signal });
    return categories.map(CategoryMapper.toDomain);
  },
};

export default CategoriesService;
