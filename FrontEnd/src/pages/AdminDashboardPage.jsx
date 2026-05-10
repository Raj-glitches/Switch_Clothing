import {
  useEffect,
  useState,
} from 'react'

import toast from 'react-hot-toast'

import {
  httpClient,
} from '../lib/httpClient'

export default function AdminDashboardPage() {
  const [
    stats,
    setStats,
  ] = useState(null)

  const [
    products,
    setProducts,
  ] = useState([])

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    form,
    setForm,
  ] = useState({
    title: '',
    brand: '',
    category: '',
    description: '',
    price: '',
    compareAtPrice: '',
    stock: '',
  })

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    try {
      setLoading(true)

      const [
        statsRes,
        productsRes,
      ] = await Promise.all([
        httpClient.get(
          '/api/admin/stats'
        ),

        httpClient.get(
          '/api/products'
        ),
      ])

      setStats(
        statsRes?.stats || {}
      )

      setProducts(
        productsRes?.items || []
      )
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to load admin dashboard'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateProduct(
    e
  ) {
    e.preventDefault()

    try {
      const payload = {
        ...form,
        price: Number(
          form.price
        ),
        compareAtPrice:
          Number(
            form.compareAtPrice
          ),
        stock: Number(
          form.stock
        ),
      }

      await httpClient.post(
        '/api/admin/products',
        payload
      )

      toast.success(
        'Product created'
      )

      setForm({
        title: '',
        brand: '',
        category: '',
        description: '',
        price: '',
        compareAtPrice: '',
        stock: '',
      })

      loadDashboard()
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to create product'
      )
    }
  }

  async function deleteProduct(
    id
  ) {
    try {
      await httpClient.patch(
        `/api/products/${id}`,
        {
          isDeleted: true,
        }
      )

      toast.success(
        'Product deleted'
      )

      loadDashboard()
    } catch (err) {
      console.error(err)

      toast.error(
        'Delete failed'
      )
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        Loading admin dashboard...
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div>
        <h1 className="text-3xl font-bold">
          Admin Dashboard
        </h1>

        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Manage products,
          orders and users
        </p>
      </div>

      {/* STATS */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Products"
          value={
            stats?.productsCount ||
            0
          }
        />

        <StatCard
          title="Orders"
          value={
            stats?.ordersCount ||
            0
          }
        />

        <StatCard
          title="Users"
          value={
            stats?.usersCount ||
            0
          }
        />

        <StatCard
          title="Blocked Users"
          value={
            stats?.blockedUsersCount ||
            0
          }
        />
      </div>

      {/* CREATE PRODUCT */}
      <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
        <h2 className="text-xl font-semibold">
          Add Product
        </h2>

        <form
          onSubmit={
            handleCreateProduct
          }
          className="mt-6 grid gap-4 sm:grid-cols-2"
        >
          <Input
            placeholder="Title"
            value={form.title}
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                title: v,
              }))
            }
          />

          <Input
            placeholder="Brand"
            value={form.brand}
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                brand: v,
              }))
            }
          />

          <Input
            placeholder="Category"
            value={form.category}
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                category: v,
              }))
            }
          />

          <Input
            placeholder="Price"
            value={form.price}
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                price: v,
              }))
            }
          />

          <Input
            placeholder="Compare Price"
            value={
              form.compareAtPrice
            }
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                compareAtPrice:
                  v,
              }))
            }
          />

          <Input
            placeholder="Stock"
            value={form.stock}
            onChange={(v) =>
              setForm((s) => ({
                ...s,
                stock: v,
              }))
            }
          />

          <textarea
            placeholder="Description"
            value={
              form.description
            }
            onChange={(e) =>
              setForm((s) => ({
                ...s,
                description:
                  e.target.value,
              }))
            }
            className="col-span-full min-h-[120px] rounded-2xl border border-black/10 px-4 py-3 outline-none dark:border-white/10 dark:bg-black/30"
          />

          <button
            type="submit"
            className="col-span-full rounded-2xl bg-black px-6 py-4 font-semibold text-white dark:bg-white dark:text-black"
          >
            Create Product
          </button>
        </form>
      </div>

      {/* PRODUCTS */}
      <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
        <h2 className="text-xl font-semibold">
          Products
        </h2>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-black/10 dark:border-white/10">
                <th className="py-3 text-left">
                  Product
                </th>

                <th className="py-3 text-left">
                  Category
                </th>

                <th className="py-3 text-left">
                  Price
                </th>

                <th className="py-3 text-left">
                  Stock
                </th>

                <th className="py-3 text-left">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {products.map(
                (product) => (
                  <tr
                    key={
                      product._id
                    }
                    className="border-b border-black/5 dark:border-white/5"
                  >
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            product
                              ?.images?.[0] ||
                            'https://placehold.co/100x100'
                          }
                          alt={
                            product.title
                          }
                          className="h-14 w-14 rounded-xl object-cover"
                        />

                        <div>
                          <div className="font-semibold">
                            {
                              product.title
                            }
                          </div>

                          <div className="text-sm text-slate-500">
                            {
                              product.brand
                            }
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4">
                      {
                        product.category
                      }
                    </td>

                    <td className="py-4 font-semibold">
                      ₹
                      {
                        product.price
                      }
                    </td>

                    <td className="py-4">
                      {
                        product.stock
                      }
                    </td>

                    <td className="py-4">
                      <button
                        onClick={() =>
                          deleteProduct(
                            product._id
                          )
                        }
                        className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
}) {
  return (
    <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
      <div className="text-sm text-slate-500 dark:text-slate-400">
        {title}
      </div>

      <div className="mt-3 text-3xl font-bold">
        {value}
      </div>
    </div>
  )
}

function Input({
  placeholder,
  value,
  onChange,
}) {
  return (
    <input
      placeholder={
        placeholder
      }
      value={value}
      onChange={(e) =>
        onChange(
          e.target.value
        )
      }
      className="rounded-2xl border border-black/10 px-4 py-3 outline-none dark:border-white/10 dark:bg-black/30"
    />
  )
}