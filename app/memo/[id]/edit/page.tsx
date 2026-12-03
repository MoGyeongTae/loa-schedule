import Link from "next/link";
import EditMemoForm from "@/components/MonthlyMemo/EditMemoForm";

export default async function EditMemoPage({
  params,
}: PageProps<"/memo/[id]/edit">) {
  const { id } = await params;

  return (
    <div className="mx-auto w-full min-w-0 max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200">
        ← 캘린더로
      </Link>
      <h1 className="mt-4 text-2xl font-semibold text-zinc-900 dark:text-zinc-100">메모 수정</h1>
      <div className="mt-6 max-w-xl">
        <EditMemoForm key={id} memoId={id} />
      </div>
    </div>
  );
}
