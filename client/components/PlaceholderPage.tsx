import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PlaceholderPageProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
}

const PlaceholderPage = ({
  title,
  description,
  icon,
}: PlaceholderPageProps) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center py-12">
      {icon && <div className="mb-6 text-6xl">{icon}</div>}
      <h2 className="text-2xl font-bold text-foreground mb-3">{title}</h2>
      <p className="text-muted-foreground max-w-md mb-8">{description}</p>
      <p className="text-sm text-muted-foreground bg-smart-light px-4 py-3 rounded-lg">
        Continue prompting to build out this page with specific features and designs.
      </p>
    </div>
  );
};

export default PlaceholderPage;
