"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { IProduct } from "@/app/types/ProductTypes";

const PRODUCTS_API = "https://openapi.programming-hero.com/api/bazardor/products";

function parseProductList(data: unknown): IProduct[] {
    if (Array.isArray(data)) return data;
    if (data && typeof data === "object") {
        const record = data as { products?: IProduct[]; data?: IProduct[] };
        return record.products ?? record.data ?? [];
    }
    return [];
}

type SortOption = "default" | "price-asc" | "price-desc" | "change" | "name";

const toBanglaNumber = (num: number) => {
    if (num === undefined || num === null || Number.isNaN(Number(num))) return "";
    return Number(num).toLocaleString("bn-BD");
};

const formatUnitBn = (unit: string) => {
    const units: Record<string, string> = {
        kg: "কেজি",
        litre: "লিটার",
        dozen: "ডজন",
        piece: "পিস",
        gram: "গ্রাম",
        packet: "প্যাকেট",
        bottle: "বোতল",
        pound: "পাউন্ড",
    };
    const label = units[unit.toLowerCase()] || unit;
    return `প্রতি ${label}`;
};

function sortProducts(list: IProduct[], sort: SortOption): IProduct[] {
    const copy = [...list];
    switch (sort) {
        case "price-asc":
            return copy.sort((a, b) => a.today - b.today);
        case "price-desc":
            return copy.sort((a, b) => b.today - a.today);
        case "change":
            return copy.sort(
                (a, b) =>
                    Math.abs(b.change?.pct ?? 0) - Math.abs(a.change?.pct ?? 0)
            );
        case "name":
            return copy.sort((a, b) => a.nameBn.localeCompare(b.nameBn, "bn"));
        default:
            return copy.sort((a, b) => a.id - b.id);
    }
}

function ChangeBadge({ product }: { product: IProduct }) {
    const dir = product.change?.dir;
    const pctValue = Math.abs(Number(product.change?.pct ?? 0));

    if (dir === "flat" || pctValue === 0) {
        return (
            <span className="badge bg-gray-50 text-gray-500 border-gray-100 font-semibold text-xs px-2.5 py-3 rounded-full shrink-0">
                — {toBanglaNumber(0)}%
            </span>
        );
    }

    if (dir === "down") {
        return (
            <span className="badge bg-red-50 text-green-500 border-red-100 font-semibold text-xs px-2.5 py-3 rounded-full shrink-0">
                ▼ {toBanglaNumber(pctValue)}%
            </span>
        );
    }

    return (
        <span className="badge bg-red-50 text-red-500 border-red-100 font-semibold text-xs px-2.5 py-3 rounded-full shrink-0">
            ▲ {toBanglaNumber(pctValue)}%
        </span>
    );
}

export default function CategoryPage({ categoryId }: { categoryId: string }) {
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [sort, setSort] = useState<SortOption>("default");

    useEffect(() => {
        let cancelled = false;

        async function loadCategoryProducts() {
            setLoading(true);
            try {
                const res = await fetch(
                    `${PRODUCTS_API}?category=${encodeURIComponent(categoryId)}`
                );
                if (!res.ok) throw new Error("Failed to fetch category products");

                const productList = parseProductList(await res.json());
                if (!cancelled) setProducts(productList);
            } catch (error) {
                console.error(error);
                if (!cancelled) setProducts([]);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadCategoryProducts();
        return () => {
            cancelled = true;
        };
    }, [categoryId]);

    const categoryMeta = useMemo(() => {
        const first = products[0];
        if (!first) return null;
        return {
            nameBn: first.categoryNameBn,
            icon: first.categoryIcon,
        };
    }, [products]);

    const categoryProducts = useMemo(
        () => sortProducts(products, sort),
        [products, sort]
    );

    if (loading) {
        return (
            <main className="bg-[#f1f6f1] pb-10">
                <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-4">
                    <div className="h-28 bg-white rounded-2xl border border-gray-100 animate-pulse" />
                    <div className="h-14 bg-white rounded-2xl border border-gray-100 animate-pulse" />
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div
                                key={i}
                                className="h-36 bg-white rounded-2xl border border-gray-100 animate-pulse"
                            />
                        ))}
                    </div>
                </div>
            </main>
        );
    }

    if (!categoryMeta) {
        return (
            <main className="bg-[#f1f6f1] pb-10">
                <div className="w-full max-w-7xl mx-auto px-4 py-10">
                    <p className="text-center text-gray-600 bg-white rounded-2xl p-8 border border-gray-100">
                        এই ক্যাটাগরিতে কোনো পণ্য নেই বা ক্যাটাগরি পাওয়া যায়নি।{" "}
                        <Link href="/" className="text-emerald-700 font-medium hover:underline">
                            হোমে ফিরুন
                        </Link>
                    </p>
                </div>
            </main>
        );
    }

    return (
        <main className="bg-[#f1f6f1] pb-10">
            <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 flex items-center gap-4">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gray-50 flex items-center justify-center shrink-0">
                        <span className="text-4xl sm:text-5xl">{categoryMeta.icon}</span>
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                            {categoryMeta.nameBn}
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {toBanglaNumber(categoryProducts.length)}টি পণ্যের আজকের দাম ও
                            পরিবর্তন
                        </p>
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 sm:px-5 py-3 flex items-center justify-end gap-3">
                    <span className="text-sm font-medium text-gray-700">সাজান</span>
                    <select
                        value={sort}
                        onChange={(e) => setSort(e.target.value as SortOption)}
                        className="select select-bordered select-sm rounded-xl border-gray-200 bg-white text-sm font-medium text-gray-800 min-w-[9rem]"
                        aria-label="পণ্য সাজান"
                    >
                        <option value="default">ডিফল্ট</option>
                        <option value="price-asc">দাম (কম → বেশি)</option>
                        <option value="price-desc">দাম (বেশি → কম)</option>
                        <option value="change">সর্বোচ্চ পরিবর্তন</option>
                        <option value="name">নাম (অ-য)</option>
                    </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {categoryProducts.map((product) => (
                            <Link
                                key={product.id}
                                href={`/products/${product.slug}`}
                                className="card bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md hover:border-emerald-200 transition-all p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[9.5rem]"
                            >
                                <div className="flex items-center gap-3.5">
                                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                        <span className="text-3xl">{product.categoryIcon}</span>
                                    </div>
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-gray-900 text-base truncate">
                                            {product.nameBn}
                                        </h3>
                                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                                            {formatUnitBn(product.unit)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-end justify-between gap-2">
                                    <div>
                                        <p className="text-[11px] text-gray-400 leading-tight">
                                            আজকের দাম
                                        </p>
                                        <p className="text-lg sm:text-xl font-bold text-gray-900 mt-0.5">
                                            {toBanglaNumber(product.today)}{" "}
                                            <span className="text-sm font-semibold text-gray-700">
                                                টাকা
                                            </span>
                                        </p>
                                    </div>
                                    <ChangeBadge product={product} />
                                </div>
                            </Link>
                        ))}
                </div>
            </div>
        </main>
    );
}