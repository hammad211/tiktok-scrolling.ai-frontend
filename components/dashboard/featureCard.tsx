import { Video, User, Zap, ImageIcon } from "lucide-react";
import { ReactNode } from "react";
import Link from "next/link";

type IconType = "video" | "user" | "zap" | "image";

interface FeatureCardProps {
  icon: IconType;
  title: string;
  description: string;
  href: string;
}

const iconMap: Record<IconType, ReactNode> = {
  video: <Video className="text-blue-600" size={20} />,
  user: <User className="text-purple-600" size={20} />,
  zap: <Zap className="text-orange-600" size={20} />,
  image: <ImageIcon className="text-green-600" size={20} />,
};

const bgMap: Record<IconType, string> = {
  video: "bg-blue-100",
  user: "bg-purple-100",
  zap: "bg-orange-100",
  image: "bg-green-100",
};

export default function FeatureCard({ icon, title, description, href }: FeatureCardProps) {
  return (
    <Link
      href={href}
      className="block bg-white rounded-xl p-6 shadow-lg border hover:shadow-xl transition"
    >
      <div className={`w-8 h-8 ${bgMap[icon]} rounded-lg flex items-center justify-center mb-16`}>
        {iconMap[icon]}
      </div>
      <h3 className="font-bold text-lg mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </Link>
  );
}