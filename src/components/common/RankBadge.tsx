import { TrophyFilled } from "@ant-design/icons";

const MEDALS: Record<number, string> = { 1: "gold", 2: "silver", 3: "bronze" };

interface RankBadgeProps {
  rank: number;
  /** Winners get a trophy; ranks 1–3 also get gold / silver / bronze. */
  winner?: boolean;
  size?: "default" | "large";
}

/** Medal-style rank badge used in admin rankings and public results. */
const RankBadge = ({ rank, winner, size = "default" }: RankBadgeProps) => {
  const medal = winner && MEDALS[rank] ? `rank-${MEDALS[rank]}` : winner ? "rank-winner" : "";
  return (
    <span className={`rank-badge ${medal} ${size === "large" ? "rank-large" : ""}`} aria-label={`Rank ${rank}`}>
      {winner && <TrophyFilled />}
      {rank}
    </span>
  );
};

export default RankBadge;
