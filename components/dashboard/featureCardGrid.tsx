import UGCCard from "./featureCard";

type IconType = "video" | "user" | "zap" | "image";

interface CardData {
  icon: IconType;
  title: string;
  description: string;
  href: string;
}

const cards: CardData[] = [
  {
    icon: "video",
    title: 'Create UGC videos',
    description: "Create & publish UGC videos promoting your product demo",
    href: "/ugc"
  },
  {
    icon: "user",
    title: "UGC Avatar Generator",
    description: 'Create custom AI avatars for the UGC "hook + demo" video format',
    href: "/ugc-creator"
  },
  {
    icon: "zap",
    title: "Hook Generator",
    description: "Auto-magically generate and save viral hooks for your videos",
    href: "/dashboard/hooks"
  },
];

export default function featureCardGrid() {
  return (
    <section className="container mx-auto px-4 mt-6">
      <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-2 max-w-3xl mx-auto">
        {cards.map((card, index) => (
          <UGCCard key={index} {...card} />
        ))}
      </div>
    </section>
  );
}
