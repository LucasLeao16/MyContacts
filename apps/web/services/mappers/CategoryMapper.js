const CategoryMapper = {
  toDomain(persistenceCategory) {
    return {
      id: persistenceCategory.id,
      name: persistenceCategory.name,
    };
  },
};

export default CategoryMapper;
