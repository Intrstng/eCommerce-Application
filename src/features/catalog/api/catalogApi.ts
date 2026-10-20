// import { apiRoot } from '../../../common/api/commercetools';
// import { projectKey } from '../../../common/api/commercetools-config';
// import type { CatalogCategory, CatalogProduct } from './catalogApi.interfaces';
// import type { Category } from '@commercetools/platform-sdk';
// import {
//     setProductDataFromProjectionResponse,
//     setProductDataFromResponse,
// } from '../utils/set-product-data-from-response';
// import type { ProductsQueryArguments, ProductType, SearchParameters } from './interfaces';
//
// export const ITEMS_ON_PAGE_DEFAULT = 6;
// const ITEMS_DATA_CHUNK_SIZE = 30;
//
// export const catalogAPI = {
//     async fetchProducts(
//         searchParameters?: SearchParameters,
//         allProductTypes?: ProductType[],
//         categoryType?: string
//     ): Promise<CatalogProduct[]> {
//         try {
//             let categoryId = '';
//             const currentPage: string = searchParameters?.currentPage ?? '1';
//             const offset = (Number(currentPage) - 1) * ITEMS_ON_PAGE_DEFAULT;
//
//             if (categoryType) {
//                 const categories = await this.getCategories();
//                 const category = categories.find(cat => cat.key?.toLowerCase() === categoryType.toLowerCase());
//
//                 if (category) {
//                     categoryId = category.id;
//                 }
//             }
//
//             const queryArguments: ProductsQueryArguments = {
//                 staged: false,
//             };
//
//             if (searchParameters?.search?.trim()) {
//                 queryArguments['text.en'] = searchParameters?.search?.trim();
//             }
//
//             const filters = [];
//             if (searchParameters?.material?.trim()) {
//                 filters.push(`variants.attributes.material.key:"${searchParameters?.material?.trim()}"`);
//             }
//             if (searchParameters?.gender?.trim()) {
//                 filters.push(`variants.attributes.gender.key:"${searchParameters?.gender?.trim()}"`);
//             }
//
//             const productTypeName = searchParameters?.productType?.trim();
//             if (productTypeName && allProductTypes) {
//                 const selectedType = allProductTypes.find(type => type.name === productTypeName);
//                 if (selectedType) {
//                     filters.push(`productType.id:"${selectedType.id}"`);
//                 }
//             }
//
//             if (categoryId.length > 0) {
//                 filters.push(`categories.id: subtree("${categoryId.trim()}")`);
//             }
//
//             if (filters.length > 0) {
//                 queryArguments['filter.query'] = filters;
//             }
//
//             const response = await apiRoot
//                 .withProjectKey({ projectKey })
//                 .productProjections()
//                 .search()
//                 .get({
//                     queryArgs: {
//                         ...queryArguments,
//                         limit: ITEMS_ON_PAGE_DEFAULT,
//                         offset,
//                     },
//                 })
//                 .execute();
//
//             return setProductDataFromProjectionResponse(response.body);
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch products: ${error.message}`)
//                     : new Error('Failed to fetch products: Unknown error occurred');
//             throw error_;
//         }
//     },
//
//     async fetchAllProductsForSlider(): Promise<CatalogProduct[]> {
//         const allProducts: CatalogProduct[] = [];
//         let offset = 0;
//
//         try {
//             while (true) {
//                 const response = await apiRoot
//                     .withProjectKey({ projectKey })
//                     .productProjections()
//                     .search()
//                     .get({
//                         queryArgs: {
//                             limit: ITEMS_DATA_CHUNK_SIZE,
//                             offset: offset,
//                         },
//                     })
//                     .execute();
//
//                 const products = setProductDataFromProjectionResponse(response.body);
//                 allProducts.push(...products);
//
//                 if (products.length < ITEMS_DATA_CHUNK_SIZE) break;
//                 offset += ITEMS_DATA_CHUNK_SIZE;
//             }
//
//             return allProducts;
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch all products: ${error.message}`)
//                     : new Error('Failed to fetch all products: Unknown error occurred');
//             throw error_;
//         }
//     },
//
//     async getCategories(): Promise<Category[]> {
//         const response = await apiRoot.withProjectKey({ projectKey }).categories().get().execute();
//         return response.body.results;
//     },
//
//     async getProductsByCategory(categoryType: string): Promise<CatalogProduct[]> {
//         try {
//             const categories = await this.getCategories();
//             const category = categories.find(cat => cat.key?.toLowerCase() === categoryType.toLowerCase());
//
//             if (!category) {
//                 throw new Error(`Category ${categoryType} not found`);
//             }
//
//             const response = await apiRoot
//                 .withProjectKey({ projectKey })
//                 .products()
//                 .get({
//                     queryArgs: {
//                         where: `masterData(current(categories(id="${category.id}")))`,
//                     },
//                 })
//                 .execute();
//
//             return setProductDataFromResponse(response.body.results);
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch products: ${error.message}`)
//                     : new Error('Failed to fetch products: Unknown error occurred');
//             throw error_;
//         }
//     },
//
//     async getSingleProductByID(id: string): Promise<CatalogProduct | undefined> {
//         try {
//             const response = await apiRoot
//                 .withProjectKey({ projectKey })
//                 .products()
//                 .get({
//                     queryArgs: {
//                         where: `id="${id}"`,
//                         expand: 'productType',
//                     },
//                 })
//                 .execute();
//
//             const products = setProductDataFromResponse(response.body.results);
//             return products.length > 0 ? products[0] : undefined;
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch single product by ID: ${error.message}`)
//                     : new Error('Failed to fetch single product by ID: Unknown error occurred');
//             throw error_;
//         }
//     },
//
//     async getProductByID(id: string): Promise<CatalogProduct> {
//         try {
//             const product = await this.getSingleProductByID(id);
//             if (!product) {
//                 throw new Error(`Product with ID ${id} not found`);
//             }
//             return product;
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch product by ID: ${error.message}`)
//                     : new Error('Failed to fetch product by ID: Unknown error occurred');
//             throw error_;
//         }
//     },
//
//     // ToDo: Check will we use fetchCategories function in the future:
//     async fetchCategories(): Promise<CatalogCategory[]> {
//         try {
//             const response = await apiRoot.withProjectKey({ projectKey }).categories().get().execute();
//             const productsResponse = await apiRoot
//                 .withProjectKey({ projectKey })
//                 .products()
//                 .get({
//                     queryArgs: {
//                         staged: false,
//                     },
//                 })
//                 .execute();
//
//             const categoryProductCount = new Map<string, number>();
//             productsResponse.body.results.forEach(product => {
//                 product.masterData.current.categories.forEach(category => {
//                     const count = categoryProductCount.get(category.id) ?? 0;
//                     categoryProductCount.set(category.id, count + 1);
//                 });
//             });
//
//             const categories = response.body.results.map(category => ({
//                 externalId: category.externalId,
//                 id: category.id,
//                 key: category.key,
//                 name: category.name,
//                 orderHint: category.orderHint,
//                 slug: category.slug,
//                 productCount: categoryProductCount.get(category.id) ?? 0,
//                 description: category.description,
//             }));
//
//             return categories;
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch categories: ${error.message}`)
//                     : new Error('Failed to fetch categories: Unknown error occurred');
//             throw error_;
//         }
//     },
//
//     async fetchProductTypes(): Promise<ProductType[]> {
//         try {
//             const response = await apiRoot.withProjectKey({ projectKey }).productTypes().get().execute();
//
//             return response.body.results;
//         } catch (error: unknown) {
//             const error_ =
//                 error instanceof Error
//                     ? new Error(`Failed to fetch product types: ${error.message}`)
//                     : new Error('Failed to fetch product types: Unknown error occurred');
//             throw error_;
//         }
//     },
// };

