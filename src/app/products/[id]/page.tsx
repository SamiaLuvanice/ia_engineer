import type { Metadata } from "next";
import { ProductDetail } from "@/components/products/detail/product-detail";

type PageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Produto ${id}`,
    description: "Detalhes e avaliações do produto",
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  return <ProductDetail productId={id} />;
}
