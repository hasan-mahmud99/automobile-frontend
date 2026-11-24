import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface ViewAllLinkProps {
  href?: string;
  onClick?: () => void;
}

export default function ViewAllLink({ href, onClick }: ViewAllLinkProps) {
  const content = (
    <>
      <span>View All</span>
      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" strokeWidth={2.25} />
    </>
  );

  const className =
    "group flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700 transition cursor-pointer";

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}
