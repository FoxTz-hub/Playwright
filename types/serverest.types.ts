export type BooleanString = 'true' | 'false';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  authorization?: string;
}

export interface UserPayload {
  nome: string;
  email: string;
  password: string;
  administrador: BooleanString;
}

export interface UserResponse extends UserPayload {
  _id: string;
}

export interface CreateEntityResponse {
  message: string;
  _id: string;
}

export interface MessageResponse {
  message: string;
}

export interface ProductPayload {
  nome: string;
  preco: number;
  descricao: string;
  quantidade: number;
}

export interface ProductResponse extends ProductPayload {
  _id: string;
}

export interface ProductsListResponse {
  quantidade: number;
  produtos: ProductResponse[];
}

export interface CartItemPayload {
  idProduto: string;
  quantidade: number;
}

export interface CartPayload {
  produtos: CartItemPayload[];
}

export interface CartProductDetail extends CartItemPayload {
  precoUnitario: number;
}

export interface CartResponse {
  produtos: CartProductDetail[];
  precoTotal: number;
  quantidadeTotal: number;
  idUsuario: string;
  _id: string;
}
