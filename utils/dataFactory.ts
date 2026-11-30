import { faker } from '@faker-js/faker';
import { BooleanString, ProductPayload, UserPayload } from '../types/serverest.types';

/**
 * Gera massa de dados dinâmica e única por execução para evitar conflitos de unicidade.
 */
export function buildUser(administrador: BooleanString = 'false'): UserPayload {
  const uniqueSuffix = `${Date.now()}-${faker.string.alphanumeric(6).toLowerCase()}`;
  return {
    nome: faker.person.fullName(),
    email: `qa.${uniqueSuffix}@qa.com.br`,
    password: faker.internet.password({ length: 10 }),
    administrador,
  };
}

export function buildProduct(overrides: Partial<ProductPayload> = {}): ProductPayload {
  const uniqueSuffix = `${Date.now()}-${faker.string.alphanumeric(5).toUpperCase()}`;
  return {
    nome: `${faker.commerce.productName()} ${uniqueSuffix}`,
    preco: faker.number.int({ min: 10, max: 999 }),
    descricao: faker.commerce.productDescription(),
    quantidade: faker.number.int({ min: 5, max: 50 }),
    ...overrides,
  };
}
