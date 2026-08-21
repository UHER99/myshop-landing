import Image from 'next/image'
import type { Product, Media, ProductType } from '@/payload-types'
import { Package, Tag } from 'lucide-react'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const media = typeof product.image === 'object' && product.image !== null ? (product.image as Media) : null
  const imageUrl = media?.url
  const productType =
    typeof product.productType === 'object' && product.productType !== null
      ? (product.productType as ProductType)
      : null

  const isOutOfStock = product.stock !== undefined && product.stock !== null && product.stock <= 0

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-neutral-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={media?.alt || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-text-secondary">
            <Package className="size-12 opacity-30" />
          </div>
        )}

        {/* Product Type Badge */}
        {productType && (
          <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-text-primary shadow-sm backdrop-blur-xs">
            <Tag className="size-3 text-text-secondary" />
            <span>{productType.name}</span>
          </div>
        )}

        {/* Stock Status Badge */}
        {isOutOfStock && (
          <div className="absolute top-3 right-3 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 shadow-sm">
            Out of Stock
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="line-clamp-2 text-base font-semibold text-text-primary group-hover:text-btn-primary">
          {product.name}
        </h3>

        <div className="mt-auto pt-3 flex items-center justify-between">
          <div className="text-lg font-bold text-text-primary">
            ${Number(product.price).toFixed(2)}
          </div>

          {product.stock !== undefined && product.stock !== null && product.stock > 0 && (
            <span className="text-xs text-text-secondary">
              {product.stock} in stock
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
