import CategoryPage from "@/app/components/CategoryPage";

type CategoryRouteProps = {
    params: Promise<{ id: string }>;
};

export default async function CategoryRoutePage({ params }: CategoryRouteProps) {
    const { id } = await params;
    return <CategoryPage categoryId={id} />;
}