import { apiRoot } from '../../../common/api/commercetools';
import { projectKey } from '../../../common/api/commercetools-config';
import type { CatalogCategory, CatalogProduct } from './catalogApi.interfaces';
import type { Category, Product, ProductSearchRequest } from '@commercetools/platform-sdk';
import { setProductDataFromResponse } from '../utils/set-product-data-from-response';
import type { ProductType, SearchParameters } from './interfaces';

export const ITEMS_ON_PAGE_DEFAULT = 6;
const ITEMS_DATA_CHUNK_SIZE = 30;
const PRODUCTS_QUERY_LIMIT = 100;

type ProductSearchQuery = NonNullable<ProductSearchRequest['query']>;

function buildProductSearchQuery(
    searchParameters: SearchParameters | undefined,
    allProductTypes: ProductType[] | undefined,
    categoryId: string
): ProductSearchQuery | undefined {
    const filters: ProductSearchQuery[] = [];

    const search = searchParameters?.search?.trim();

    if (search) {
        filters.push({
            fullText: {
                field: 'name',
                language: 'en',
                value: search,
            },
        });
    }

    const material = searchParameters?.material?.trim();

    if (material) {
        filters.push({
            filter: [
                {
                    exact: {
                        field: 'variants.attributes.material.key',
                        fieldType: 'enum',
                        value: material,
                    },
                },
            ],
        });
    }

    const gender = searchParameters?.gender?.trim();

    if (gender) {
        filters.push({
            filter: [
                {
                    exact: {
                        field: 'variants.attributes.gender.key',
                        fieldType: 'enum',
                        value: gender,
                    },
                },
            ],
        });
    }

    const productTypeName = searchParameters?.productType?.trim();

    if (productTypeName && allProductTypes) {
        const selectedType = allProductTypes.find(type => type.name === productTypeName);

        if (selectedType) {
            filters.push({
                filter: [
                    {
                        exact: {
                            field: 'productType',
                            value: selectedType.id,
                        },
                    },
                ],
            });
        }
    }

    if (categoryId) {
        filters.push({
            filter: [
                {
                    exact: {
                        field: 'categoriesSubTree',
                        value: categoryId,
                    },
                },
            ],
        });
    }

    const [firstFilter] = filters;

    if (filters.length === 1 && firstFilter) {
        return firstFilter;
    }

    if (filters.length > 1) {
        return { and: filters };
    }

    return undefined;
}

