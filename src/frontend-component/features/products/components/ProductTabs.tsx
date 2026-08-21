import Link from 'next/link'
import type { ProductType } from '@/payload-types'

interface ProductTabsProps {
  productTypes: ProductType[]
  currentSlug?: string
}

export default function ProductTabs({ productTypes, currentSlug }: ProductTabsProps) {
  const isAllActive = !currentSlug

  return (
    <div className="w-full border-b border-border">
      <div className="no-scrollbar -mb-px flex space-x-2 overflow-x-auto pb-px">
        {/* All Tab */}
        <Link
          href="/products"
          scroll={false}
          className={`shrink-0 rounded-t-lg px-4 py-2.5 text-sm font-medium transition-all ${
            isAllActive
              ? 'border-b-2 border-text-primary text-text-primary font-semibold bg-neutral-50/50'
              : 'text-text-secondary hover:border-b-2 hover:border-neutral-300 hover:text-text-primary'
          }`}
        >
          All Products
        </Link>

        {/* Dynamic ProductType Tabs */}
        {productTypes.map((type) => {
          const isActive = currentSlug === type.slug

          return (
            <Link
              key={type.id}
              href={`/products?type=${encodeURIComponent(type.slug)}`}
              scroll={false}
              className={`shrink-0 rounded-t-lg px-4 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'border-b-2 border-text-primary text-text-primary font-semibold bg-neutral-50/50'
                  : 'text-text-secondary hover:border-b-2 hover:border-neutral-300 hover:text-text-primary'
              }`}
            >
              {type.name}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
