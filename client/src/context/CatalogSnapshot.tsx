import { createContext, useContext } from 'react';
import type { Product } from '../types';
export const CatalogSnapshot = createContext<Product[]>([]);
export const useCatalogSnapshot = () => useContext(CatalogSnapshot);
