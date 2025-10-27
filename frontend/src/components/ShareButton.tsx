import React, { useState } from "react";

interface ShareButtonProps {
  tournamentId: number;
  className?: string;
}

const ShareButton: React.FC<ShareButtonProps> = ({
  tournamentId,
  className = "btn btn-secondary share-btn",
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const success = await copyTournamentUrl(tournamentId);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleShare}
      className={className}
      title="Copy tournament link"
    >
      {copied ? "✓ Copied!" : "📋 Share"}
    </button>
  );
};

const copyTournamentUrl = async (tournamentId: number): Promise<boolean> => {
  const url = `${window.location.origin}/tournaments/${tournamentId}`;
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch (err) {
    console.error("Failed to copy URL:", err);
    return false;
  }
};

export default ShareButton;
