import React from "react";

interface Props {
  status?: string | null;
}

const statusStyles: Record<string, { bg: string; text: string }> = {
  online: {
    bg: "bg-green-500/20",
    text: "text-green-400",
  },
  offline: {
    bg: "bg-gray-500/20",
    text: "text-gray-400",
  },
  warning: {
    bg: "bg-yellow-500/20",
    text: "text-yellow-400",
  },
  critical: {
    bg: "bg-red-500/20",
    text: "text-red-400",
  },
  normal: {
    bg: "bg-green-500/20",
    text: "text-green-400",
  },
};

const StatusBadge: React.FC<Props> = ({ status }) => {

  const key = (status || "offline").toLowerCase();

  const style =
    statusStyles[key] ||
    {
      bg: "bg-gray-500/20",
      text: "text-gray-400",
    };

  return (
    <span className={`px-2 py-1 rounded text-xs font-medium ${style.bg} ${style.text}`}>
      {status || "UNKNOWN"}
    </span>
  );
};

export default StatusBadge;