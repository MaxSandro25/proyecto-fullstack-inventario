import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  sku: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
}

const ProductSchema = new Schema<IProduct>({
  sku: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  category: { type: String, required: true },
  imageUrl: { type: String, default: 'https://placeholder.com' }
}, { timestamps: true });

export default mongoose.model<IProduct>('Product', ProductSchema);
