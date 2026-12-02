import Shop from "@/components/Shop";
import { PRODUCTS, isForbiddenProduct } from "@/lib/catalogue";
import { SAFETY_QUESTIONS } from "@/lib/safety";

export const metadata = { title: "Pain relief shop – Synapse" };

export default function ShopPage() {
  const products = PRODUCTS.filter((p) => !isForbiddenProduct(p));
  return <Shop products={products} questions={SAFETY_QUESTIONS.map((q) => ({ id: q.id, text: q.text }))} />;
}
