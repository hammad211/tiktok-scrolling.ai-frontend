import { ImageIcon, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation"
import { JSX } from "react";

type SlideCardProps = {
  icon?: JSX.Element;
  title: string;
  description: string;
  disabled?: boolean;
  href?: string;
};

export default function SlideCard({
  icon,
  title,
  description,
  disabled,
  href,
}: SlideCardProps) {
  const router = useRouter();

  const handleClick = () => {
    if (!disabled && href) {
      router.push(href);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`bg-white rounded-xl p-4 w-full shadow-md border flex items-center justify-between transition cursor-pointer
        ${disabled ? "opacity-50 cursor-not-allowed pointer-events-none" : "hover:shadow-lg"}`}
    >
      <div className="flex items-center gap-4">
        {icon}
        <div>
          <h3 className="font-semibold text-sm text-gray-900">{title}</h3>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
      <ArrowRight className="text-gray-400" size={16} />
    </div>
  );
}
