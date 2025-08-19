import { ICartItem } from "./icart-item";

export interface ICart {
    id: number;
    userId: string;
    message: string;
    items: ICartItem[];
    totalPrice: number;
}
