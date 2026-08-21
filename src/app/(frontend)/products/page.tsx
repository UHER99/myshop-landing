import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import type { Where } from 'payload'
import { getCurrentUser } from '@/frontend-component/lib/auth-server'
import ProductTabs from '@/frontend-component/features/products/components/ProductTabs'
import ProductCard from '@/frontend-component/features/products/components/ProductCard'
import type { Product, ProductType } from '@/payload-types'
import { ShoppingBag } from 'lucide-react'

export const dynamic = 'force-dynamic'

interface ProductsPageProps {
  searchParams: Promise<{
    type?: string
  }>
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/login')
  }

  const { type: typeSlug } = await searchParams
  const payload = await getPayload({ config: configPromise })

  // Fetch all product types for tabs
  const productTypesResult = await payload.find({
    collection: 'productTypes',
    overrideAccess: false,
    sort: 'name',
    limit: 100,
  })
  const productTypes = productTypesResult.docs as ProductType[]

  // Build query for products
  const where: Where = {}
  if (typeSlug) {
    where['productType.slug'] = {
      equals: typeSlug,
    }
  }

  // Fetch products with user access control enforced
  const productsResult = await payload.find({
    collection: 'products',
    where,
    user,
    overrideAccess: false,
    depth: 2,
    sort: '-createdAt',
  })
  const products = productsResult.docs as Product[]

  const activeTypeName = typeSlug
    ? productTypes.find((pt) => pt.slug === typeSlug)?.name || 'Filtered'
    : 'All'

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Products Catalog
        </h1>
        <p className="mt-2 text-base text-text-secondary">
          Explore our exclusive collection of products and items.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-8">
        <ProductTabs productTypes={productTypes} currentSlug={typeSlug} />
      </div>

      {/* Products Grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-neutral-100 text-text-secondary">
            <ShoppingBag className="size-7 opacity-40" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-text-primary">
            No products found in {activeTypeName}
          </h3>
          <p className="mt-1 text-sm text-text-secondary">
            {typeSlug
              ? 'Try selecting another category or check back later.'
              : 'There are currently no products available in the catalog.'}
          </p>
        </div>
      )}
    </div>
  )
}
