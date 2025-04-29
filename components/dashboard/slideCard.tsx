import { ImageIcon, ArrowRight } from "lucide-react";
import { JSX } from "react";

type SlideCardProps = {
  icon?: JSX.Element;
  title: string;
  description: string;
};

export default function SlideCard({
  icon,
  title,
  description,
}: SlideCardProps) {
  return (
		<div className="bg-white rounded-xl p-4 w-full shadow-md border flex items-center justify-between hover:shadow-lg transition">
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
