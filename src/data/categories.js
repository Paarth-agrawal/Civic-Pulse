// categories.js
import {
  Construction,
  Droplets,
  Lightbulb,
  Trash2,
  AlertTriangle,
  Ban,
  TreeDeciduous,
  SprayCan,
  Waves,
  HelpCircle,
} from "lucide-react";

export const CATEGORY_META = {
  pothole: { label: "Pothole", icon: Construction },
  water_leakage: { label: "Water Leakage", icon: Droplets },
  streetlight: { label: "Streetlight", icon: Lightbulb },
  waste_management: { label: "Waste Management", icon: Trash2 },
  road_damage: { label: "Road Damage", icon: AlertTriangle },
  illegal_dumping: { label: "Illegal Dumping", icon: Ban },
  fallen_tree: { label: "Fallen Tree", icon: TreeDeciduous },
  graffiti: { label: "Graffiti", icon: SprayCan },
  drainage: { label: "Drainage", icon: Waves },
  other: { label: "Other", icon: HelpCircle },
};

export function getCategoryMeta(category) {
  return CATEGORY_META[category] || CATEGORY_META.other;
}
