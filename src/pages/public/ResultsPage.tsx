import { useEffect } from "react";
import { Image, Skeleton } from "antd";
import { EnvironmentOutlined, TrophyOutlined } from "@ant-design/icons";
import RankBadge from "../../components/common/RankBadge";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { fetchPublishedResults } from "../../app/slices/evaluationSlice";
import { THEMES, THEME_COLORS, THEME_DESCRIPTIONS, THEME_LABELS, THEME_LIST_TEXT } from "../../constants/app";
import { formatScore } from "../../utils/format";
import type { PublishedResult } from "../../services/types";

const WinnerCard = ({ w, featured }: { w: PublishedResult; featured?: boolean }) => (
  <article className={`winner-card${featured ? " is-featured" : ""} rank-${w.rank}`}>
    <div className="winner-card-media">
      <Image src={w.imageUrl} alt={w.photoTitle} loading="lazy" decoding="async" />
      <div className="winner-card-rank">
        <RankBadge rank={w.rank} winner size={featured ? "large" : "default"} />
      </div>
    </div>
    <div className="winner-card-body">
      <h3>{w.photoTitle}</h3>
      {w.entryCode && <span className="entry-code">{w.entryCode}</span>}
      <div className="winner-card-by">
        by <strong>{w.photographerName}</strong>
      </div>
      <div className="winner-card-meta">
        <span>
          <EnvironmentOutlined /> {w.country}
        </span>
        <span>
          Score <strong>{formatScore(w.totalScore)}</strong> · avg {formatScore(w.averageScore)}
        </span>
      </div>
    </div>
  </article>
);

/** Public winners gallery (available once the contest office publishes results). */
const ResultsPage = () => {
  const dispatch = useAppDispatch();
  const results = useAppSelector((s) => s.evaluation.publishedResults);
  const loading = useAppSelector((s) => s.evaluation.loading.results);

  useEffect(() => {
    dispatch(fetchPublishedResults());
  }, [dispatch]);

  if (loading && results.length === 0) {
    return <Skeleton active paragraph={{ rows: 8 }} />;
  }

  if (results.length === 0) {
    return (
      <div className="results-empty">
        <TrophyOutlined />
        <h2>Results are not published yet</h2>
        <p>The jury is still at work. Winners will be announced here once the evaluation is complete.</p>
      </div>
    );
  }

  return (
    <>
      <section className="results-hero">
        <div className="eyebrow eyebrow-accent">Winners announced</div>
        <h1>The winning photographs</h1>
        <p>Selected by an independent three-member jury across {THEME_LIST_TEXT}.</p>
      </section>

      {THEMES.map((theme) => {
        const winners = results.filter((r) => r.theme === theme).sort((a, b) => a.rank - b.rank);
        if (winners.length === 0) return null;
        const [first, ...rest] = winners;
        return (
          <section key={theme} className="results-theme" style={{ ["--accent" as string]: THEME_COLORS[theme] }}>
            <div className="results-theme-head">
              <span className="results-theme-bar" />
              <div>
                <h2>{THEME_LABELS[theme]}</h2>
                <span>{THEME_DESCRIPTIONS[theme]}</span>
              </div>
            </div>
            <div className="results-grid">
              <WinnerCard w={first} featured />
              {rest.length > 0 && (
                <div className="results-rest">
                  {rest.map((w) => (
                    <WinnerCard key={`${w.rank}-${w.photoTitle}`} w={w} />
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
};

export default ResultsPage;
