import UpdateCategories from "@/components/Admin/categories/updateCategories/updateCategories";

export default function UpdateCategoryPage({ params }: { params: { id: string } }) {
    return <UpdateCategories params={{ id: params.id }} />;
}