async function searchProductIds(limit: number, offset: number, query?: ProductSearchQuery): Promise<string[]> {
    const response = await apiRoot
        .withProjectKey({ projectKey })
        .products()
        .search()
        .post({
            body: {
                ...(query ? { query } : {}),
                limit,
                offset,
            },
        })
        .execute();

    return response.body.results.map(result => result.id);
}

async function fetchProductsByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) {
        return [];
    }

    const response = await apiRoot
        .withProjectKey({ projectKey })
        .products()
        .get({
            queryArgs: {
                where: `id in (${ids.map(id => `"${id}"`).join(',')})`,
                expand: 'productType',
                limit: ids.length,
            },
        })
        .execute();

    return ids.reduce<Product[]>((orderedProducts, id) => {
        const product = response.body.results.find(item => item.id === id);

        if (product) {
            orderedProducts.push(product);
        }

        return orderedProducts;
    }, []);
}

export const catalogAPI = {
    async fetchProducts(
        searchParameters?: SearchParameters,
        allProductTypes?: ProductType[],
        categoryType?: string
    ): Promise<CatalogProduct[]> {
        try {
            let categoryId = '';

            const currentPage = Number(searchParameters?.currentPage ?? '1');
            const offset = (Math.max(1, currentPage) - 1) * ITEMS_ON_PAGE_DEFAULT;

            if (categoryType) {
                const categories = await this.getCategories();

                const category = categories.find(cat => cat.key?.toLowerCase() === categoryType.toLowerCase());

                if (category) {
                    categoryId = category.id;
                }
            }

            const query = buildProductSearchQuery(searchParameters, allProductTypes, categoryId);

            const ids = await searchProductIds(ITEMS_ON_PAGE_DEFAULT, offset, query);

            const products = await fetchProductsByIds(ids);

            return setProductDataFromResponse(products);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch products: ${message}`);
        }
    },

    async fetchAllProductsForSlider(): Promise<CatalogProduct[]> {
        const allProducts: CatalogProduct[] = [];
        let offset = 0;

        try {
            while (true) {
                const ids = await searchProductIds(ITEMS_DATA_CHUNK_SIZE, offset);

                if (ids.length === 0) {
                    break;
                }

                const products = await fetchProductsByIds(ids);

                allProducts.push(...setProductDataFromResponse(products));

                if (ids.length < ITEMS_DATA_CHUNK_SIZE) {
                    break;
                }

                offset += ids.length;
            }

            return allProducts;
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch all products: ${message}`);
        }
    },

    async getCategories(): Promise<Category[]> {
        const response = await apiRoot.withProjectKey({ projectKey }).categories().get().execute();

        return response.body.results;
    },

    async getProductsByCategory(categoryType: string): Promise<CatalogProduct[]> {
        try {
            const categories = await this.getCategories();

            const category = categories.find(cat => cat.key?.toLowerCase() === categoryType.toLowerCase());

            if (!category) {
                throw new Error(`Category ${categoryType} not found`);
            }

            const response = await apiRoot
                .withProjectKey({ projectKey })
                .products()
                .get({
                    queryArgs: {
                        where: `masterData(current(categories(id="${category.id}")))`,
                        expand: 'productType',
                    },
                })
                .execute();

            return setProductDataFromResponse(response.body.results);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch products: ${message}`);
        }
    },

    async getSingleProductByID(id: string): Promise<CatalogProduct | undefined> {
        try {
            const response = await apiRoot
                .withProjectKey({ projectKey })
                .products()
                .get({
                    queryArgs: {
                        where: `id="${id}"`,
                        expand: 'productType',
                    },
                })
                .execute();

            const products = setProductDataFromResponse(response.body.results);

            return products.length > 0 ? products[0] : undefined;
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch single product by ID: ${message}`);
        }
    },

    async getProductByID(id: string): Promise<CatalogProduct> {
        try {
            const product = await this.getSingleProductByID(id);

            if (!product) {
                throw new Error(`Product with ID ${id} not found`);
            }

            return product;
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch product by ID: ${message}`);
        }
    },

    async fetchCategories(): Promise<CatalogCategory[]> {
        try {
            const response = await apiRoot.withProjectKey({ projectKey }).categories().get().execute();

            const categoryProductCount = new Map<string, number>();
            let offset = 0;

            while (true) {
                const productsResponse = await apiRoot
                    .withProjectKey({ projectKey })
                    .products()
                    .get({
                        queryArgs: {
                            limit: PRODUCTS_QUERY_LIMIT,
                            offset,
                        },
                    })
                    .execute();

                const products = productsResponse.body.results;

                products.forEach(product => {
                    product.masterData.current.categories.forEach(category => {
                        const count = categoryProductCount.get(category.id) ?? 0;

                        categoryProductCount.set(category.id, count + 1);
                    });
                });

                if (products.length < PRODUCTS_QUERY_LIMIT) {
                    break;
                }

                offset += products.length;
            }

            return response.body.results.map(category => ({
                externalId: category.externalId,
                id: category.id,
                key: category.key,
                name: category.name,
                orderHint: category.orderHint,
                slug: category.slug,
                productCount: categoryProductCount.get(category.id) ?? 0,
                description: category.description,
            }));
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch categories: ${message}`);
        }
    },

    async fetchProductTypes(): Promise<ProductType[]> {
        try {
            const response = await apiRoot.withProjectKey({ projectKey }).productTypes().get().execute();

            return response.body.results;
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';

            throw new Error(`Failed to fetch product types: ${message}`);
        }
    },
};
